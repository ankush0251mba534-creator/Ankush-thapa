import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { CreditListing, Language, UserProfile } from '../types';
import { formatInr, formatNumber } from '../lib/carbonModel';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface MarketplaceProps {
  language: Language;
  listings: CreditListing[];
  currentUser: UserProfile | null;
  isRealAuth: boolean;
}

export const Marketplace: React.FC<MarketplaceProps> = ({
  language,
  listings,
  currentUser,
  isRealAuth,
}) => {
  const [filter, setFilter] = useState<'all' | 'verified' | 'estimated'>('all');
  const [selectedListing, setSelectedListing] = useState<CreditListing | null>(null);
  const [org, setOrg] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [tons, setTons] = useState(100);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === 'all' ? listings : listings.filter((l) => l.creditType === filter)),
    [listings, filter]
  );

  const totals = useMemo(() => {
    const verifiedAvail = listings
      .filter((l) => l.creditType === 'verified')
      .reduce((sum, l) => sum + l.availableCreditsTons, 0);
    const estimatedAvail = listings
      .filter((l) => l.creditType === 'estimated')
      .reduce((sum, l) => sum + l.availableCreditsTons, 0);
    return { verifiedAvail, estimatedAvail };
  }, [listings]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;
    if (!org.trim() || !contactName.trim() || !email.trim() || tons <= 0) {
      setFeedback('Please fill in all required organization and contact details.');
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      if (isRealAuth && currentUser && !selectedListing.isDemo) {
        await addDoc(collection(db, 'buyerInquiries'), {
          listingId: selectedListing.id,
          requesterUid: currentUser.uid,
          organization: org.trim().slice(0, 140),
          contactName: contactName.trim().slice(0, 120),
          email: email.trim().slice(0, 160),
          requestedTons: Number(tons),
          notes: notes.trim().slice(0, 600),
          status: 'submitted',
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'buyerInquiries'));
      }
      setFeedback(
        language === 'hi'
          ? 'आपका अनुरोध दर्ज हो गया है (डेमो सूची — वास्तविक खरीद अनुबंध अलग से सत्यापित होगा)।'
          : 'Inquiry recorded. Our institutional desk will follow up with registry documentation (Demo listing).'
      );
      setOrg('');
      setContactName('');
      setEmail('');
      setNotes('');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500 mb-1">
            {language === 'hi' ? 'सत्यापित क्रेडिट उपलब्ध (डेमो)' : 'Verified Credits Listed (Demo)'}
          </p>
          <p className="text-3xl font-semibold font-mono text-[#14532D] tabular-nums">
            {formatNumber(totals.verifiedAvail)} t
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {language === 'hi' ? 'स्वतंत्र ऑडिट पूर्ण क्लस्टर' : 'Issued / audit-completed clusters'}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500 mb-1">
            {language === 'hi' ? 'अनुमानित पाइपलाइन (असत्यापित)' : 'Estimated Pipeline (Unverified)'}
          </p>
          <p className="text-3xl font-semibold font-mono text-[#1F2937] tabular-nums">
            {formatNumber(totals.estimatedAvail)} t
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {language === 'hi' ? 'अभी बिक्री हेतु जारी नहीं' : 'Not yet issued or tradable'}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500 mb-1">
            {language === 'hi' ? 'सक्रिय परियोजना क्लस्टर' : 'Aggregated Project Clusters'}
          </p>
          <p className="text-3xl font-semibold font-mono text-[#1F2937] tabular-nums">
            {listings.length}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {language === 'hi' ? 'संस्थागत खरीदारों के लिए उपलब्ध' : 'Open for institutional diligence'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
          {([
            ['all', language === 'hi' ? 'सभी परियोजनाएँ' : 'All Listings'],
            ['verified', language === 'hi' ? 'सत्यापित क्रेडिट' : 'Verified Credits'],
            ['estimated', language === 'hi' ? 'अनुमानित पाइपलाइन' : 'Estimated Pipeline'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filter === key ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-neutral-500 inline-flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#14532D]" />
          {language === 'hi'
            ? 'अनुमानित और सत्यापित क्रेडिट अलग-अलग दर्शाए जाते हैं'
            : 'Demonstration listings · Estimated pipeline credits are strictly separated from verified credits'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
                <span className={item.creditType === 'verified' ? 'text-[#16A34A] font-medium' : 'text-amber-700 font-medium'}>
                  {item.creditType === 'verified'
                    ? language === 'hi' ? 'सत्यापित (डेमो)' : 'Verified (Demo)'
                    : language === 'hi' ? 'अनुमानित पाइपलाइन' : 'Estimated Pipeline'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.state}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Vintage {item.vintageYear}</span>
              </div>
              <h4 className="text-lg font-semibold text-[#1F2937]">{item.projectName}</h4>
              <p className="text-sm text-neutral-600 mt-2 leading-relaxed">{item.summary}</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-neutral-100 text-xs">
                <div>
                  <p className="text-neutral-500">{language === 'hi' ? 'उपलब्ध' : 'Available'}</p>
                  <p className="font-mono font-semibold text-[#1F2937] tabular-nums mt-0.5">
                    {formatNumber(item.availableCreditsTons)} t
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">{language === 'hi' ? 'दर' : 'Price / Credit'}</p>
                  <p className="font-mono font-semibold text-[#14532D] tabular-nums mt-0.5">
                    {formatInr(item.pricePerCreditInr)}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500">{language === 'hi' ? 'किसान / एकड़' : 'Cluster Size'}</p>
                  <p className="font-mono font-semibold text-[#1F2937] tabular-nums mt-0.5">
                    {item.farmersCount ?? '—'} · {item.acresCovered ?? '—'} ac
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="text-[11px] text-neutral-500 truncate">{item.registryStandard}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedListing(item);
                    setFeedback(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {item.creditType === 'verified'
                    ? language === 'hi' ? 'खरीद पूछताछ' : 'Request Allocation'
                    : language === 'hi' ? 'रुचि दर्ज करें' : 'Register Interest'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Buyer Inquiry Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-xl max-w-md w-full p-6 animate-panel-enter">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-neutral-500">Institutional Buyer Inquiry</p>
                <h4 className="text-lg font-semibold text-[#1F2937]">{selectedListing.projectName}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-md cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedback ? (
              <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-sm text-[#14532D] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
                <div>
                  <p>{feedback}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedListing(null)}
                    className="mt-3 px-3 py-1.5 text-xs font-medium bg-[#14532D] text-white rounded-md cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Organization / Company</label>
                  <input
                    required
                    type="text"
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    placeholder="e.g. Bharat Sustainability Corp"
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Contact Name</label>
                    <input
                      required
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">Work Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Requested Volume (tCO₂e)</label>
                  <input
                    required
                    type="number"
                    min={10}
                    max={selectedListing.availableCreditsTons}
                    value={tons}
                    onChange={(e) => setTons(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Vintage preference, retirement timeline..."
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedListing(null)}
                    className="px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit Inquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
