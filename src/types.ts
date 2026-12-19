export type Language = 'en' | 'hi';

export type UserRole = 'farmer' | 'officer' | 'admin';

export type TreeSpecies = 'Bamboo' | 'Mango' | 'Neem' | 'Guava' | 'Amla' | 'Other';

export type PlantationStatus = 'pending' | 'under_inspection' | 'verified' | 'rejected';

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed';

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  language: Language;
  state?: string;
  district?: string;
  village?: string;
  registrationStatus: RegistrationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email?: string;
  mobile?: string;
  pinCode?: string;
  bankName?: string;
  accountLast4?: string;
  ifscCode?: string;
  upiId?: string;
  updatedAt?: unknown;
}

export interface Plantation {
  id: string;
  ownerId: string;
  farmerName: string;
  plotName: string;
  state: string;
  district: string;
  village: string;
  pinCode?: string;
  species: TreeSpecies;
  treeCount: number;
  areaAcres: number;
  plantationDate: string;
  survivalRate: number;
  latitude: number;
  longitude: number;
  photoUrl?: string;
  landPhotoNote?: string;
  status: PlantationStatus;
  assignedOfficerId?: string;
  estimatedAnnualCO2Tons: number;
  estimatedAnnualCredits: number;
  verifiedCredits: number;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  ndviIllustrative?: number;
  lastSatelliteDate?: string;
}

export interface InspectionReport {
  id: string;
  plantationId: string;
  farmerId: string;
  officerId: string;
  officerName: string;
  visitDate: string;
  observedSurvivalRate: number;
  avgTreeHeightCm: number;
  soilHealth: 'Good' | 'Moderate' | 'Needs Care';
  latitude: number;
  longitude: number;
  photoLabel?: string;
  notes: string;
  recommendation: 'approve' | 'follow_up' | 'reject';
  isDemo?: boolean;
  createdAt?: unknown;
}

export interface FarmerPayment {
  id: string;
  farmerId: string;
  farmerName: string;
  plantationId: string;
  plotName?: string;
  year: number;
  estimatedInr: number;
  verifiedInr: number;
  creditsIssued: number;
  pricePerCreditInr: number;
  status: PaymentStatus;
  receiptNumber: string;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CreditListing {
  id: string;
  projectName: string;
  state: string;
  species: string;
  creditType: 'verified' | 'estimated';
  totalCreditsTons: number;
  availableCreditsTons: number;
  pricePerCreditInr: number;
  vintageYear: number;
  registryStandard: string;
  status: 'available' | 'reserved' | 'sold';
  summary: string;
  farmersCount?: number;
  acresCovered?: number;
  isDemo?: boolean;
  createdAt?: unknown;
}

export interface BuyerInquiry {
  id: string;
  listingId: string;
  requesterUid: string;
  organization: string;
  contactName: string;
  email: string;
  requestedTons: number;
  notes?: string;
  status: 'submitted' | 'reviewed' | 'approved';
  createdAt?: unknown;
}

export interface AppNotification {
  id: string;
  userId: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  category: 'registration' | 'verification' | 'inspection' | 'credits' | 'payment' | 'maintenance';
  read: boolean;
  timestampLabel?: string;
  createdAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  error?: boolean;
  timestamp: string;
}

export type AppView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'satellite'
  | 'marketplace'
  | 'analytics'
  | 'calculator';
