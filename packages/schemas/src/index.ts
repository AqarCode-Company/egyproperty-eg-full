import { z } from 'zod';

export const districtEnum = z.enum([
  'new-cairo',
  'new-capital',
  'sheikh-zayed',
  'north-coast',
  'el-gouna',
  'zamalek',
]);

export const propertyTypeEnum = z.enum([
  'villa',
  'penthouse',
  'apartment',
  'chalet',
  'townhouse',
  'duplex',
]);

export const propertyStatusEnum = z.enum(['available', 'reserved', 'sold', 'off_plan']);

export const leadStatusEnum = z.enum([
  'new',
  'contacted',
  'viewing_scheduled',
  'negotiation',
  'closed_won',
  'archived',
]);

export const leadInquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(8, 'Please enter a valid phone number')
    .max(24)
    .regex(/^[+\d\s()-]+$/, 'Phone number contains invalid characters'),
  preferredLocale: z.enum(['en', 'ar']),
  propertyId: z.string().optional(),
  propertyTitle: z.string().optional(),
  projectId: z.string().optional(),
  budgetEgp: z.number().nonnegative().optional(),
  message: z.string().trim().min(5, 'Please share a brief note about your requirements').max(1500),
  source: z.enum(['property_detail', 'hero_callback', 'contact_page', 'project_inquiry']),
});

export type LeadInquiryInput = z.infer<typeof leadInquirySchema>;

export const createPropertySchema = z.object({
  titleEn: z.string().trim().min(4, 'English title must be at least 4 characters'),
  titleAr: z.string().trim().min(4, 'Arabic title must be at least 4 characters'),
  summaryEn: z.string().trim().min(10, 'English summary is required'),
  summaryAr: z.string().trim().min(10, 'Arabic summary is required'),
  district: districtEnum,
  type: propertyTypeEnum,
  status: propertyStatusEnum,
  purpose: z.enum(['sale', 'resale']),
  priceEgp: z.number().min(500000, 'Price must be at least 500,000 EGP'),
  areaSqm: z.number().min(40, 'Area must be at least 40 sqm'),
  bedrooms: z.number().int().min(1).max(12),
  bathrooms: z.number().int().min(1).max(14),
  downPaymentPercent: z.number().min(0).max(100),
  installmentYears: z.number().int().min(0).max(15),
  deliveryYear: z.number().int().min(2025).max(2035),
  projectId: z.string().min(1),
  featured: z.boolean(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;

export const updateLeadStatusSchema = z.object({
  status: leadStatusEnum,
  assignedAdvisor: z.string().trim().min(2).optional(),
  notes: z.string().max(1000).optional(),
});

export type UpdateLeadStatusInput = z.infer<typeof updateLeadStatusSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid corporate email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const createProjectSchema = z.object({
  nameEn: z.string().trim().min(3, 'English project name is required'),
  nameAr: z.string().trim().min(3, 'Arabic project name is required'),
  taglineEn: z.string().trim().min(8, 'English tagline is required'),
  taglineAr: z.string().trim().min(8, 'Arabic tagline is required'),
  district: districtEnum,
  developerId: z.string().min(1),
  startingPriceEgp: z.number().min(1000000),
  deliveryYear: z.number().int().min(2025).max(2035),
  downPaymentPercent: z.number().min(0).max(50),
  installmentYears: z.number().int().min(1).max(15),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const createArticleSchema = z.object({
  titleEn: z.string().trim().min(6, 'English title is required'),
  titleAr: z.string().trim().min(6, 'Arabic title is required'),
  excerptEn: z.string().trim().min(12, 'English excerpt is required'),
  excerptAr: z.string().trim().min(12, 'Arabic excerpt is required'),
  bodyEn: z.string().trim().min(20, 'English article body is required'),
  bodyAr: z.string().trim().min(20, 'Arabic article body is required'),
  categoryEn: z.string().trim().min(2),
  categoryAr: z.string().trim().min(2),
  author: z.string().trim().min(2),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;

export const upsertDeveloperSchema = z.object({
  nameEn: z.string().trim().min(2, 'English developer name is required').max(120),
  nameAr: z.string().trim().min(2, 'Arabic developer name is required').max(120),
  headquartersEn: z.string().trim().min(2, 'English headquarters is required').max(140),
  headquartersAr: z.string().trim().min(2, 'Arabic headquarters is required').max(140),
  summaryEn: z
    .string()
    .trim()
    .min(10, 'English executive summary must be at least 10 characters')
    .max(1200),
  summaryAr: z
    .string()
    .trim()
    .min(10, 'Arabic executive summary must be at least 10 characters')
    .max(1200),
  foundedYear: z
    .number()
    .int()
    .min(1950, 'Founded year must be 1950 or later')
    .max(2026, 'Founded year cannot exceed 2026'),
  deliveredUnits: z.number().int().min(0, 'Delivered units cannot be negative'),
  activeProjectsCount: z.number().int().min(0, 'Active projects cannot be negative'),
  landBankMillionSqm: z.number().min(0.1, 'Land bank must be at least 0.1M sqm'),
  flagshipDistricts: z.array(districtEnum).min(1, 'Select at least one flagship district'),
  coverImage: z.string().trim().min(1, 'Cover image URL or asset path is required'),
});

export type UpsertDeveloperInput = z.infer<typeof upsertDeveloperSchema>;

