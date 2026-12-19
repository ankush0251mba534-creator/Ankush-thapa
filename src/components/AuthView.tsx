import React, { useState } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { ArrowLeft, AlertCircle, CheckCircle2, ShieldCheck, Sprout, ClipboardCheck } from 'lucide-react';
import { auth, googleProvider, FIREBASE_CONFIGURED } from '../lib/firebase';
import type { Language, UserRole } from '../types';
import { MEDIA_ASSETS } from '../data/media';

interface AuthViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onBack: () => void;
  onEnterDemo: (role: UserRole) => void;
  onAuthSuccess: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  language,
  onLanguageChange,
  onBack,
  onEnterDemo,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const friendlyAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : 'Authentication failed.';
    if (code === 'auth/popup-closed-by-user') {
      return language === 'hi'
        ? 'Google साइन-इन विंडो बंद हो गई। कृपया पुनः प्रयास करें।'
        : 'Google sign-in popup was closed before completing.';
    }
    if (code === 'auth/operation-not-allowed') {
      return language === 'hi'
        ? 'Firebase Console में Email/Password लॉगिन सक्षम नहीं है (Authentication > Sign-in method)। अभी आप Google से लॉगिन करें या नीचे डेमो डैशबोर्ड देखें।'
        : 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication > Sign-in method > Email/Password). Use Google Sign-In above or preview the demo workspace below.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return language === 'hi'
        ? 'ईमेल या पासवर्ड गलत है।'
        : 'Invalid email or password. Please check and try again.';
    }
    if (code === 'auth/email-already-in-use') {
      return language === 'hi'
        ? 'यह ईमेल पहले से पंजीकृत है। कृपया लॉगिन करें।'
        : 'An account with this email already exists. Please sign in instead.';
    }
    return msg;
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onAuthSuccess();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email.trim());
        setInfo(
          language === 'hi'
            ? 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।'
            : 'Password reset link sent. Please check your inbox.'
        );
      } else if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        onAuthSuccess();
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthSuccess();
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDF4] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Visual Column */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#14532D] flex-col justify-between p-12 text-white">
        <img
          src={MEDIA_ASSETS.farmerBamboo}
          alt="Indian farmer inspecting healthy bamboo plantation"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14532D]/95 via-[#14532D]/55 to-[#14532D]/40" />

        <div className="relative z-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-white/90 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'hi' ? 'मुख्य पृष्ठ पर वापस जाएँ' : 'Back to home'}</span>
          </button>
          <p className="mt-10 font-display text-2xl font-bold tracking-tight">GreenCarbon Bharat</p>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-display text-3xl font-semibold leading-tight text-balance">
            {language === 'hi'
              ? 'हर पेड़ की कीमत। हर किसान की कमाई।'
              : 'Every Tree Counts. Every Farmer Earns.'}
          </h1>
          <p className="mt-3 text-sm text-white/85 leading-relaxed">
            {language === 'hi'
              ? 'Google साइन-इन के माध्यम से सुरक्षित लॉगिन करें और अपने पौधारोपण, निरीक्षण रिपोर्ट व वार्षिक अनुमानित आय को ट्रैक करें।'
              : 'Sign in securely with Firebase Authentication to register plantations, record field inspections, and track annual carbon credit earnings.'}
          </p>
          <p className="mt-6 text-xs text-white/70">
            {FIREBASE_CONFIGURED
              ? 'Connected to Firebase Auth (Google OAuth provisioned).'
              : 'Firebase configuration missing — preview available via demo roles.'}
          </p>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-neutral-200 rounded-xl p-7 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={onBack}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs text-neutral-600 hover:text-[#14532D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </button>
            <div className="flex items-center gap-1 p-0.5 bg-neutral-100 rounded-md ml-auto">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                  language === 'en' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                  language === 'hi' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#1F2937]">
            {mode === 'login'
              ? language === 'hi' ? 'अपने खाते में लॉगिन करें' : 'Sign in to your account'
              : mode === 'register'
                ? language === 'hi' ? 'नया किसान खाता बनाएं' : 'Create farmer account'
                : language === 'hi' ? 'पासवर्ड रीसेट करें' : 'Reset your password'}
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            {language === 'hi'
              ? 'किसान, एडमिन और फ़ील्ड अधिकारी पोर्टल'
              : 'Access Farmer, Admin, or Field Officer workspaces'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mt-4 p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#14532D] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
              <span>{info}</span>
            </div>
          )}

          {/* Real Google Sign-In */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="mt-6 w-full py-2.5 px-4 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-lg text-sm font-medium text-[#1F2937] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {language === 'hi' ? 'Google से जारी रखें' : 'Continue with Google'}
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-neutral-400">
            <span className="h-px flex-1 bg-neutral-200" />
            <span>{language === 'hi' ? 'या ईमेल से' : 'or use email'}</span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  {language === 'hi' ? 'पूरा नाम' : 'Full Name'}
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  placeholder="Rameshwar Deshmukh"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                {language === 'hi' ? 'ईमेल पता' : 'Email Address'}
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                placeholder="farmer@example.com"
              />
            </div>
            {mode !== 'reset' && (
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  {language === 'hi' ? 'पासवर्ड' : 'Password'}
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  placeholder="••••••••"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? language === 'hi' ? 'लॉगिन करें' : 'Sign In'
                  : mode === 'register'
                    ? language === 'hi' ? 'पंजीकरण करें' : 'Create Account'
                    : language === 'hi' ? 'रीसेट लिंक भेजें' : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs text-neutral-600">
            {mode === 'login' ? (
              <>
                <button type="button" onClick={() => setMode('register')} className="hover:text-[#14532D] font-medium cursor-pointer">
                  {language === 'hi' ? 'नया खाता बनाएं' : 'New farmer? Register'}
                </button>
                <button type="button" onClick={() => setMode('reset')} className="hover:text-[#14532D] cursor-pointer">
                  {language === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="hover:text-[#14532D] font-medium cursor-pointer">
                {language === 'hi' ? 'लॉगिन पर वापस जाएँ' : 'Back to Sign In'}
              </button>
            )}
          </div>

          {/* Clearly Labeled Demonstration Role Previews */}
          <div className="mt-7 pt-6 border-t border-neutral-200">
            <p className="text-xs font-medium text-neutral-500 mb-3">
              {language === 'hi'
                ? 'डेमो मोड में सभी 3 डैशबोर्ड देखें (गैर-प्रमाणित प्रीव्यू):'
                : 'Preview Demonstration Workspaces (clearly labeled demo data):'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onEnterDemo('farmer')}
                className="flex flex-col items-center gap-1 p-2.5 border border-neutral-200 rounded-lg hover:bg-[#F0FDF4] hover:border-[#16A34A] text-xs font-medium text-[#1F2937] transition-colors cursor-pointer"
              >
                <Sprout className="w-4 h-4 text-[#16A34A]" />
                <span>{language === 'hi' ? 'किसान' : 'Farmer'}</span>
              </button>
              <button
                type="button"
                onClick={() => onEnterDemo('officer')}
                className="flex flex-col items-center gap-1 p-2.5 border border-neutral-200 rounded-lg hover:bg-[#F0FDF4] hover:border-[#16A34A] text-xs font-medium text-[#1F2937] transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[#14532D]" />
                <span>{language === 'hi' ? 'अधिकारी' : 'Officer'}</span>
              </button>
              <button
                type="button"
                onClick={() => onEnterDemo('admin')}
                className="flex flex-col items-center gap-1 p-2.5 border border-neutral-200 rounded-lg hover:bg-[#F0FDF4] hover:border-[#16A34A] text-xs font-medium text-[#1F2937] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#1F2937]" />
                <span>{language === 'hi' ? 'एडमिन' : 'Admin'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
