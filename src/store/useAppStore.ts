import { create } from 'zustand';
import type { CurrencyCode, DistrictSlug, Locale, PropertyType } from '@egy-property/types';

export type WebRoute =
  | 'home'
  | 'properties'
  | 'property-detail'
  | 'projects'
  | 'project-detail'
  | 'developers'
  | 'locations'
  | 'articles'
  | 'article-detail'
  | 'advisory'
  | 'contact';

export type AdminTab =
  | 'overview'
  | 'properties'
  | 'projects'
  | 'developers'
  | 'crm'
  | 'customers'
  | 'content'
  | 'team'
  | 'settings';

interface AppState {
  locale: Locale;
  theme: 'light' | 'dark';
  currency: CurrencyCode;
  egpPerUsd: number;
  portal: 'web' | 'admin';
  webRoute: WebRoute;
  adminTab: AdminTab;
  selectedPropertySlug: string | null;
  selectedProjectSlug: string | null;
  filterDistrict: DistrictSlug | 'all';
  filterType: PropertyType | 'all';
  searchQuery: string;
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
  setCurrency: (currency: CurrencyCode) => void;
  setEgpPerUsd: (rate: number) => void;
  setPortal: (portal: 'web' | 'admin') => void;
  navigateWeb: (route: WebRoute, slug?: string) => void;
  setAdminTab: (tab: AdminTab) => void;
  setFilterDistrict: (district: DistrictSlug | 'all') => void;
  setFilterType: (type: PropertyType | 'all') => void;
  setSearchQuery: (q: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  locale: 'en',
  theme: 'light',
  currency: 'EGP',
  egpPerUsd: 49.5,
  portal: 'web',
  webRoute: 'home',
  adminTab: 'overview',
  selectedPropertySlug: null,
  selectedProjectSlug: null,
  filterDistrict: 'all',
  filterType: 'all',
  searchQuery: '',

  setLocale: (locale) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    }
    set({ locale });
  },

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return { theme: next };
    }),

  setCurrency: (currency) => set({ currency }),
  setEgpPerUsd: (egpPerUsd) => set({ egpPerUsd: Math.max(10, egpPerUsd) }),

  setPortal: (portal) => set({ portal }),

  navigateWeb: (webRoute, slug) => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    set((state) => ({
      portal: 'web',
      webRoute,
      selectedPropertySlug:
        webRoute === 'property-detail' ? (slug ?? state.selectedPropertySlug) : state.selectedPropertySlug,
      selectedProjectSlug:
        webRoute === 'project-detail' ? (slug ?? state.selectedProjectSlug) : state.selectedProjectSlug,
    }));
  },

  setAdminTab: (adminTab) => set({ adminTab }),
  setFilterDistrict: (filterDistrict) => set({ filterDistrict }),
  setFilterType: (filterType) => set({ filterType }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
