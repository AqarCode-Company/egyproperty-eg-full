import type {
  AnalyticsSummary,
  ApiProblemDetails,
  Article,
  AuthSession,
  AuthTokens,
  Developer,
  Lead,
  LeadStatus,
  LocationGuide,
  PaginatedResult,
  Project,
  Property,
  PropertyFilterParams,
  UserAccount,
} from '@egy-property/types';
import {
  createArticleSchema,
  createProjectSchema,
  createPropertySchema,
  leadInquirySchema,
  loginSchema,
  updateLeadStatusSchema,
  upsertDeveloperSchema,
  type CreateArticleInput,
  type CreateProjectInput,
  type CreatePropertyInput,
  type LeadInquiryInput,
  type LoginInput,
  type UpdateLeadStatusInput,
  type UpsertDeveloperInput,
} from '@egy-property/schemas';
import { SITE_CONFIG } from '@egy-property/config';
import {
  EGY_ARTICLES,
  EGY_DEVELOPERS,
  EGY_LEADS,
  EGY_LOCATIONS,
  EGY_PROJECTS,
  EGY_PROPERTIES,
  EGY_USERS,
  IMG_CHALET_NORTH_COAST,
  IMG_HERO_CAIRO,
  IMG_PENTHOUSE_ZAYED,
  IMG_TOWER_NEW_CAPITAL,
  IMG_VILLA_NEW_CAIRO,
} from './seed';

export class ApiClientError extends Error {
  readonly status: number;
  readonly problem?: ApiProblemDetails;

  constructor(message: string, status: number, problem?: ApiProblemDetails) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.problem = problem;
  }
}

export interface TokenStorage {
  getTokens(): AuthTokens | null;
  setTokens(tokens: AuthTokens | null): void;
}

export interface ApiClientOptions {
  baseUrl?: string;
  tokenStorage?: TokenStorage;
  mode?: 'remote' | 'hybrid';
}

const DISTRICT_IMAGE_MAP: Record<string, string> = {
  'new-cairo': IMG_VILLA_NEW_CAIRO,
  'new-capital': IMG_TOWER_NEW_CAPITAL,
  'sheikh-zayed': IMG_PENTHOUSE_ZAYED,
  'north-coast': IMG_CHALET_NORTH_COAST,
  'el-gouna': IMG_CHALET_NORTH_COAST,
  zamalek: IMG_HERO_CAIRO,
};

export function createEgyPropertyApiClient(options: ApiClientOptions = {}) {
  const baseUrl = options.baseUrl ?? SITE_CONFIG.apiBaseUrl;
  const mode = options.mode ?? 'hybrid';
  const tokenStorage = options.tokenStorage;

  // In-memory state mirrors backend persistence for seamless preview & optimistic fallback
  let propertiesStore: Property[] = [...EGY_PROPERTIES];
  let projectsStore: Project[] = [...EGY_PROJECTS];
  let developersStore: Developer[] = [...EGY_DEVELOPERS];
  let leadsStore: Lead[] = [...EGY_LEADS];
  let usersStore: UserAccount[] = [...EGY_USERS];
  let locationsStore: LocationGuide[] = [...EGY_LOCATIONS];
  let articlesStore: Article[] = [...EGY_ARTICLES];

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const tokens = tokenStorage?.getTokens();
    const headers = new Headers(init?.headers);
    headers.set('Content-Type', 'application/json');
    if (tokens?.accessToken) {
      headers.set('Authorization', `Bearer ${tokens.accessToken}`);
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
    });

    if (!response.ok) {
      let problem: ApiProblemDetails | undefined;
      try {
        problem = (await response.json()) as ApiProblemDetails;
      } catch {
        problem = undefined;
      }
      throw new ApiClientError(
        problem?.detail || problem?.title || `Request failed (${response.status})`,
        response.status,
        problem
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  return {
    properties: {
      async list(filters: PropertyFilterParams = {}): Promise<PaginatedResult<Property>> {
        if (mode === 'remote') {
          const params = new URLSearchParams();
          Object.entries(filters).forEach(([k, v]) => {
            if (v !== undefined && v !== 'all' && v !== '') {
              params.set(k, String(v));
            }
          });
          return request<PaginatedResult<Property>>(`/properties?${params.toString()}`);
        }

        const q = (filters.search || '').trim().toLowerCase();
        let filtered = propertiesStore.filter((item) => {
          if (filters.district && filters.district !== 'all' && item.district !== filters.district) {
            return false;
          }
          if (filters.type && filters.type !== 'all' && item.type !== filters.type) {
            return false;
          }
          if (filters.purpose && filters.purpose !== 'all' && item.purpose !== filters.purpose) {
            return false;
          }
          if (filters.minPriceEgp && item.priceEgp < filters.minPriceEgp) {
            return false;
          }
          if (filters.maxPriceEgp && item.priceEgp > filters.maxPriceEgp) {
            return false;
          }
          if (filters.minBedrooms && item.bedrooms < filters.minBedrooms) {
            return false;
          }
          if (filters.featuredOnly && !item.featured) {
            return false;
          }
          if (q) {
            const haystack = [
              item.title.en,
              item.title.ar,
              item.districtLabel.en,
              item.districtLabel.ar,
              item.projectName.en,
              item.developerName.en,
              item.referenceCode,
            ]
              .join(' ')
              .toLowerCase();
            return haystack.includes(q);
          }
          return true;
        });

        switch (filters.sortBy) {
          case 'price_asc':
            filtered = [...filtered].sort((a, b) => a.priceEgp - b.priceEgp);
            break;
          case 'price_desc':
            filtered = [...filtered].sort((a, b) => b.priceEgp - a.priceEgp);
            break;
          case 'area_desc':
            filtered = [...filtered].sort((a, b) => b.areaSqm - a.areaSqm);
            break;
          default:
            filtered = [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
        }

        const page = filters.page ?? 1;
        const pageSize = filters.pageSize ?? 24;
        const start = (page - 1) * pageSize;

        return {
          items: filtered.slice(start, start + pageSize),
          totalCount: filtered.length,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
        };
      },

      async getBySlug(slug: string): Promise<Property | null> {
        if (mode === 'remote') {
          return request<Property>(`/properties/${slug}`);
        }
        return propertiesStore.find((p) => p.slug === slug || p.id === slug) ?? null;
      },

      async create(rawInput: CreatePropertyInput): Promise<Property> {
        const parsed = createPropertySchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Property>('/properties', {
            method: 'POST',
            body: JSON.stringify(parsed),
          });
        }

        const project = projectsStore.find((p) => p.id === parsed.projectId) ?? projectsStore[0];
        const districtMeta =
          SITE_CONFIG.districts.find((d) => d.slug === parsed.district) ?? SITE_CONFIG.districts[0];
        const slugBase = parsed.titleEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const hero = DISTRICT_IMAGE_MAP[parsed.district] ?? IMG_HERO_CAIRO;

        const created: Property = {
          id: `prop-${Date.now()}`,
          slug: `${slugBase}-${Math.floor(100 + Math.random() * 899)}`,
          referenceCode: `EGY-${parsed.district.slice(0, 2).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
          title: { en: parsed.titleEn, ar: parsed.titleAr },
          summary: { en: parsed.summaryEn, ar: parsed.summaryAr },
          description: { en: parsed.summaryEn, ar: parsed.summaryAr },
          district: parsed.district,
          districtLabel: districtMeta.label,
          address: districtMeta.label,
          type: parsed.type,
          status: parsed.status,
          purpose: parsed.purpose,
          priceEgp: parsed.priceEgp,
          areaSqm: parsed.areaSqm,
          bedrooms: parsed.bedrooms,
          bathrooms: parsed.bathrooms,
          finishing: { en: 'Architectural Turnkey', ar: 'تشطيب معماري متكامل' },
          featured: parsed.featured,
          projectId: project.id,
          projectName: project.name,
          developerId: project.developerId,
          developerName: project.developerName,
          paymentPlan: {
            downPaymentPercent: parsed.downPaymentPercent,
            installmentYears: parsed.installmentYears,
            deliveryYear: parsed.deliveryYear,
          },
          amenities: [
            { en: '24/7 Gated Security', ar: 'أمن وحراسة ٢٤ ساعة' },
            { en: 'Landscaped Walkways', ar: 'ممرات خضراء للمشي' },
          ],
          heroImage: hero,
          gallery: [hero, IMG_HERO_CAIRO],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        propertiesStore = [created, ...propertiesStore];
        return created;
      },

      async updateStatus(id: string, status: Property['status']): Promise<Property> {
        if (mode === 'remote') {
          return request<Property>(`/properties/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
          });
        }
        propertiesStore = propertiesStore.map((p) =>
          p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
        );
        const updated = propertiesStore.find((p) => p.id === id);
        if (!updated) throw new ApiClientError('Property not found', 404);
        return updated;
      },

      async update(id: string, rawInput: CreatePropertyInput): Promise<Property> {
        const parsed = createPropertySchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Property>(`/properties/${id}`, {
            method: 'PUT',
            body: JSON.stringify(parsed),
          });
        }
        const project = projectsStore.find((p) => p.id === parsed.projectId) ?? projectsStore[0];
        const districtMeta =
          SITE_CONFIG.districts.find((d) => d.slug === parsed.district) ?? SITE_CONFIG.districts[0];
        propertiesStore = propertiesStore.map((p) =>
          p.id === id
            ? {
                ...p,
                title: { en: parsed.titleEn, ar: parsed.titleAr },
                summary: { en: parsed.summaryEn, ar: parsed.summaryAr },
                district: parsed.district,
                districtLabel: districtMeta.label,
                type: parsed.type,
                status: parsed.status,
                purpose: parsed.purpose,
                priceEgp: parsed.priceEgp,
                areaSqm: parsed.areaSqm,
                bedrooms: parsed.bedrooms,
                bathrooms: parsed.bathrooms,
                featured: parsed.featured,
                projectId: project.id,
                projectName: project.name,
                paymentPlan: {
                  downPaymentPercent: parsed.downPaymentPercent,
                  installmentYears: parsed.installmentYears,
                  deliveryYear: parsed.deliveryYear,
                },
                updatedAt: new Date().toISOString(),
              }
            : p
        );
        const found = propertiesStore.find((p) => p.id === id);
        if (!found) throw new ApiClientError('Property not found', 404);
        return found;
      },

      async toggleFeatured(id: string): Promise<Property> {
        propertiesStore = propertiesStore.map((p) =>
          p.id === id ? { ...p, featured: !p.featured, updatedAt: new Date().toISOString() } : p
        );
        const found = propertiesStore.find((p) => p.id === id);
        if (!found) throw new ApiClientError('Property not found', 404);
        return found;
      },

      async remove(id: string): Promise<void> {
        if (mode === 'remote') {
          return request<void>(`/properties/${id}`, { method: 'DELETE' });
        }
        propertiesStore = propertiesStore.filter((p) => p.id !== id);
      },
    },

    projects: {
      async list(): Promise<Project[]> {
        if (mode === 'remote') {
          return request<Project[]>('/projects');
        }
        return projectsStore;
      },
      async getBySlug(slug: string): Promise<Project | null> {
        if (mode === 'remote') {
          return request<Project>(`/projects/${slug}`);
        }
        return projectsStore.find((p) => p.slug === slug || p.id === slug) ?? null;
      },
      async create(rawInput: CreateProjectInput): Promise<Project> {
        const parsed = createProjectSchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Project>('/projects', {
            method: 'POST',
            body: JSON.stringify(parsed),
          });
        }
        const dev = developersStore.find((d) => d.id === parsed.developerId) ?? developersStore[0];
        const districtMeta =
          SITE_CONFIG.districts.find((d) => d.slug === parsed.district) ?? SITE_CONFIG.districts[0];
        const hero = DISTRICT_IMAGE_MAP[parsed.district] ?? IMG_HERO_CAIRO;
        const created: Project = {
          id: `proj-${Date.now()}`,
          slug: `${parsed.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(100 + Math.random() * 899)}`,
          name: { en: parsed.nameEn, ar: parsed.nameAr },
          tagline: { en: parsed.taglineEn, ar: parsed.taglineAr },
          description: { en: parsed.taglineEn, ar: parsed.taglineAr },
          district: parsed.district,
          districtLabel: districtMeta.label,
          developerId: dev.id,
          developerName: dev.name,
          startingPriceEgp: parsed.startingPriceEgp,
          minAreaSqm: 160,
          maxAreaSqm: 460,
          unitCount: 180,
          deliveryYear: parsed.deliveryYear,
          downPaymentPercent: parsed.downPaymentPercent,
          installmentYears: parsed.installmentYears,
          constructionProgress: 15,
          unitTypes: ['villa', 'townhouse'],
          highlights: [
            { en: 'Master-planned landscaped parkways', ar: 'ممرات خضراء متكاملة' },
            { en: '24/7 gated security & clubhouse', ar: 'أمن ٢٤ ساعة ونادي اجتماعي' },
          ],
          heroImage: hero,
          gallery: [hero, IMG_HERO_CAIRO],
          featured: true,
        };
        projectsStore = [created, ...projectsStore];
        return created;
      },
      async updateProgress(id: string, constructionProgress: number): Promise<Project> {
        projectsStore = projectsStore.map((p) =>
          p.id === id ? { ...p, constructionProgress } : p
        );
        const found = projectsStore.find((p) => p.id === id);
        if (!found) throw new ApiClientError('Project not found', 404);
        return found;
      },
    },

    developers: {
      async list(): Promise<Developer[]> {
        if (mode === 'remote') {
          return request<Developer[]>('/developers');
        }
        return developersStore;
      },
      async getBySlug(slug: string): Promise<Developer | null> {
        if (mode === 'remote') {
          return request<Developer>(`/developers/${slug}`);
        }
        return developersStore.find((d) => d.slug === slug || d.id === slug) ?? null;
      },
      async create(rawInput: UpsertDeveloperInput): Promise<Developer> {
        const parsed = upsertDeveloperSchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Developer>('/developers', {
            method: 'POST',
            body: JSON.stringify(parsed),
          });
        }
        const slugBase = parsed.nameEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const created: Developer = {
          id: `dev-${Date.now()}`,
          slug: `${slugBase || 'developer'}-${Math.floor(10 + Math.random() * 89)}`,
          name: { en: parsed.nameEn, ar: parsed.nameAr },
          foundedYear: parsed.foundedYear,
          headquarters: { en: parsed.headquartersEn, ar: parsed.headquartersAr },
          summary: { en: parsed.summaryEn, ar: parsed.summaryAr },
          deliveredUnits: parsed.deliveredUnits,
          activeProjectsCount: parsed.activeProjectsCount,
          landBankMillionSqm: Number(parsed.landBankMillionSqm.toFixed(1)),
          flagshipDistricts: parsed.flagshipDistricts,
          coverImage:
            parsed.coverImage || DISTRICT_IMAGE_MAP[parsed.flagshipDistricts[0]] || IMG_HERO_CAIRO,
        };
        developersStore = [created, ...developersStore];
        return created;
      },
      async update(id: string, rawInput: UpsertDeveloperInput): Promise<Developer> {
        const parsed = upsertDeveloperSchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Developer>(`/developers/${id}`, {
            method: 'PUT',
            body: JSON.stringify(parsed),
          });
        }
        let found: Developer | undefined;
        developersStore = developersStore.map((d) => {
          if (d.id !== id) return d;
          found = {
            ...d,
            name: { en: parsed.nameEn, ar: parsed.nameAr },
            foundedYear: parsed.foundedYear,
            headquarters: { en: parsed.headquartersEn, ar: parsed.headquartersAr },
            summary: { en: parsed.summaryEn, ar: parsed.summaryAr },
            deliveredUnits: parsed.deliveredUnits,
            activeProjectsCount: parsed.activeProjectsCount,
            landBankMillionSqm: Number(parsed.landBankMillionSqm.toFixed(1)),
            flagshipDistricts: parsed.flagshipDistricts,
            coverImage: parsed.coverImage || d.coverImage,
          };
          return found;
        });
        if (!found) {
          throw new ApiClientError('Developer not found', 404);
        }
        const updatedDeveloper = found;
        projectsStore = projectsStore.map((p) =>
          p.developerId === id ? { ...p, developerName: updatedDeveloper.name } : p
        );
        propertiesStore = propertiesStore.map((p) =>
          p.developerId === id ? { ...p, developerName: updatedDeveloper.name } : p
        );
        return updatedDeveloper;
      },
      async remove(id: string): Promise<void> {
        if (mode === 'remote') {
          return request<void>(`/developers/${id}`, { method: 'DELETE' });
        }
        developersStore = developersStore.filter((d) => d.id !== id);
      },
    },

    leads: {
      async list(): Promise<Lead[]> {
        if (mode === 'remote') {
          return request<Lead[]>('/leads');
        }
        return leadsStore;
      },

      async submit(rawInput: LeadInquiryInput): Promise<Lead> {
        const parsed = leadInquirySchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Lead>('/leads', {
            method: 'POST',
            body: JSON.stringify(parsed),
          });
        }
        const created: Lead = {
          id: `lead-${Date.now()}`,
          fullName: parsed.fullName,
          email: parsed.email,
          phone: parsed.phone,
          preferredLocale: parsed.preferredLocale,
          propertyId: parsed.propertyId,
          propertyTitle: parsed.propertyTitle,
          projectId: parsed.projectId,
          budgetEgp: parsed.budgetEgp,
          message: parsed.message,
          source: parsed.source,
          status: 'new',
          assignedAdvisor: 'Nourhan Tarek',
          createdAt: new Date().toISOString(),
        };
        leadsStore = [created, ...leadsStore];
        return created;
      },

      async update(id: string, rawInput: UpdateLeadStatusInput): Promise<Lead> {
        const parsed = updateLeadStatusSchema.parse(rawInput);
        if (mode === 'remote') {
          return request<Lead>(`/leads/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(parsed),
          });
        }
        leadsStore = leadsStore.map((l) =>
          l.id === id
            ? {
                ...l,
                status: parsed.status as LeadStatus,
                assignedAdvisor: parsed.assignedAdvisor ?? l.assignedAdvisor,
                notes: parsed.notes ?? l.notes,
              }
            : l
        );
        const found = leadsStore.find((l) => l.id === id);
        if (!found) throw new ApiClientError('Lead not found', 404);
        return found;
      },
    },

    users: {
      async list(): Promise<UserAccount[]> {
        if (mode === 'remote') {
          return request<UserAccount[]>('/users');
        }
        return usersStore;
      },
      async toggleActive(id: string): Promise<UserAccount> {
        usersStore = usersStore.map((u) => (u.id === id ? { ...u, active: !u.active } : u));
        const found = usersStore.find((u) => u.id === id);
        if (!found) throw new ApiClientError('User not found', 404);
        return found;
      },
    },

    analytics: {
      async summary(): Promise<AnalyticsSummary> {
        if (mode === 'remote') {
          return request<AnalyticsSummary>('/analytics/summary');
        }
        const totalPortfolioValueEgp = propertiesStore.reduce((acc, p) => acc + p.priceEgp, 0);
        const scheduledViewingsCount = leadsStore.filter(
          (l) => l.status === 'viewing_scheduled'
        ).length;
        const districtBreakdown = SITE_CONFIG.districts
          .map((d) => {
            const matches = propertiesStore.filter((p) => p.district === d.slug);
            const avgPricePerSqmEgp =
              matches.length > 0
                ? Math.round(
                    matches.reduce((s, p) => s + p.priceEgp / p.areaSqm, 0) / matches.length
                  )
                : 0;
            return {
              district: d.slug,
              label: d.label,
              listingCount: matches.length,
              avgPricePerSqmEgp,
            };
          })
          .filter((d) => d.listingCount > 0);

        return {
          totalPortfolioValueEgp,
          activeListingsCount: propertiesStore.filter((p) => p.status !== 'sold').length,
          activeProjectsCount: projectsStore.length,
          openLeadsCount: leadsStore.filter((l) => l.status !== 'archived').length,
          scheduledViewingsCount,
          conversionRatePercent: 18.4,
          districtBreakdown,
        };
      },
    },

    auth: {
      async login(rawInput: LoginInput): Promise<AuthSession> {
        const parsed = loginSchema.parse(rawInput);
        if (mode === 'remote') {
          const session = await request<AuthSession>('/auth/login', {
            method: 'POST',
            body: JSON.stringify(parsed),
          });
          tokenStorage?.setTokens(session.tokens);
          return session;
        }
        const tokens: AuthTokens = {
          accessToken: 'eyJ-egyproperty-session-token',
          refreshToken: 'eyJ-egyproperty-refresh-token',
          expiresAt: new Date(Date.now() + 3600_000).toISOString(),
        };
        tokenStorage?.setTokens(tokens);
        return {
          user: usersStore[0],
          tokens,
        };
      },
      logout(): void {
        tokenStorage?.setTokens(null);
      },
    },

    locations: {
      async list(): Promise<LocationGuide[]> {
        if (mode === 'remote') {
          return request<LocationGuide[]>('/locations');
        }
        return locationsStore;
      },
      async updateBenchmark(slug: LocationGuide['slug'], avgPricePerSqmEgp: number): Promise<LocationGuide> {
        locationsStore = locationsStore.map((l) =>
          l.slug === slug ? { ...l, avgPricePerSqmEgp } : l
        );
        const found = locationsStore.find((l) => l.slug === slug);
        if (!found) throw new ApiClientError('Location not found', 404);
        return found;
      },
    },

    articles: {
      async list(): Promise<Article[]> {
        if (mode === 'remote') {
          return request<Article[]>('/articles');
        }
        return articlesStore;
      },
      async getBySlug(slug: string): Promise<Article | null> {
        if (mode === 'remote') {
          return request<Article>(`/articles/${slug}`);
        }
        return articlesStore.find((a) => a.slug === slug) ?? null;
      },
      async create(rawInput: CreateArticleInput): Promise<Article> {
        const parsed = createArticleSchema.parse(rawInput);
        const created: Article = {
          id: `art-${Date.now()}`,
          slug: `${parsed.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(10 + Math.random() * 89)}`,
          title: { en: parsed.titleEn, ar: parsed.titleAr },
          excerpt: { en: parsed.excerptEn, ar: parsed.excerptAr },
          body: { en: parsed.bodyEn, ar: parsed.bodyAr },
          category: { en: parsed.categoryEn, ar: parsed.categoryAr },
          author: parsed.author,
          publishedAt: new Date().toISOString().slice(0, 10),
          readMinutes: 4,
          coverImage: IMG_HERO_CAIRO,
        };
        articlesStore = [created, ...articlesStore];
        return created;
      },
      async remove(id: string): Promise<void> {
        articlesStore = articlesStore.filter((a) => a.id !== id);
      },
    },
  };
}

export const egyPropertyClient = createEgyPropertyApiClient({ mode: 'hybrid' });
export * from './seed';
