import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Sprout,
  Satellite,
  Store,
  BarChart3,
  Calculator,
  Wallet,
  Bell,
  UserCircle,
  LogOut,
  Plus,
  CheckCircle2,
  XCircle,
  MapPin,
  Receipt,
  ClipboardCheck,
  ShieldCheck,
  Globe,
  Menu,
  X,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type {
  AppNotification,
  CreditListing,
  FarmerPayment,
  InspectionReport,
  Language,
  Plantation,
  TreeSpecies,
  UserPrivateInfo,
  UserProfile,
  UserRole,
} from '../types';
import {
  calculateCarbonEstimate,
  downloadCsv,
  formatInr,
  formatNumber,
  INDIAN_STATES,
} from '../lib/carbonModel';
import { TREE_GROWTH_TIMELINE } from '../data/demoData';
import { CarbonCalculator } from './CarbonCalculator';
import { SatelliteMonitor } from './SatelliteMonitor';
import { Marketplace } from './Marketplace';
import { AnalyticsSection } from './AnalyticsSection';

type WorkspaceTab =
  | 'overview'
  | 'plantations'
  | 'payments'
  | 'inspections'
  | 'satellite'
  | 'marketplace'
  | 'calculator'
  | 'analytics'
  | 'notifications'
  | 'profile';

interface DashboardWorkspaceProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  user: UserProfile;
  privateInfo: UserPrivateInfo | null;
  isRealAuth: boolean;
  isDemoMode: boolean;
  onSwitchDemoRole: (role: UserRole) => void;
  onLogout: () => void;
  onGoHome: () => void;
  plantations: Plantation[];
  inspections: InspectionReport[];
  payments: FarmerPayment[];
  listings: CreditListing[];
  notifications: AppNotification[];
  onAddPlantation: (data: Omit<Plantation, 'id' | 'ownerId' | 'verifiedCredits' | 'status' | 'isDemo'>) => Promise<void>;
  onVerifyPlantation: (id: string, status: 'verified' | 'rejected' | 'under_inspection', verifiedCredits: number) => Promise<void>;
  onAddInspection: (data: Omit<InspectionReport, 'id' | 'officerId' | 'officerName'>) => Promise<void>;
  onUpdatePaymentStatus: (id: string, status: FarmerPayment['status']) => Promise<void>;
  onMarkNotificationRead: (id: string) => void;
  onSaveProfile: (profilePatch: Partial<UserProfile>, privatePatch: Partial<UserPrivateInfo>) => Promise<void>;
}

const STATUS_BADGE: Record<string, { en: string; hi: string; cls: string }> = {
  verified: { en: 'Verified', hi: 'सत्यापित', cls: 'text-[#16A34A] font-medium' },
  under_inspection: { en: 'Under Inspection', hi: 'निरीक्षण जारी', cls: 'text-amber-700 font-medium' },
  pending: { en: 'Pending', hi: 'लंबित', cls: 'text-neutral-600 font-medium' },
  rejected: { en: 'Rejected', hi: 'अस्वीकृत', cls: 'text-red-700 font-medium' },
  paid: { en: 'Paid (Demo)', hi: 'भुगतान पूर्ण (डेमो)', cls: 'text-[#16A34A] font-medium' },
  processing: { en: 'Processing', hi: 'प्रक्रियाधीन', cls: 'text-amber-700 font-medium' },
  failed: { en: 'Failed', hi: 'विफल', cls: 'text-red-700 font-medium' },
};

export const DashboardWorkspace: React.FC<DashboardWorkspaceProps> = ({
  language,
  onLanguageChange,
  user,
  privateInfo,
  isRealAuth,
  isDemoMode,
  onSwitchDemoRole,
  onLogout,
  onGoHome,
  plantations,
  inspections,
  payments,
  listings,
  notifications,
  onAddPlantation,
  onVerifyPlantation,
  onAddInspection,
  onUpdatePaymentStatus,
  onMarkNotificationRead,
  onSaveProfile,
}) => {
  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [receiptPayment, setReceiptPayment] = useState<FarmerPayment | null>(null);

  // Add Plantation Form
  const [showAddPlot, setShowAddPlot] = useState(false);
  const [plotName, setPlotName] = useState('');
  const [stateVal, setStateVal] = useState(user.state || 'Maharashtra');
  const [districtVal, setDistrictVal] = useState(user.district || '');
  const [villageVal, setVillageVal] = useState(user.village || '');
  const [pinCodeVal, setPinCodeVal] = useState(privateInfo?.pinCode || '');
  const [speciesVal, setSpeciesVal] = useState<TreeSpecies>('Bamboo');
  const [treeCountVal, setTreeCountVal] = useState(250);
  const [areaVal, setAreaVal] = useState(1.5);
  const [areaUnit, setAreaUnit] = useState<'acres' | 'hectares'>('acres');
  const [plantDateVal, setPlantDateVal] = useState('2025-07-15');
  const [survivalVal, setSurvivalVal] = useState(88);
  const [photoNote, setPhotoNote] = useState('');
  const [latVal, setLatVal] = useState(20.85);
  const [lngVal, setLngVal] = useState(78.72);
  const [savingPlot, setSavingPlot] = useState(false);

  // Field Officer Inspection Form
  const [insPlotId, setInsPlotId] = useState(plantations[0]?.id || '');
  const [insDate, setInsDate] = useState(new Date().toISOString().slice(0, 10));
  const [insSurvival, setInsSurvival] = useState(89);
  const [insHeight, setInsHeight] = useState(260);
  const [insSoil, setInsSoil] = useState<'Good' | 'Moderate' | 'Needs Care'>('Good');
  const [insPhoto, setInsPhoto] = useState('');
  const [insNotes, setInsNotes] = useState('');
  const [insRec, setInsRec] = useState<'approve' | 'follow_up' | 'reject'>('approve');
  const [insLat, setInsLat] = useState(20.8421);
  const [insLng, setInsLng] = useState(78.7124);
  const [savingIns, setSavingIns] = useState(false);

  // Profile Form
  const [profName, setProfName] = useState(user.displayName);
  const [profState, setProfState] = useState(user.state || 'Maharashtra');
  const [profDistrict, setProfDistrict] = useState(user.district || '');
  const [profVillage, setProfVillage] = useState(user.village || '');
  const [profMobile, setProfMobile] = useState(privateInfo?.mobile || '');
  const [profPin, setProfPin] = useState(privateInfo?.pinCode || '');
  const [profBank, setProfBank] = useState(privateInfo?.bankName || '');
  const [profLast4, setProfLast4] = useState(privateInfo?.accountLast4 || '');
  const [profIfsc, setProfIfsc] = useState(privateInfo?.ifscCode || '');
  const [profUpi, setProfUpi] = useState(privateInfo?.upiId || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const visiblePlantations = useMemo(() => {
    if (user.role === 'farmer') {
      const own = plantations.filter((p) => p.ownerId === user.uid);
      return own.length ? own : isDemoMode ? plantations.filter((p) => p.ownerId === 'demo-farmer-001') : [];
    }
    return plantations;
  }, [plantations, user.role, user.uid, isDemoMode]);

  const visiblePayments = useMemo(() => {
    if (user.role === 'farmer') {
      const own = payments.filter((p) => p.farmerId === user.uid);
      return own.length ? own : isDemoMode ? payments.filter((p) => p.farmerId === 'demo-farmer-001') : [];
    }
    return payments;
  }, [payments, user.role, user.uid, isDemoMode]);

  const kpis = useMemo(() => {
    const trees = visiblePlantations.reduce((s, p) => s + p.treeCount, 0);
    const acres = visiblePlantations.reduce((s, p) => s + p.areaAcres, 0);
    const estCredits = visiblePlantations.reduce((s, p) => s + p.estimatedAnnualCredits, 0);
    const verCredits = visiblePlantations.reduce((s, p) => s + p.verifiedCredits, 0);
    const estEarningsInr = Math.round(estCredits * 1450 * 0.7);
    return { trees, acres, estCredits, verCredits, estEarningsInr };
  }, [visiblePlantations]);

  const handleCreatePlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plotName.trim() || !villageVal.trim() || !districtVal.trim()) return;
    setSavingPlot(true);
    try {
      const areaAcres = areaUnit === 'hectares' ? Number((areaVal * 2.47105).toFixed(2)) : Number(areaVal);
      const calc = calculateCarbonEstimate({
        species: speciesVal,
        treeCount: Number(treeCountVal),
        areaAcres,
        plantationAgeYears: Math.max(0, new Date().getFullYear() - Number(plantDateVal.slice(0, 4))),
        survivalRatePct: Number(survivalVal),
        state: stateVal,
        pricePerCreditInr: 1450,
        bufferDeductionPct: 20,
      });

      await onAddPlantation({
        farmerName: user.displayName,
        plotName: plotName.trim(),
        state: stateVal,
        district: districtVal.trim(),
        village: villageVal.trim(),
        pinCode: pinCodeVal.trim(),
        species: speciesVal,
        treeCount: Number(treeCountVal),
        areaAcres,
        plantationDate: plantDateVal,
        survivalRate: Number(survivalVal),
        latitude: Number(latVal),
        longitude: Number(lngVal),
        landPhotoNote: photoNote || 'Submitted via farmer dashboard',
        estimatedAnnualCO2Tons: calc.currentAnnualCO2Tons,
        estimatedAnnualCredits: calc.estimatedAnnualCredits,
      });
      setShowAddPlot(false);
      setPlotName('');
      setPhotoNote('');
      showToast(language === 'hi' ? 'पौधारोपण सफलतापूर्वक दर्ज हुआ।' : 'Plantation submitted for verification.');
    } finally {
      setSavingPlot(false);
    }
  };

  const handleCreateInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = plantations.find((p) => p.id === insPlotId) ?? plantations[0];
    if (!target) return;
    setSavingIns(true);
    try {
      await onAddInspection({
        plantationId: target.id,
        farmerId: target.ownerId,
        visitDate: insDate,
        observedSurvivalRate: Number(insSurvival),
        avgTreeHeightCm: Number(insHeight),
        soilHealth: insSoil,
        latitude: Number(insLat),
        longitude: Number(insLng),
        photoLabel: insPhoto || 'Field inspection photo recorded',
        notes: insNotes.trim() || 'Routine survival check completed.',
        recommendation: insRec,
      });
      setInsNotes('');
      setInsPhoto('');
      showToast(language === 'hi' ? 'निरीक्षण रिपोर्ट जमा हुई।' : 'Field inspection report submitted.');
    } finally {
      setSavingIns(false);
    }
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      showToast('Browser geolocation not available.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setInsLat(lat);
        setInsLng(lng);
        setLatVal(lat);
        setLngVal(lng);
        showToast(`GPS captured: ${lat}, ${lng}`);
      },
      () => showToast('Location permission denied; enter coordinates manually.')
    );
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await onSaveProfile(
        {
          displayName: profName.trim() || user.displayName,
          state: profState,
          district: profDistrict.trim(),
          village: profVillage.trim(),
        },
        {
          mobile: profMobile.trim(),
          pinCode: profPin.trim(),
          bankName: profBank.trim(),
          accountLast4: profLast4.replace(/\D/g, '').slice(-4),
          ifscCode: profIfsc.trim().toUpperCase(),
          upiId: profUpi.trim(),
        }
      );
      showToast(language === 'hi' ? 'प्रोफ़ाइल सहेजी गई।' : 'Profile & payout details updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const navItems: { id: WorkspaceTab; labelEn: string; labelHi: string; icon: React.ReactNode }[] = [
    { id: 'overview', labelEn: 'Dashboard', labelHi: 'डैशबोर्ड', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'plantations', labelEn: 'Plantations', labelHi: 'पौधारोपण', icon: <Sprout className="w-4 h-4" /> },
    ...(user.role !== 'farmer'
      ? [{ id: 'inspections' as const, labelEn: 'Inspections', labelHi: 'निरीक्षण', icon: <ClipboardCheck className="w-4 h-4" /> }]
      : []),
    { id: 'payments', labelEn: 'Payments', labelHi: 'भुगतान', icon: <Wallet className="w-4 h-4" /> },
    { id: 'satellite', labelEn: 'Satellite Map', labelHi: 'सैटेलाइट', icon: <Satellite className="w-4 h-4" /> },
    { id: 'calculator', labelEn: 'Calculator', labelHi: 'कैलकुलेटर', icon: <Calculator className="w-4 h-4" /> },
    { id: 'marketplace', labelEn: 'Marketplace', labelHi: 'मार्केटप्लेस', icon: <Store className="w-4 h-4" /> },
    { id: 'analytics', labelEn: 'Reports', labelHi: 'रिपोर्ट', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'notifications', labelEn: `Alerts${unreadCount ? ` (${unreadCount})` : ''}`, labelHi: `सूचनाएँ${unreadCount ? ` (${unreadCount})` : ''}`, icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', labelEn: 'Profile & Bank', labelHi: 'प्रोफ़ाइल व बैंक', icon: <UserCircle className="w-4 h-4" /> },
  ];

  const roleLabel =
    user.role === 'admin'
      ? language === 'hi' ? 'एडमिन' : 'Administrator'
      : user.role === 'officer'
        ? language === 'hi' ? 'फ़ील्ड अधिकारी' : 'Field Officer'
        : language === 'hi' ? 'किसान' : 'Farmer';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[256px] shrink-0 bg-white border-r border-neutral-200 flex-col sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-neutral-200 flex items-center">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display text-lg font-bold tracking-tight text-[#14532D] cursor-pointer whitespace-nowrap"
          >
            GreenCarbon Bharat
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#F0FDF4] text-[#14532D] font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-[#1F2937]'
              }`}
            >
              {item.icon}
              <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral-200 space-y-3">
          {isDemoMode && (
            <div>
              <p className="text-[10px] font-medium text-neutral-500 mb-1.5">Demo Role Switcher</p>
              <div className="grid grid-cols-3 gap-1">
                {(['farmer', 'officer', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onSwitchDemoRole(r)}
                    className={`py-1 text-[10px] font-medium rounded border cursor-pointer capitalize ${
                      user.role === r
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1F2937] truncate">{user.displayName}</p>
              <p className="text-[11px] text-neutral-500 truncate">{roleLabel}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="p-2 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-neutral-200">
            <div className="h-16 px-5 border-b border-neutral-200 flex items-center justify-between">
              <span className="font-display font-bold text-[#14532D]">GreenCarbon Bharat</span>
              <button type="button" onClick={() => setMobileNavOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg cursor-pointer ${
                    tab === item.id ? 'bg-[#F0FDF4] text-[#14532D] font-semibold' : 'text-neutral-700'
                  }`}
                >
                  {item.icon}
                  <span>{language === 'hi' ? item.labelHi : item.labelEn}</span>
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-neutral-600 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1F2937] truncate">
                {roleLabel} · {navItems.find((n) => n.id === tab)?.[language === 'hi' ? 'labelHi' : 'labelEn']}
              </p>
              <p className="text-[11px] text-neutral-500 truncate">
                {isDemoMode
                  ? 'Demonstration preview mode — sample data shown'
                  : isRealAuth
                    ? `Signed in via Firebase (${user.displayName})`
                    : 'Preview workspace'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-0.5 p-0.5 bg-neutral-100 rounded-md">
              <Globe className="w-3.5 h-3.5 text-neutral-500 ml-1" />
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-1 text-xs font-medium rounded cursor-pointer ${
                  language === 'en' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2 py-1 text-xs font-medium rounded cursor-pointer ${
                  language === 'hi' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                }`}
              >
                हिं
              </button>
            </div>

            {user.role === 'farmer' && (
              <button
                type="button"
                onClick={() => {
                  setTab('plantations');
                  setShowAddPlot(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                {language === 'hi' ? 'नया पौधारोपण' : 'Add Plantation'}
              </button>
            )}
          </div>
        </header>

        {toast && (
          <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-lg bg-[#14532D] text-white text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1280px] w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">{language === 'hi' ? 'कुल पेड़' : 'Total Trees Planted'}</p>
                  <p className="text-2xl font-semibold font-mono text-[#1F2937] tabular-nums mt-1">
                    {formatNumber(kpis.trees)}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">{visiblePlantations.length} plots</p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">{language === 'hi' ? 'कुल क्षेत्रफल' : 'Total Plantation Area'}</p>
                  <p className="text-2xl font-semibold font-mono text-[#1F2937] tabular-nums mt-1">
                    {formatNumber(kpis.acres, 1)} ac
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    {formatNumber(kpis.acres * 0.4047, 1)} hectares
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">{language === 'hi' ? 'अनुमानित क्रेडिट / वर्ष' : 'Est. Annual Credits'}</p>
                  <p className="text-2xl font-semibold font-mono text-[#14532D] tabular-nums mt-1">
                    {formatNumber(kpis.estCredits, 1)} t
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1 tabular-nums">
                    Verified: {formatNumber(kpis.verCredits, 1)} t
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">{language === 'hi' ? 'वार्षिक अनुमानित आय' : 'Est. Annual Income'}</p>
                  <p className="text-2xl font-semibold font-mono text-[#16A34A] tabular-nums mt-1">
                    {formatInr(kpis.estEarningsInr)}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">Estimate (70% farmer share)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-[#1F2937]">
                        {language === 'hi' ? 'वृक्ष विकास निगरानी (डेमो)' : 'Tree Growth Monitoring Trend (Demo)'}
                      </h3>
                      <p className="text-xs text-neutral-500">Average canopy height (cm) over 6-month intervals</p>
                    </div>
                  </div>
                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={TREE_GROWTH_TIMELINE} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                        <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                        <Area type="monotone" dataKey="avgHeightCm" name="Avg Height (cm)" stroke="#14532D" strokeWidth={2} fill="#DCFCE7" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-[#1F2937] mb-3">
                      {language === 'hi' ? 'हालिया गतिविधियाँ व सूचनाएँ' : 'Recent Activity'}
                    </h3>
                    <div className="space-y-3">
                      {notifications.slice(0, 4).map((n) => (
                        <div key={n.id} className="pb-3 border-b border-neutral-100 last:border-0 last:pb-0">
                          <p className="text-xs font-semibold text-[#1F2937]">
                            {language === 'hi' ? n.titleHi : n.titleEn}
                          </p>
                          <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                            {language === 'hi' ? n.bodyHi : n.bodyEn}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('notifications')}
                    className="mt-4 text-xs font-medium text-[#14532D] hover:underline self-start cursor-pointer"
                  >
                    {language === 'hi' ? 'सभी सूचनाएँ देखें →' : 'View all notifications →'}
                  </button>
                </div>
              </div>

              {/* Admin quick queue */}
              {user.role === 'admin' && (
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-[#1F2937] inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#14532D]" />
                      {language === 'hi' ? 'लंबित सत्यापन कतार' : 'Plantation Verification Queue'}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          'admin_plantations.csv',
                          plantations.map((p) => ({
                            plot: p.plotName,
                            farmer: p.farmerName,
                            state: p.state,
                            trees: p.treeCount,
                            acres: p.areaAcres,
                            status: p.status,
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-neutral-200 text-xs text-neutral-500 text-left">
                        <tr>
                          <th className="py-2 pr-4 font-medium">Plot / Farmer</th>
                          <th className="py-2 pr-4 font-medium">Location</th>
                          <th className="py-2 pr-4 font-medium text-right">Trees</th>
                          <th className="py-2 pr-4 font-medium text-right">Est. Credits</th>
                          <th className="py-2 pr-4 font-medium">Status</th>
                          <th className="py-2 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {plantations.map((p) => (
                          <tr key={p.id} className="hover:bg-neutral-50">
                            <td className="py-3 pr-4">
                              <p className="font-medium text-[#1F2937]">{p.plotName}</p>
                              <p className="text-xs text-neutral-500">{p.farmerName} · {p.species}</p>
                            </td>
                            <td className="py-3 pr-4 text-xs text-neutral-600">
                              {p.district}, {p.state}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-xs">{p.treeCount}</td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-xs">{p.estimatedAnnualCredits} t</td>
                            <td className={`py-3 pr-4 text-xs ${STATUS_BADGE[p.status]?.cls}`}>
                              {language === 'hi' ? STATUS_BADGE[p.status]?.hi : STATUS_BADGE[p.status]?.en}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onVerifyPlantation(p.id, 'verified', p.estimatedAnnualCredits);
                                  showToast(`Verified ${p.plotName}`);
                                }}
                                className="inline-flex items-center gap-1 text-xs text-[#16A34A] hover:underline mr-3 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Verify
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onVerifyPlantation(p.id, 'rejected', 0);
                                  showToast(`Marked ${p.plotName} rejected`);
                                }}
                                className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PLANTATIONS */}
          {tab === 'plantations' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[#1F2937]">
                    {language === 'hi' ? 'पौधारोपण रिकॉर्ड' : 'Plantation Records'}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {user.role === 'farmer'
                      ? 'Submit and track your registered tree plots.'
                      : 'All smallholder plots across active state clusters.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPlot((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAddPlot
                    ? language === 'hi' ? 'फ़ॉर्म बंद करें' : 'Close Form'
                    : language === 'hi' ? 'नया पौधारोपण जोड़ें' : 'Add Plantation'}
                </button>
              </div>

              {showAddPlot && (
                <form onSubmit={handleCreatePlot} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                  <h3 className="text-base font-semibold text-[#14532D]">
                    {language === 'hi' ? 'पौधारोपण विवरण दर्ज करें' : 'Submit Plantation Details'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Plot Name</label>
                      <input required value={plotName} onChange={(e) => setPlotName(e.target.value)} placeholder="e.g. North Bund Bamboo" className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Tree Species</label>
                      <select value={speciesVal} onChange={(e) => setSpeciesVal(e.target.value as TreeSpecies)} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                        {(['Bamboo', 'Mango', 'Neem', 'Guava', 'Amla', 'Other'] as const).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Number of Trees</label>
                      <input required type="number" min={1} max={100000} value={treeCountVal} onChange={(e) => setTreeCountVal(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="text-xs font-medium text-neutral-600">Area</label>
                        <button type="button" onClick={() => setAreaUnit((u) => (u === 'acres' ? 'hectares' : 'acres'))} className="text-[11px] text-[#16A34A] cursor-pointer">
                          {areaUnit} ⇄
                        </button>
                      </div>
                      <input required type="number" min={0.1} step={0.1} value={areaVal} onChange={(e) => setAreaVal(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Plantation Date</label>
                      <input required type="date" value={plantDateVal} onChange={(e) => setPlantDateVal(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Est. Survival Rate (%)</label>
                      <input required type="number" min={10} max={100} value={survivalVal} onChange={(e) => setSurvivalVal(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">State</label>
                      <select value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                        {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">District</label>
                      <input required value={districtVal} onChange={(e) => setDistrictVal(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Village & PIN</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input required placeholder="Village" value={villageVal} onChange={(e) => setVillageVal(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                        <input placeholder="PIN" value={pinCodeVal} onChange={(e) => setPinCodeVal(e.target.value)} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">Land / Plantation Photo Reference</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPhotoNote(e.target.files?.[0]?.name || '')}
                        className="w-full text-xs text-neutral-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#F0FDF4] file:text-[#14532D] file:font-medium cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="number" step="0.0001" value={latVal} onChange={(e) => setLatVal(Number(e.target.value))} className="w-1/2 px-2 py-2 text-xs font-mono border border-neutral-200 rounded-lg" placeholder="Lat" />
                      <input type="number" step="0.0001" value={lngVal} onChange={(e) => setLngVal(Number(e.target.value))} className="w-1/2 px-2 py-2 text-xs font-mono border border-neutral-200 rounded-lg" placeholder="Lng" />
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                      <button type="button" onClick={handleCaptureGps} className="inline-flex items-center gap-1 px-3 py-2 text-xs border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer">
                        <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                        GPS
                      </button>
                      <button type="submit" disabled={savingPlot} className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer disabled:opacity-50">
                        {savingPlot ? 'Saving...' : 'Submit for Verification'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F8FAFC] border-b border-neutral-200 text-xs text-neutral-500 text-left">
                      <tr>
                        <th className="py-3 px-4 font-medium">Plot</th>
                        <th className="py-3 px-4 font-medium">Species</th>
                        <th className="py-3 px-4 font-medium text-right">Trees</th>
                        <th className="py-3 px-4 font-medium text-right">Acres</th>
                        <th className="py-3 px-4 font-medium text-right">Survival</th>
                        <th className="py-3 px-4 font-medium text-right">Est. CO₂ / yr</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {visiblePlantations.map((pl) => (
                        <tr key={pl.id} className="hover:bg-neutral-50">
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#1F2937]">{pl.plotName}</p>
                            <p className="text-xs text-neutral-500">{pl.village}, {pl.district}, {pl.state}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-neutral-700">{pl.species}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{formatNumber(pl.treeCount)}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{pl.areaAcres}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{pl.survivalRate}%</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{pl.estimatedAnnualCO2Tons} t</td>
                          <td className={`py-3 px-4 text-xs ${STATUS_BADGE[pl.status]?.cls}`}>
                            {language === 'hi' ? STATUS_BADGE[pl.status]?.hi : STATUS_BADGE[pl.status]?.en}
                            {pl.isDemo && <span className="text-neutral-400 font-normal ml-1">(Demo)</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* INSPECTIONS (Officer & Admin) */}
          {tab === 'inspections' && user.role !== 'farmer' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleCreateInspection} className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#14532D]">
                  {language === 'hi' ? 'नई फ़ील्ड निरीक्षण रिपोर्ट' : 'Record Field Inspection'}
                </h3>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Assigned Plantation</label>
                  <select value={insPlotId} onChange={(e) => setInsPlotId(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                    {plantations.map((p) => (
                      <option key={p.id} value={p.id}>{p.plotName} — {p.farmerName}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Visit Date</label>
                    <input type="date" value={insDate} onChange={(e) => setInsDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Survival (%)</label>
                    <input type="number" min={0} max={100} value={insSurvival} onChange={(e) => setInsSurvival(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Avg Height (cm)</label>
                    <input type="number" min={1} value={insHeight} onChange={(e) => setInsHeight(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Soil Health</label>
                    <select value={insSoil} onChange={(e) => setInsSoil(e.target.value as 'Good' | 'Moderate' | 'Needs Care')} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                      <option value="Good">Good</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Needs Care">Needs Care</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" step="0.0001" value={insLat} onChange={(e) => setInsLat(Number(e.target.value))} className="flex-1 px-2.5 py-2 text-xs font-mono border border-neutral-200 rounded-lg" />
                  <input type="number" step="0.0001" value={insLng} onChange={(e) => setInsLng(Number(e.target.value))} className="flex-1 px-2.5 py-2 text-xs font-mono border border-neutral-200 rounded-lg" />
                  <button type="button" onClick={handleCaptureGps} className="px-3 py-2 text-xs border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer shrink-0">
                    GPS
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Geo-tagged Photo Reference</label>
                  <input type="file" accept="image/*" onChange={(e) => setInsPhoto(e.target.files?.[0]?.name || '')} className="w-full text-xs text-neutral-600 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-[#F0FDF4] file:text-[#14532D] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Recommendation</label>
                  <select value={insRec} onChange={(e) => setInsRec(e.target.value as 'approve' | 'follow_up' | 'reject')} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                    <option value="approve">Recommend Approval</option>
                    <option value="follow_up">Schedule Follow-Up</option>
                    <option value="reject">Reject / Non-Compliant</option>
                  </select>
                </div>
                <textarea rows={3} value={insNotes} onChange={(e) => setInsNotes(e.target.value)} placeholder="Field observations, spacing, irrigation status..." className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                <button type="submit" disabled={savingIns} className="w-full py-2.5 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer disabled:opacity-50">
                  {savingIns ? 'Submitting...' : 'Submit Inspection Report'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-base font-semibold text-[#1F2937]">Inspection History</h3>
                {inspections.map((ins) => (
                  <div key={ins.id} className="bg-white border border-neutral-200 rounded-xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 mb-1.5">
                      <span>{ins.visitDate} · {ins.officerName}</span>
                      <span className="font-mono tabular-nums">{ins.latitude.toFixed(4)}°N, {ins.longitude.toFixed(4)}°E</span>
                    </div>
                    <p className="text-sm font-semibold text-[#1F2937]">
                      Survival {ins.observedSurvivalRate}% · Avg height {ins.avgTreeHeightCm} cm · Soil: {ins.soilHealth}
                    </p>
                    <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{ins.notes}</p>
                    <p className="text-xs text-[#14532D] font-medium mt-2 capitalize">
                      Recommendation: {ins.recommendation.replace('_', ' ')} {ins.photoLabel ? `· ${ins.photoLabel}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAYMENTS */}
          {tab === 'payments' && (
            <div className="space-y-5">
              <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-4 text-xs text-[#14532D]">
                Demonstration Ledger Notice: Bank transfers and Razorpay payouts are marked as Demo until live payment gateway credentials are configured. No real bank transfer is simulated as live settlement.
              </div>
              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F8FAFC] border-b border-neutral-200 text-xs text-neutral-500 text-left">
                      <tr>
                        <th className="py-3 px-4 font-medium">Receipt / Year</th>
                        <th className="py-3 px-4 font-medium">Farmer / Plot</th>
                        <th className="py-3 px-4 font-medium text-right">Estimated</th>
                        <th className="py-3 px-4 font-medium text-right">Verified</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {visiblePayments.map((pay) => (
                        <tr key={pay.id} className="hover:bg-neutral-50">
                          <td className="py-3 px-4">
                            <p className="font-mono text-xs font-medium text-[#1F2937]">{pay.receiptNumber}</p>
                            <p className="text-[11px] text-neutral-500">FY {pay.year}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-xs font-medium text-[#1F2937]">{pay.farmerName}</p>
                            <p className="text-[11px] text-neutral-500">{pay.plotName || pay.plantationId}</p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">{formatInr(pay.estimatedInr)}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-[#14532D]">{formatInr(pay.verifiedInr)}</td>
                          <td className={`py-3 px-4 text-xs ${STATUS_BADGE[pay.status]?.cls}`}>
                            {language === 'hi' ? STATUS_BADGE[pay.status]?.hi : STATUS_BADGE[pay.status]?.en}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => setReceiptPayment(pay)}
                              className="inline-flex items-center gap-1 text-xs text-[#14532D] hover:underline cursor-pointer"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              Receipt
                            </button>
                            {user.role === 'admin' && pay.status !== 'paid' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await onUpdatePaymentStatus(pay.id, 'paid');
                                  showToast(`Marked ${pay.receiptNumber} as Paid (Demo)`);
                                }}
                                className="text-xs text-[#16A34A] hover:underline cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'satellite' && <SatelliteMonitor language={language} plantations={plantations} />}
          {tab === 'calculator' && <CarbonCalculator language={language} />}
          {tab === 'marketplace' && (
            <Marketplace
              language={language}
              listings={listings}
              currentUser={user}
              isRealAuth={isRealAuth}
            />
          )}
          {tab === 'analytics' && (
            <AnalyticsSection language={language} plantations={plantations} payments={payments} />
          )}

          {/* NOTIFICATIONS */}
          {tab === 'notifications' && (
            <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
              {notifications.map((n) => (
                <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className={`text-sm font-semibold ${n.read ? 'text-neutral-600' : 'text-[#14532D]'}`}>
                      {language === 'hi' ? n.titleHi : n.titleEn}
                      {!n.read && <span className="ml-2 text-[11px] font-normal text-[#16A34A]">New</span>}
                    </p>
                    <p className="text-sm text-neutral-600 mt-1">{language === 'hi' ? n.bodyHi : n.bodyEn}</p>
                    <p className="text-xs text-neutral-400 mt-1 capitalize">{n.category} · {n.timestampLabel || 'Recent'}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(n.id)}
                      className="text-xs font-medium text-[#14532D] hover:underline shrink-0 cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* PROFILE & BANK/UPI */}
          {tab === 'profile' && (
            <form onSubmit={handleProfileSave} className="bg-white border border-neutral-200 rounded-xl p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-[#1F2937]">
                  {language === 'hi' ? 'प्रोफ़ाइल और बैंक / UPI विवरण' : 'Profile & Payout Settings'}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Personal contact & payout details are stored separately under PII-isolated Firestore rules.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Full Name</label>
                  <input value={profName} onChange={(e) => setProfName(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Mobile Number</label>
                  <input value={profMobile} onChange={(e) => setProfMobile(e.target.value)} placeholder="+91 98XXXXXXXX" className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">State</label>
                  <select value={profState} onChange={(e) => setProfState(e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg">
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">District</label>
                  <input value={profDistrict} onChange={(e) => setProfDistrict(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Village</label>
                  <input value={profVillage} onChange={(e) => setProfVillage(e.target.value)} className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">PIN Code</label>
                  <input value={profPin} onChange={(e) => setProfPin(e.target.value)} maxLength={6} className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg" />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Bank Name</label>
                  <input value={profBank} onChange={(e) => setProfBank(e.target.value)} placeholder="State Bank of India" className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Account Last 4 Digits</label>
                  <input value={profLast4} onChange={(e) => setProfLast4(e.target.value)} maxLength={4} placeholder="4321" className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">IFSC Code</label>
                  <input value={profIfsc} onChange={(e) => setProfIfsc(e.target.value)} placeholder="SBIN0001234" className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">UPI ID</label>
                  <input value={profUpi} onChange={(e) => setProfUpi(e.target.value)} placeholder="farmer@upi" className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg" />
                </div>
              </div>

              <button type="submit" disabled={savingProfile} className="px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer disabled:opacity-50">
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Receipt Modal */}
      {receiptPayment && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-neutral-500">GreenCarbon Bharat · Annual Statement (Demo)</p>
                <h3 className="text-lg font-semibold text-[#14532D]">{receiptPayment.receiptNumber}</h3>
              </div>
              <button type="button" onClick={() => setReceiptPayment(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="border-y border-neutral-200 py-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-neutral-500">Farmer</span><span className="font-medium">{receiptPayment.farmerName}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Year</span><span className="font-mono">{receiptPayment.year}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Credits Issued</span><span className="font-mono">{receiptPayment.creditsIssued} tCO₂e</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Price / Credit</span><span className="font-mono">{formatInr(receiptPayment.pricePerCreditInr)}</span></div>
              <div className="flex justify-between pt-2 border-t border-neutral-100"><span className="font-medium">Verified Farmer Payout</span><span className="font-mono font-semibold text-[#16A34A]">{formatInr(receiptPayment.verifiedInr)}</span></div>
              <div className="flex justify-between"><span className="text-neutral-500">Status</span><span className={STATUS_BADGE[receiptPayment.status]?.cls}>{STATUS_BADGE[receiptPayment.status]?.en}</span></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => window.print()} className="px-4 py-2 text-xs font-medium border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer">
                Print Statement
              </button>
              <button type="button" onClick={() => setReceiptPayment(null)} className="px-4 py-2 text-xs font-medium bg-[#14532D] text-white rounded-lg cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
