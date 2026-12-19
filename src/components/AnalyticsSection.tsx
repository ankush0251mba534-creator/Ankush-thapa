import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Download } from 'lucide-react';
import type { FarmerPayment, Language, Plantation } from '../types';
import { MONTHLY_GROWTH_DATA, STATE_DISTRIBUTION_DATA } from '../data/demoData';
import { downloadCsv, formatInr, formatNumber } from '../lib/carbonModel';

interface AnalyticsSectionProps {
  language: Language;
  plantations: Plantation[];
  payments: FarmerPayment[];
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  language,
  plantations,
  payments,
}) => {
  const totalTrees = plantations.reduce((s, p) => s + p.treeCount, 0) + 738320;
  const totalAcres = plantations.reduce((s, p) => s + p.areaAcres, 0) + 3872.1;
  const totalVerifiedCredits = plantations.reduce((s, p) => s + p.verifiedCredits, 0) + 5765.9;
  const totalPayouts = payments.reduce((s, p) => s + p.verifiedInr, 0) + 7594180;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-[#1F2937]">
            {language === 'hi' ? 'प्लेटफ़ॉर्म प्रदर्शन व रिपोर्ट' : 'Platform Analytics & Reports'}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {language === 'hi'
              ? 'पंजीकृत पौधारोपण + डेमो समग्र आंकड़े (निर्यात के लिए CSV उपलब्ध)'
              : 'Live user entries combined with clearly labeled demonstration baselines'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'greencarbon_plantations_report.csv',
                plantations.map((p) => ({
                  id: p.id,
                  farmerName: p.farmerName,
                  plotName: p.plotName,
                  state: p.state,
                  district: p.district,
                  species: p.species,
                  treeCount: p.treeCount,
                  areaAcres: p.areaAcres,
                  survivalRate: p.survivalRate,
                  estAnnualCO2Tons: p.estimatedAnnualCO2Tons,
                  verifiedCredits: p.verifiedCredits,
                  status: p.status,
                  isDemo: p.isDemo,
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#14532D] bg-white border border-neutral-200 rounded-lg hover:bg-[#F0FDF4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {language === 'hi' ? 'पौधारोपण CSV' : 'Plantations CSV'}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'greencarbon_state_distribution.csv',
                STATE_DISTRIBUTION_DATA.map((s) => ({
                  state: s.state,
                  acres: s.acres,
                  trees: s.trees,
                  estimatedOrVerifiedCredits: s.verifiedCredits,
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {language === 'hi' ? 'राज्यवार CSV' : 'State Summary CSV'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">{language === 'hi' ? 'कुल पेड़ (डेमो सहित)' : 'Total Trees Tracked'}</p>
          <p className="text-2xl font-semibold font-mono text-[#1F2937] tabular-nums mt-1">
            {formatNumber(totalTrees)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">{language === 'hi' ? 'कुल भूमि क्षेत्र' : 'Total Land Covered'}</p>
          <p className="text-2xl font-semibold font-mono text-[#1F2937] tabular-nums mt-1">
            {formatNumber(totalAcres, 0)} ac
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">{language === 'hi' ? 'सत्यापित / पाइपलाइन' : 'Credits Verified (Demo)'}</p>
          <p className="text-2xl font-semibold font-mono text-[#14532D] tabular-nums mt-1">
            {formatNumber(totalVerifiedCredits, 1)} t
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs text-neutral-500">{language === 'hi' ? 'कुल किसान भुगतान' : 'Farmer Payouts (Demo)'}</p>
          <p className="text-2xl font-semibold font-mono text-[#16A34A] tabular-nums mt-1">
            {formatInr(totalPayouts)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h4 className="text-sm font-semibold text-[#1F2937] mb-1">
            {language === 'hi' ? 'राज्यवार पौधारोपण क्षेत्र (एकड़)' : 'State-wise Plantation Area (Acres)'}
          </h4>
          <p className="text-xs text-neutral-500 mb-4">Demonstration cluster distribution across India</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={STATE_DISTRIBUTION_DATA} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="state" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #E5E7EB' }} />
                <Bar dataKey="acres" name="Acres" fill="#14532D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h4 className="text-sm font-semibold text-[#1F2937] mb-1">
            {language === 'hi' ? 'मासिक कार्बन क्रेडिट संचय' : 'Monthly Credit Pipeline Growth'}
          </h4>
          <p className="text-xs text-neutral-500 mb-4">Cumulative tCO₂e tracked across demonstration clusters</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_GROWTH_DATA} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #E5E7EB' }} />
                <Area type="monotone" dataKey="credits" name="Est. / Verified tCO₂e" stroke="#16A34A" strokeWidth={2} fill="#DCFCE7" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
