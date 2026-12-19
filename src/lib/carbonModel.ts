import type { TreeSpecies } from '../types';

export interface SpeciesAssumption {
  species: TreeSpecies;
  labelEn: string;
  labelHi: string;
  /** Illustrative annual CO2e sequestration per mature surviving tree (kg/tree/yr) */
  annualKgPerTree: number;
  /** Years to reach ~100% mature absorption rate */
  maturityYears: number;
  recommendedSpacing: string;
  defaultSurvival: number;
  notesEn: string;
  notesHi: string;
}

export const SPECIES_ASSUMPTIONS: Record<TreeSpecies, SpeciesAssumption> = {
  Bamboo: {
    species: 'Bamboo',
    labelEn: 'Bamboo (Bambusa balcooa / tulda)',
    labelHi: 'बांस (बैम्बूसा बालकोआ / तुल्डा)',
    annualKgPerTree: 28,
    maturityYears: 4,
    recommendedSpacing: '4m × 4m (~250 clumps/acre)',
    defaultSurvival: 88,
    notesEn: 'Fast-growing clump bamboo with strong soil-binding roots and harvestable poles.',
    notesHi: 'तेज़ी से बढ़ने वाला बांस, मिट्टी को बाँधे रखता है और अतिरिक्त उपज भी देता है।',
  },
  Mango: {
    species: 'Mango',
    labelEn: 'Mango (Amrapali / Dasheri)',
    labelHi: 'आम (आम्रपाली / दशहरी)',
    annualKgPerTree: 22,
    maturityYears: 7,
    recommendedSpacing: '5m × 5m (~160 trees/acre)',
    defaultSurvival: 82,
    notesEn: 'Dual-income fruit canopy providing seasonal harvest alongside long-term biomass.',
    notesHi: 'फल से सालाना आय और लंबे समय तक कार्बन अवशोषण दोनों का लाभ।',
  },
  Neem: {
    species: 'Neem',
    labelEn: 'Neem (Azadirachta indica)',
    labelHi: 'नीम',
    annualKgPerTree: 24,
    maturityYears: 6,
    recommendedSpacing: '6m × 6m (~110 trees/acre)',
    defaultSurvival: 90,
    notesEn: 'Drought-resilient native shade species ideal for bunds and dryland parcels.',
    notesHi: 'कम पानी में भी मजबूत रहने वाला देसी वृक्ष, खेत की मेड़ों के लिए उपयुक्त।',
  },
  Guava: {
    species: 'Guava',
    labelEn: 'Guava (Allahabad Safeda / L-49)',
    labelHi: 'अमरूद (इलाहाबादी सफेदा / एल-49)',
    annualKgPerTree: 14,
    maturityYears: 5,
    recommendedSpacing: '4m × 4m (~250 trees/acre)',
    defaultSurvival: 84,
    notesEn: 'Early-bearing orchard tree suited to smallholders seeking steady fruit revenue.',
    notesHi: 'जल्दी फल देने वाला पेड़, छोटे किसानों के लिए नियमित आय का साधन।',
  },
  Amla: {
    species: 'Amla',
    labelEn: 'Amla (Indian Gooseberry)',
    labelHi: 'आंवला',
    annualKgPerTree: 16,
    maturityYears: 6,
    recommendedSpacing: '5m × 5m (~160 trees/acre)',
    defaultSurvival: 86,
    notesEn: 'Hardy medicinal fruit species well adapted to semi-arid regions.',
    notesHi: 'अर्ध-शुष्क क्षेत्रों में आसानी से उगने वाला उपयोगी फलदार पेड़।',
  },
  Other: {
    species: 'Other',
    labelEn: 'Mixed Native Agroforestry',
    labelHi: 'मिश्रित देसी कृषि-वानिकी वृक्ष',
    annualKgPerTree: 18,
    maturityYears: 6,
    recommendedSpacing: '5m × 5m (~160 trees/acre)',
    defaultSurvival: 80,
    notesEn: 'Conservative baseline factor for mixed native species.',
    notesHi: 'मिश्रित स्थानीय प्रजातियों के लिए सुरक्षित अनुमानित दर।',
  },
};

export const INDIAN_STATES = [
  'Maharashtra',
  'Madhya Pradesh',
  'Odisha',
  'Assam',
  'Uttar Pradesh',
  'Karnataka',
  'Rajasthan',
  'Gujarat',
  'Chhattisgarh',
  'Bihar',
  'Tamil Nadu',
  'Andhra Pradesh',
  'Telangana',
  'Jharkhand',
  'West Bengal',
] as const;

export const STATE_REGIONAL_FACTOR: Record<string, number> = {
  Assam: 1.12,
  Odisha: 1.06,
  Maharashtra: 1.0,
  'Madhya Pradesh': 0.98,
  Karnataka: 1.04,
  'Uttar Pradesh': 0.96,
  Rajasthan: 0.84,
  Gujarat: 0.92,
  Chhattisgarh: 1.05,
  Bihar: 0.98,
  'Tamil Nadu': 1.01,
  'Andhra Pradesh': 1.0,
  Telangana: 0.99,
  Jharkhand: 1.03,
  'West Bengal': 1.08,
};

export interface CalculatorInput {
  species: TreeSpecies;
  treeCount: number;
  areaAcres: number;
  plantationAgeYears: number;
  survivalRatePct: number;
  state: string;
  pricePerCreditInr: number;
  bufferDeductionPct: number;
}

export interface AnnualProjectionPoint {
  year: string;
  annualCO2Tons: number;
  cumulativeCredits: number;
  estimatedFarmerInr: number;
}

export interface CalculatorResult {
  survivingTrees: number;
  currentAnnualCO2Tons: number;
  matureAnnualCO2Tons: number;
  estimatedAnnualCredits: number;
  bufferCreditsHeld: number;
  estimatedAnnualValueInr: number;
  farmerSharePct: number;
  estimatedFarmerInr: number;
  tenYearTotalCredits: number;
  tenYearTotalFarmerInr: number;
  projection: AnnualProjectionPoint[];
  assumptionsUsed: {
    baseKgPerTree: number;
    regionalFactor: number;
    bufferPct: number;
    farmerSharePct: number;
    pricePerCreditInr: number;
  };
}

/** Transparent, configurable demonstration estimator. Clearly NOT verified/issued credits. */
export function calculateCarbonEstimate(input: CalculatorInput): CalculatorResult {
  const assumption = SPECIES_ASSUMPTIONS[input.species] ?? SPECIES_ASSUMPTIONS.Other;
  const regionalFactor = STATE_REGIONAL_FACTOR[input.state] ?? 1.0;
  const farmerSharePct = 70; // Illustrative net farmer share after MRV/aggregation fees

  const safeTrees = Math.max(1, Number(input.treeCount) || 0);
  const safeSurvival = Math.min(100, Math.max(10, Number(input.survivalRatePct) || 0)) / 100;
  const safeAge = Math.max(0, Number(input.plantationAgeYears) || 0);
  const safePrice = Math.max(200, Number(input.pricePerCreditInr) || 1200);
  const safeBuffer = Math.min(40, Math.max(5, Number(input.bufferDeductionPct) || 20)) / 100;

  const survivingTrees = Math.round(safeTrees * safeSurvival);

  const growthCurve = (age: number) => {
    if (age <= 0) return 0.15;
    if (age >= assumption.maturityYears) return 1.0;
    return Number((0.18 + 0.82 * Math.pow(age / assumption.maturityYears, 0.85)).toFixed(3));
  };

  const matureAnnualCO2Tons = (survivingTrees * assumption.annualKgPerTree * regionalFactor) / 1000;
  const currentAnnualCO2Tons = matureAnnualCO2Tons * growthCurve(safeAge);

  const bufferCreditsHeld = currentAnnualCO2Tons * safeBuffer;
  const estimatedAnnualCredits = Math.max(0, currentAnnualCO2Tons - bufferCreditsHeld);
  const estimatedAnnualValueInr = estimatedAnnualCredits * safePrice;
  const estimatedFarmerInr = estimatedAnnualValueInr * (farmerSharePct / 100);

  let cumulativeCredits = 0;
  let tenYearTotalFarmerInr = 0;
  const projection: AnnualProjectionPoint[] = [];

  for (let yr = 1; yr <= 10; yr++) {
    const ageAtYr = safeAge + yr;
    const annualCO2 = matureAnnualCO2Tons * growthCurve(ageAtYr);
    const netCredits = annualCO2 * (1 - safeBuffer);
    cumulativeCredits += netCredits;
    const farmerInr = netCredits * safePrice * (farmerSharePct / 100);
    tenYearTotalFarmerInr += farmerInr;
    projection.push({
      year: `Yr ${yr}`,
      annualCO2Tons: Number(annualCO2.toFixed(2)),
      cumulativeCredits: Number(cumulativeCredits.toFixed(2)),
      estimatedFarmerInr: Math.round(farmerInr),
    });
  }

  return {
    survivingTrees,
    currentAnnualCO2Tons: Number(currentAnnualCO2Tons.toFixed(2)),
    matureAnnualCO2Tons: Number(matureAnnualCO2Tons.toFixed(2)),
    estimatedAnnualCredits: Number(estimatedAnnualCredits.toFixed(2)),
    bufferCreditsHeld: Number(bufferCreditsHeld.toFixed(2)),
    estimatedAnnualValueInr: Math.round(estimatedAnnualValueInr),
    farmerSharePct,
    estimatedFarmerInr: Math.round(estimatedFarmerInr),
    tenYearTotalCredits: Number(cumulativeCredits.toFixed(2)),
    tenYearTotalFarmerInr: Math.round(tenYearTotalFarmerInr),
    projection,
    assumptionsUsed: {
      baseKgPerTree: assumption.annualKgPerTree,
      regionalFactor,
      bufferPct: Math.round(safeBuffer * 100),
      farmerSharePct,
      pricePerCreditInr: safePrice,
    },
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function formatNumber(num: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num || 0);
}

export function downloadCsv(filename: string, rows: Record<string, string | number | boolean | null | undefined>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
