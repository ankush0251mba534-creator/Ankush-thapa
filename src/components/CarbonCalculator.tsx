import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Info, SlidersHorizontal } from 'lucide-react';
import type { Language, TreeSpecies } from '../types';
import {
  calculateCarbonEstimate,
  formatInr,
  formatNumber,
  INDIAN_STATES,
  SPECIES_ASSUMPTIONS,
} from '../lib/carbonModel';

interface CarbonCalculatorProps {
  language: Language;
  compact?: boolean;
}

const SPECIES_LIST: TreeSpecies[] = ['Bamboo', 'Mango', 'Neem', 'Guava', 'Amla', 'Other'];

export const CarbonCalculator: React.FC<CarbonCalculatorProps> = ({ language, compact = false }) => {
  const [species, setSpecies] = useState<TreeSpecies>('Bamboo');
  const [treeCount, setTreeCount] = useState<number>(500);
  const [unit, setUnit] = useState<'acres' | 'hectares'>('acres');
  const [areaInput, setAreaInput] = useState<number>(2.0);
  const [ageYears, setAgeYears] = useState<number>(3);
  const [survivalRate, setSurvivalRate] = useState<number>(88);
  const [stateName, setStateName] = useState<string>('Maharashtra');
  const [priceInr, setPriceInr] = useState<number>(1450);
  const [bufferPct, setBufferPct] = useState<number>(20);
  const [showAssumptions, setShowAssumptions] = useState(false);

  const areaAcres = unit === 'hectares' ? areaInput * 2.47105 : areaInput;

  const result = useMemo(
    () =>
      calculateCarbonEstimate({
        species,
        treeCount,
        areaAcres,
        plantationAgeYears: ageYears,
        survivalRatePct: survivalRate,
        state: stateName,
        pricePerCreditInr: priceInr,
        bufferDeductionPct: bufferPct,
      }),
    [species, treeCount, areaAcres, ageYears, survivalRate, stateName, priceInr, bufferPct]
  );

  const speciesMeta = SPECIES_ASSUMPTIONS[species];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F0FDF4]">
        <div>
          <p className="text-xs font-medium text-[#14532D] mb-1">
            {language === 'hi' ? 'अनुमानित कार्बन मॉडल (केवल प्रदर्शन)' : 'Transparent Estimation Tool (Illustrative Only)'}
          </p>
          <h3 className="text-xl font-semibold text-[#1F2937]">
            {language === 'hi' ? 'कार्बन क्रेडिट कैलकुलेटर' : 'Carbon Credit Estimation Calculator'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowAssumptions((s) => !s)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] bg-white border border-neutral-200 rounded-lg px-3 py-2 hover:bg-neutral-50 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {language === 'hi' ? 'मान्यताएँ बदलें' : 'Configure Assumptions'}
        </button>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-12 ${compact ? '' : 'divide-y lg:divide-y-0 lg:divide-x divide-neutral-200'}`}>
        {/* Left Inputs */}
        <div className="lg:col-span-5 p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1.5">
              {language === 'hi' ? 'पेड़ की प्रजाति' : 'Tree Species'}
            </label>
            <select
              value={species}
              onChange={(e) => {
                const sp = e.target.value as TreeSpecies;
                setSpecies(sp);
                setSurvivalRate(SPECIES_ASSUMPTIONS[sp].defaultSurvival);
              }}
              className="w-full px-3 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]"
            >
              {SPECIES_LIST.map((sp) => (
                <option key={sp} value={sp}>
                  {language === 'hi' ? SPECIES_ASSUMPTIONS[sp].labelHi : SPECIES_ASSUMPTIONS[sp].labelEn}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-neutral-500">
              {language === 'hi' ? speciesMeta.notesHi : speciesMeta.notesEn}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                {language === 'hi' ? 'पेड़ों की संख्या' : 'Number of Trees'}
              </label>
              <input
                type="number"
                min={1}
                max={200000}
                value={treeCount}
                onChange={(e) => setTreeCount(Math.max(1, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-neutral-600">
                  {language === 'hi' ? 'क्षेत्रफल' : 'Plantation Area'}
                </label>
                <button
                  type="button"
                  onClick={() => setUnit((u) => (u === 'acres' ? 'hectares' : 'acres'))}
                  className="text-[11px] font-medium text-[#16A34A] hover:underline cursor-pointer"
                >
                  {unit === 'acres' ? 'Acres' : 'Hectares'} ⇄
                </button>
              </div>
              <input
                type="number"
                min={0.1}
                step={0.1}
                max={5000}
                value={areaInput}
                onChange={(e) => setAreaInput(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                {language === 'hi' ? 'पौधारोपण आयु (वर्ष)' : 'Plantation Age (Years)'}
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={ageYears}
                onChange={(e) => setAgeYears(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                {language === 'hi' ? 'राज्य' : 'State / Region'}
              </label>
              <select
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#16A34A]"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-neutral-600">
                {language === 'hi' ? 'अनुमानित जीवित दर' : 'Tree Survival Rate'}
              </span>
              <span className="font-mono font-semibold text-[#14532D] tabular-nums">{survivalRate}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={100}
              value={survivalRate}
              onChange={(e) => setSurvivalRate(Number(e.target.value))}
              className="w-full accent-[#16A34A] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-400 mt-1 tabular-nums">
              <span>{formatNumber(result.survivingTrees)} {language === 'hi' ? 'जीवित पेड़' : 'surviving trees'}</span>
              <span>{speciesMeta.recommendedSpacing}</span>
            </div>
          </div>

          {showAssumptions && (
            <div className="pt-4 border-t border-neutral-200 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  {language === 'hi' ? 'क्रेडिट दर (₹/टन)' : 'Credit Price (₹/tCO₂e)'}
                </label>
                <input
                  type="number"
                  min={400}
                  max={5000}
                  step={50}
                  value={priceInr}
                  onChange={(e) => setPriceInr(Math.max(400, Number(e.target.value) || 1200))}
                  className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  {language === 'hi' ? 'रिस्क बफर कटौती (%)' : 'Risk Buffer Pool (%)'}
                </label>
                <input
                  type="number"
                  min={5}
                  max={40}
                  value={bufferPct}
                  onChange={(e) => setBufferPct(Math.max(5, Math.min(40, Number(e.target.value) || 20)))}
                  className="w-full px-3 py-2 text-sm tabular-nums border border-neutral-200 rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-neutral-200">
            <div>
              <p className="text-xs text-neutral-500 mb-1">
                {language === 'hi' ? 'अवशोषित CO₂ (अनुमान)' : 'Est. Annual CO₂'}
              </p>
              <p className="text-2xl font-semibold text-[#1F2937] font-mono tabular-nums">
                {formatNumber(result.currentAnnualCO2Tons, 1)} t
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                {language === 'hi' ? `परिपक्व: ${formatNumber(result.matureAnnualCO2Tons, 1)} टन` : `Mature: ${formatNumber(result.matureAnnualCO2Tons, 1)} t/yr`}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">
                {language === 'hi' ? 'अनुमानित क्रेडिट' : 'Est. Net Credits'}
              </p>
              <p className="text-2xl font-semibold text-[#14532D] font-mono tabular-nums">
                {formatNumber(result.estimatedAnnualCredits, 1)}
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                {result.assumptionsUsed.bufferPct}% buffer held
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">
                {language === 'hi' ? 'सकल मूल्य (अनुमान)' : 'Est. Gross Value'}
              </p>
              <p className="text-2xl font-semibold text-[#1F2937] font-mono tabular-nums">
                {formatInr(result.estimatedAnnualValueInr)}
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                @ {formatInr(result.assumptionsUsed.pricePerCreditInr)}/credit
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 mb-1">
                {language === 'hi' ? 'किसान हिस्सा (70%)' : 'Est. Farmer Income'}
              </p>
              <p className="text-2xl font-semibold text-[#16A34A] font-mono tabular-nums">
                {formatInr(result.estimatedFarmerInr)}
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                {language === 'hi' ? 'वार्षिक अनुमानित' : 'Per year estimate'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h4 className="text-sm font-semibold text-[#1F2937]">
                {language === 'hi' ? '10-वर्षीय संचयी अनुमानित क्रेडिट वक्र' : '10-Year Cumulative Credit Projection (Estimate)'}
              </h4>
              <span className="text-xs text-neutral-500 font-mono tabular-nums">
                10-yr est: {formatNumber(result.tenYearTotalCredits, 1)} credits · {formatInr(result.tenYearTotalFarmerInr)}
              </span>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.projection} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown, name: unknown) => {
                      const num = Number(val ?? 0);
                      if (name === 'cumulativeCredits') return [`${num.toFixed(1)} tCO₂e`, 'Cumulative Credits (Est.)'];
                      if (name === 'annualCO2Tons') return [`${num.toFixed(2)} tCO₂e`, 'Annual CO₂ (Est.)'];
                      return [String(val), String(name)];
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeCredits"
                    stroke="#14532D"
                    strokeWidth={2}
                    fill="#DCFCE7"
                  />
                  <Area
                    type="monotone"
                    dataKey="annualCO2Tons"
                    stroke="#16A34A"
                    strokeWidth={1.5}
                    fill="#F0FDF4"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 bg-[#F8FAFC] border border-neutral-200 rounded-lg text-xs text-neutral-600 leading-relaxed">
            <Info className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
            <p>
              {language === 'hi'
                ? 'महत्वपूर्ण सूचना: ये सभी आंकड़े केवल अनुमान हैं और सत्यापित या बिक्री योग्य कार्बन क्रेडिट नहीं हैं। वास्तविक क्रेडिट स्वीकृत पद्धति, अतिरिक्तता, स्थायित्व, लीकेज आकलन, निरंतर निगरानी और स्वतंत्र सत्यापन पर निर्भर करते हैं।'
                : 'Estimation notice: Outputs shown above are illustrative estimates only — not officially verified, issued, or tradable carbon credits. Actual issued credits depend on approved methodologies, additionality, permanence, leakage assessment, monitoring, and independent third-party verification.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
