export type Locale = 'en' | 'ar';

export interface LocalizedText {
  en: string;
  ar: string;
}

export type CurrencyCode = 'EGP' | 'USD';

export type PropertyType =
  | 'villa'
  | 'penthouse'
  | 'apartment'
  | 'chalet'
  | 'townhouse'
  | 'duplex';

export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'off_plan';

export type ListingPurpose = 'sale' | 'resale';

export type DistrictSlug =
  | 'new-cairo'
  | 'new-capital'
  | 'sheikh-zayed'
  | 'north-coast'
  | 'el-gouna'
  | 'zamalek';

export interface PaymentPlan {
  downPaymentPercent: number;
  installmentYears: number;
  deliveryYear: number;
}

export interface Property {
  id: string;
  slug: string;
  referenceCode: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  district: DistrictSlug;
  districtLabel: LocalizedText;
  address: LocalizedText;
  type: PropertyType;
  status: PropertyStatus;
  purpose: ListingPurpose;
  priceEgp: number;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  finishing: LocalizedText;
  featured: boolean;
  projectId: string;
  projectName: LocalizedText;
  developerId: string;
  developerName: LocalizedText;
  paymentPlan: PaymentPlan;
  amenities: LocalizedText[];
  heroImage: string;
  gallery: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  district: DistrictSlug;
  districtLabel: LocalizedText;
  developerId: string;
  developerName: LocalizedText;
  startingPriceEgp: number;
  minAreaSqm: number;
  maxAreaSqm: number;
  unitCount: number;
  deliveryYear: number;
  downPaymentPercent: number;
  installmentYears: number;
  constructionProgress: number;
  unitTypes: PropertyType[];
  highlights: LocalizedText[];
  heroImage: string;
  gallery: string[];
  featured: boolean;
}

export interface Developer {
  id: string;
  slug: string;
  name: LocalizedText;
  foundedYear: number;
  headquarters: LocalizedText;
  summary: LocalizedText;
  deliveredUnits: number;
  activeProjectsCount: number;
  landBankMillionSqm: number;
  flagshipDistricts: DistrictSlug[];
  coverImage: string;
}

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'viewing_scheduled'
  | 'negotiation'
  | 'closed_won'
  | 'archived';

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  preferredLocale: Locale;
  propertyId?: string;
  propertyTitle?: string;
  projectId?: string;
  budgetEgp?: number;
  message: string;
  source: 'property_detail' | 'hero_callback' | 'contact_page' | 'project_inquiry';
  status: LeadStatus;
  assignedAdvisor: string;
  notes?: string;
  createdAt: string;
}

export type UserRole = 'super_admin' | 'sales_director' | 'senior_advisor' | 'content_editor';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  assignedLeadsCount: number;
  lastActiveAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface AuthSession {
  user: UserAccount;
  tokens: AuthTokens;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PropertyFilterParams {
  search?: string;
  district?: DistrictSlug | 'all';
  type?: PropertyType | 'all';
  purpose?: ListingPurpose | 'all';
  minPriceEgp?: number;
  maxPriceEgp?: number;
  minBedrooms?: number;
  featuredOnly?: boolean;
  sortBy?: 'featured' | 'price_asc' | 'price_desc' | 'area_desc';
  page?: number;
  pageSize?: number;
}

export interface AnalyticsSummary {
  totalPortfolioValueEgp: number;
  activeListingsCount: number;
  activeProjectsCount: number;
  openLeadsCount: number;
  scheduledViewingsCount: number;
  conversionRatePercent: number;
  districtBreakdown: Array<{
    district: DistrictSlug;
    label: LocalizedText;
    listingCount: number;
    avgPricePerSqmEgp: number;
  }>;
}

export interface ApiProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  errors?: Record<string, string[]>;
}

export interface LocationGuide {
  slug: DistrictSlug;
  name: LocalizedText;
  region: LocalizedText;
  summary: LocalizedText;
  avgPricePerSqmEgp: number;
  activeProjectsCount: number;
  heroImage: string;
}

export interface Article {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  category: LocalizedText;
  author: string;
  publishedAt: string;
  readMinutes: number;
  coverImage: string;
}

