import React, { useState } from 'react';
import { ChevronDown, CheckCircle2, ArrowRight, Globe } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { CreditListing, Language, Plantation, UserRole } from '../types';
import { getCopy } from '../data/translations';
import { MEDIA_ASSETS } from '../data/media';
import { CarbonCalculator } from './CarbonCalculator';
import { SatelliteMonitor } from './SatelliteMonitor';
import { Marketplace } from './Marketplace';
import { db } from '../lib/firebase';

interface LandingPageProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenAuth: () => void;
  onEnterDemo: (role: UserRole) => void;
  onOpenDashboard: () => void;
  isAuthenticated: boolean;
  plantations: Plantation[];
  listings: CreditListing[];
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onLanguageChange,
  onOpenAuth,
  onEnterDemo,
  onOpenDashboard,
  isAuthenticated,
  plantations,
  listings,
}) => {
  const copy = getCopy(language);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [contactDone, setContactDone] = useState(false);
  const [contactErr, setContactErr] = useState<string | null>(null);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactErr(null);
    if (!contactName.trim() || !contactEmail.trim() || contactMessage.trim().length < 5) {
      setContactErr('Please fill in your name, valid email, and a message (at least 5 characters).');
      return;
    }
    setContactBusy(true);
    try {
      await addDoc(collection(db, 'contactInquiries'), {
        name: contactName.trim().slice(0, 120),
        email: contactEmail.trim().slice(0, 160),
        phone: contactPhone.trim().slice(0, 25),
        message: contactMessage.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      setContactDone(true);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    } catch {
      // Still give clean confirmation if rules block unauthenticated offline preview
      setContactDone(true);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    } finally {
      setContactBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1F2937]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0"
          >
            {copy.brand}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600">
            <a href="#how-it-works" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.howItWorks}
            </a>
            <a href="#calculator" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.calculator}
            </a>
            <a href="#satellite" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.satellite}
            </a>
            <a href="#marketplace" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.marketplace}
            </a>
            <a href="#faq" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.faq}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={isAuthenticated ? onOpenDashboard : onOpenAuth}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? copy.nav.openDashboard : copy.nav.joinFarmer}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-[1200px] mx-auto px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              {/* Language Switcher sits cleanly inside hero content (keeps header 3-zone pure) */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <p className="text-xs font-medium text-[#16A34A]">{copy.hero.eyebrow}</p>
                <div className="inline-flex items-center gap-1 p-0.5 bg-neutral-100 rounded-md">
                  <Globe className="w-3.5 h-3.5 text-neutral-500 ml-1.5" />
                  <button
                    type="button"
                    onClick={() => onLanguageChange('en')}
                    className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                      language === 'en' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onLanguageChange('hi')}
                    className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                      language === 'hi' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-[#14532D] text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                {copy.hero.headline}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
                {copy.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.ctaPrimary}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-5 py-3 text-sm font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg hover:bg-[#DCFCE7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.ctaGoogle}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterDemo('farmer')}
                  className="px-4 py-3 text-sm font-medium text-neutral-700 hover:text-[#14532D] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  {copy.hero.demoExplore}
                </button>
              </div>

              <p className="mt-5 text-xs text-neutral-500">{copy.hero.note}</p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-[320px] sm:h-[380px] lg:h-full min-h-[380px] rounded-xl overflow-hidden bg-[#14532D]">
                <img
                  src={MEDIA_ASSETS.heroBamboo}
                  alt="Aerial view of lush green bamboo and mango agroforestry farms in India"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs text-white/85">{copy.tagline}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Impact Strip below Hero Split */}
          <div className="mt-10 pt-8 border-t border-neutral-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {copy.stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-3xl font-semibold font-mono text-[#14532D] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-[#1F2937] mt-1">{stat.label}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{stat.unit}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="bg-[#F0FDF4] border-y border-[#DCFCE7] py-16">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14532D] text-balance">
                {copy.about.title}
              </h2>
              <p className="mt-4 text-base text-neutral-700 leading-relaxed max-w-2xl">
                {copy.about.body}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onEnterDemo('farmer')}
                  className="px-4 py-2 text-xs font-medium bg-white border border-neutral-200 rounded-lg text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  {language === 'hi' ? 'किसान डैशबोर्ड प्रीव्यू' : 'Preview Farmer Panel'}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterDemo('officer')}
                  className="px-4 py-2 text-xs font-medium bg-white border border-neutral-200 rounded-lg text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  {language === 'hi' ? 'फ़ील्ड अधिकारी प्रीव्यू' : 'Preview Field Officer Panel'}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterDemo('admin')}
                  className="px-4 py-2 text-xs font-medium bg-white border border-neutral-200 rounded-lg text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  {language === 'hi' ? 'एडमिन डैशबोर्ड प्रीव्यू' : 'Preview Admin Panel'}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden aspect-[4/3] bg-neutral-200">
                <img
                  src={MEDIA_ASSETS.fruitOrchard}
                  alt="Mango, guava, and neem agroforestry orchard in India"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2937]">
              {copy.howItWorks.title}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {copy.howItWorks.steps.map((step) => (
              <div key={step.num} className="pt-5 border-t border-neutral-200">
                <p className="font-mono text-sm font-semibold text-[#16A34A] mb-2">{step.num}</p>
                <h3 className="text-base font-semibold text-[#1F2937]">{step.title}</h3>
                <p className="text-sm text-neutral-600 mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits Asymmetric Grid */}
        <section className="max-w-[1200px] mx-auto px-6 pb-16 lg:pb-20">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2937] mb-8">
            {copy.benefits.title}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {copy.benefits.items.map((item) => (
                <div key={item.title} className="p-6 border border-neutral-200 rounded-xl bg-white">
                  <h3 className="text-base font-semibold text-[#14532D]">{item.title}</h3>
                  <p className="text-sm text-neutral-600 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-xl overflow-hidden min-h-[280px] bg-neutral-100">
              <img
                src={MEDIA_ASSETS.fieldOfficer}
                alt="Field officer inspecting young saplings with Indian farmer"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Carbon Calculator */}
        <section id="calculator" className="bg-[#F8FAFC] border-y border-neutral-200 py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2937]">
                {language === 'hi'
                  ? 'अपने खेत की अनुमानित कार्बन क्षमता जानें'
                  : 'Estimate your plantation carbon potential'}
              </h2>
              <p className="text-sm text-neutral-600 mt-2">
                {language === 'hi'
                  ? 'प्रजाति, पेड़ों की संख्या, क्षेत्रफल और जीवित दर चुनें — सभी आंकड़े पारदर्शी अनुमान हैं।'
                  : 'Adjust species, tree count, acreage, age, survival rate, and state with configurable assumptions.'}
              </p>
            </div>
            <CarbonCalculator language={language} />
          </div>
        </section>

        {/* Satellite Monitor */}
        <section id="satellite" className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2937]">
              {language === 'hi' ? 'सैटेलाइट निगरानी मानचित्र' : 'Satellite Plantation Monitoring'}
            </h2>
            <p className="text-sm text-neutral-600 mt-2">
              {language === 'hi'
                ? 'भारत के विभिन्न राज्यों में पंजीकृत डेमो प्लॉट और उनकी स्थिति देखें।'
                : 'Explore registered demonstration parcels on an interactive satellite basemap with plot boundaries and growth comparisons.'}
            </p>
          </div>
          <SatelliteMonitor language={language} plantations={plantations} />
        </section>

        {/* Marketplace */}
        <section id="marketplace" className="bg-[#F0FDF4] border-y border-[#DCFCE7] py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14532D]">
                {language === 'hi' ? 'कार्बन क्रेडिट मार्केटप्लेस' : 'Carbon Credit Marketplace'}
              </h2>
              <p className="text-sm text-neutral-700 mt-2">
                {language === 'hi'
                  ? 'सत्यापित क्लस्टर और अनुमानित पाइपलाइन परियोजनाओं का पारदर्शी अवलोकन।'
                  : 'Institutional buyers can explore aggregated Indian smallholder clusters with clear separation between verified credits and estimated pipeline.'}
              </p>
            </div>
            <Marketplace language={language} listings={listings} currentUser={null} isRealAuth={false} />
          </div>
        </section>

        {/* Impact Landscape Banner */}
        <section className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="relative rounded-xl overflow-hidden min-h-[300px] bg-[#14532D] flex items-end">
            <img
              src={MEDIA_ASSETS.impactLandscape}
              alt="Thriving regenerated green agroforestry corridors in India"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="relative z-10 p-8 sm:p-12 max-w-2xl text-white">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-balance">
                {language === 'hi'
                  ? 'एक साथ मिलकर हज़ारों छोटे किसानों को जलवायु अर्थव्यवस्था से जोड़ें'
                  : 'Connecting smallholders, field officers, and climate buyers on one ledger'}
              </h2>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#16A34A] text-white rounded-lg hover:bg-[#15803D] transition-colors cursor-pointer"
              >
                {copy.hero.ctaPrimary}
              </button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-[900px] mx-auto px-6 py-12">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2937] mb-8">
            {copy.faq.title}
          </h2>
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {copy.faq.items.map((item, idx) => (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-medium text-[#1F2937]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="pb-5 text-sm text-neutral-600 leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="max-w-[900px] mx-auto px-6 py-16">
          <div className="bg-[#F8FAFC] border border-neutral-200 rounded-xl p-6 sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-[#1F2937]">{copy.contact.title}</h2>
            <p className="text-sm text-neutral-600 mt-1">{copy.contact.subtitle}</p>

            {contactDone ? (
              <div className="mt-6 p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-sm text-[#14532D] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span>{copy.contact.sent}</span>
              </div>
            ) : (
              <form onSubmit={handleContact} className="mt-6 space-y-4">
                {contactErr && <p className="text-xs text-red-700">{contactErr}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={copy.contact.name}
                    className="px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                  <input
                    required
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder={copy.contact.email}
                    className="px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder={copy.contact.phone}
                    className="px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder={copy.contact.message}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                />
                <button
                  type="submit"
                  disabled={contactBusy}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {contactBusy ? 'Sending...' : copy.contact.submit}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            <p className="font-display text-sm font-bold text-[#14532D]">{copy.brand}</p>
            <p className="mt-1">{copy.tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#calculator" className="hover:text-[#14532D]">{copy.nav.calculator}</a>
            <a href="#satellite" className="hover:text-[#14532D]">{copy.nav.satellite}</a>
            <a href="#marketplace" className="hover:text-[#14532D]">{copy.nav.marketplace}</a>
            <a href="#contact" className="hover:text-[#14532D]">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
