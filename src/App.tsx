import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  addDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  ADMIN_BOOTSTRAP_EMAIL,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import type {
  AppNotification,
  AppView,
  CreditListing,
  FarmerPayment,
  InspectionReport,
  Language,
  Plantation,
  UserPrivateInfo,
  UserProfile,
  UserRole,
} from './types';
import {
  DEMO_INSPECTIONS,
  DEMO_LISTINGS,
  DEMO_NOTIFICATIONS,
  DEMO_PAYMENTS,
  DEMO_PLANTATIONS,
} from './data/demoData';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { DashboardWorkspace } from './components/DashboardWorkspace';
import { GreenBotWidget } from './components/GreenBotWidget';
import { ErrorBoundary } from './components/ErrorBoundary';

function makeDemoUser(role: UserRole, language: Language): UserProfile {
  return {
    uid: role === 'admin' ? 'demo-admin-001' : role === 'officer' ? 'demo-officer-001' : 'demo-farmer-001',
    displayName:
      role === 'admin'
        ? 'Ankush Sharma (Demo Admin)'
        : role === 'officer'
          ? 'Ananya Kulkarni (Demo Officer)'
          : 'Rameshwar Deshmukh (Demo)',
    role,
    language,
    state: 'Maharashtra',
    district: 'Wardha',
    village: 'Seloo',
    registrationStatus: 'approved',
  };
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [view, setView] = useState<AppView>('landing');
  const [authReady, setAuthReady] = useState(false);

  const [realUser, setRealUser] = useState<UserProfile | null>(null);
  const [demoRole, setDemoRole] = useState<UserRole | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);

  const [plantations, setPlantations] = useState<Plantation[]>(DEMO_PLANTATIONS);
  const [inspections, setInspections] = useState<InspectionReport[]>(DEMO_INSPECTIONS);
  const [payments, setPayments] = useState<FarmerPayment[]>(DEMO_PAYMENTS);
  const [listings, setListings] = useState<CreditListing[]>(DEMO_LISTINGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);

  const activeUser = realUser ?? (demoRole ? makeDemoUser(demoRole, language) : null);
  const isRealAuth = Boolean(realUser);
  const isDemoMode = Boolean(!realUser && demoRole);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setRealUser(null);
        setPrivateInfo(null);
        setAuthReady(true);
        return;
      }

      try {
        const userRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userRef);
        const isBootstrapAdmin =
          fbUser.email === ADMIN_BOOTSTRAP_EMAIL && fbUser.emailVerified;

        let profile: UserProfile;
        if (snap.exists()) {
          profile = snap.data() as UserProfile;
          if (isBootstrapAdmin && profile.role !== 'admin') {
            profile = { ...profile, role: 'admin', registrationStatus: 'approved' };
          }
        } else {
          const newProfile: UserProfile = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'GreenCarbon Farmer',
            role: isBootstrapAdmin ? 'admin' : 'farmer',
            language,
            registrationStatus: isBootstrapAdmin ? 'approved' : 'pending',
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'users', fbUser.uid, 'private', 'contact'), {
            uid: fbUser.uid,
            email: fbUser.email || '',
            updatedAt: serverTimestamp(),
          });
          profile = newProfile;
        }

        const privSnap = await getDoc(doc(db, 'users', fbUser.uid, 'private', 'contact'));
        setPrivateInfo(privSnap.exists() ? (privSnap.data() as UserPrivateInfo) : null);
        setRealUser(profile);
        setDemoRole(null);
        setAuthReady(true);

        // Hydrate scoped Firestore data and merge cleanly with demo reference rows
        try {
          const pQuery =
            profile.role === 'farmer'
              ? query(collection(db, 'plantations'), where('ownerId', '==', fbUser.uid), limit(50))
              : query(collection(db, 'plantations'), limit(50));
          const pSnap = await getDocs(pQuery);
          const dbPlots = pSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Plantation, 'id'>) }));
          setPlantations(dbPlots.length ? [...dbPlots, ...DEMO_PLANTATIONS] : DEMO_PLANTATIONS);
        } catch (err) {
          console.warn('Firestore plantations read skipped:', err);
        }

        try {
          const lSnap = await getDocs(
            query(collection(db, 'creditListings'), where('status', 'in', ['available', 'reserved', 'sold']), limit(30))
          );
          const dbListings = lSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CreditListing, 'id'>) }));
          if (dbListings.length) setListings([...dbListings, ...DEMO_LISTINGS]);
        } catch (err) {
          console.warn('Firestore listings read skipped:', err);
        }
      } catch (err) {
        console.error('Auth hydration error:', err);
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, [language]);

  const handleEnterDemo = (role: UserRole) => {
    setDemoRole(role);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setRealUser(null);
    setDemoRole(null);
    setView('landing');
  };

  const handleAddPlantation = async (
    payload: Omit<Plantation, 'id' | 'ownerId' | 'verifiedCredits' | 'status' | 'isDemo'>
  ) => {
    if (!activeUser) return;
    if (isRealAuth && auth.currentUser?.emailVerified) {
      try {
        const ref = await addDoc(collection(db, 'plantations'), {
          ...payload,
          ownerId: activeUser.uid,
          status: 'pending',
          verifiedCredits: 0,
          isDemo: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const created: Plantation = {
          ...payload,
          id: ref.id,
          ownerId: activeUser.uid,
          status: 'pending',
          verifiedCredits: 0,
          isDemo: false,
        };
        setPlantations((prev) => [created, ...prev]);
        return;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'plantations');
      }
    }

    const demoPlot: Plantation = {
      ...payload,
      id: `demo-pl-${Date.now()}`,
      ownerId: activeUser.uid,
      status: 'pending',
      verifiedCredits: 0,
      isDemo: true,
    };
    setPlantations((prev) => [demoPlot, ...prev]);
  };

  const handleVerifyPlantation = async (
    id: string,
    status: 'verified' | 'rejected' | 'under_inspection',
    verifiedCredits: number
  ) => {
    if (isRealAuth && !id.startsWith('demo-')) {
      try {
        await updateDoc(doc(db, 'plantations', id), {
          status,
          verifiedCredits,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `plantations/${id}`);
      }
    }
    setPlantations((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status, verifiedCredits } : p))
    );
  };

  const handleAddInspection = async (
    payload: Omit<InspectionReport, 'id' | 'officerId' | 'officerName'>
  ) => {
    if (!activeUser) return;
    if (isRealAuth && !payload.plantationId.startsWith('demo-')) {
      try {
        const ref = await addDoc(collection(db, 'inspections'), {
          ...payload,
          officerId: activeUser.uid,
          officerName: activeUser.displayName,
          createdAt: serverTimestamp(),
        });
        setInspections((prev) => [
          { ...payload, id: ref.id, officerId: activeUser.uid, officerName: activeUser.displayName },
          ...prev,
        ]);
        return;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'inspections');
      }
    }
    setInspections((prev) => [
      {
        ...payload,
        id: `demo-ins-${Date.now()}`,
        officerId: activeUser.uid,
        officerName: activeUser.displayName,
        isDemo: true,
      },
      ...prev,
    ]);
  };

  const handleUpdatePaymentStatus = async (id: string, status: FarmerPayment['status']) => {
    if (isRealAuth && !id.startsWith('demo-')) {
      try {
        await updateDoc(doc(db, 'payments', id), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `payments/${id}`);
      }
    }
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleSaveProfile = async (
    profilePatch: Partial<UserProfile>,
    privatePatch: Partial<UserPrivateInfo>
  ) => {
    if (!activeUser) return;
    if (isRealAuth && auth.currentUser) {
      try {
        await updateDoc(doc(db, 'users', activeUser.uid), {
          displayName: profilePatch.displayName || activeUser.displayName,
          language,
          state: profilePatch.state || '',
          district: profilePatch.district || '',
          village: profilePatch.village || '',
          updatedAt: serverTimestamp(),
        });
        await setDoc(
          doc(db, 'users', activeUser.uid, 'private', 'contact'),
          {
            uid: activeUser.uid,
            email: auth.currentUser.email || '',
            ...privatePatch,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${activeUser.uid}`);
      }
    }
    if (realUser) setRealUser({ ...realUser, ...profilePatch });
    setPrivateInfo({ uid: activeUser.uid, ...(privateInfo || {}), ...privatePatch });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F0FDF4] flex items-center justify-center">
        <p className="font-display text-lg font-semibold text-[#14532D]">GreenCarbon Bharat</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      {view === 'auth' && (
        <AuthView
          language={language}
          onLanguageChange={setLanguage}
          onBack={() => setView('landing')}
          onEnterDemo={handleEnterDemo}
          onAuthSuccess={() => setView('dashboard')}
        />
      )}

      {view === 'dashboard' && activeUser && (
        <DashboardWorkspace
          language={language}
          onLanguageChange={setLanguage}
          user={activeUser}
          privateInfo={privateInfo}
          isRealAuth={isRealAuth}
          isDemoMode={isDemoMode}
          onSwitchDemoRole={(role) => setDemoRole(role)}
          onLogout={handleLogout}
          onGoHome={() => setView('landing')}
          plantations={plantations}
          inspections={inspections}
          payments={payments}
          listings={listings}
          notifications={notifications}
          onAddPlantation={handleAddPlantation}
          onVerifyPlantation={handleVerifyPlantation}
          onAddInspection={handleAddInspection}
          onUpdatePaymentStatus={handleUpdatePaymentStatus}
          onMarkNotificationRead={handleMarkNotificationRead}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {(view === 'landing' || (view === 'dashboard' && !activeUser)) && (
        <LandingPage
          language={language}
          onLanguageChange={setLanguage}
          onOpenAuth={() => setView('auth')}
          onEnterDemo={handleEnterDemo}
          onOpenDashboard={() => setView('dashboard')}
          isAuthenticated={Boolean(activeUser)}
          plantations={plantations}
          listings={listings}
        />
      )}

      <GreenBotWidget language={language} />
    </ErrorBoundary>
  );
}
