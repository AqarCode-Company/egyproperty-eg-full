import type { DistrictSlug, LocalizedText } from '@egy-property/types';

export const DESIGN_TOKENS = {
  colors: {
    light: {
      canvas: '#FAF9F6',
      surface: '#FFFFFF',
      mutedSurface: '#F2EFE9',
      border: '#E5E0D5',
      textPrimary: '#14171C',
      textSecondary: '#535A66',
      accent: '#9A6B2F',
      accentHover: '#805722',
    },
    dark: {
      canvas: '#090B0E',
      surface: '#11151B',
      mutedSurface: '#181D26',
      border: '#232A35',
      textPrimary: '#F4F2ED',
      textSecondary: '#9CA3AF',
      accent: '#C58F48',
      accentHover: '#D6A35E',
    },
  },
  typography: {
    sans: 'Plus Jakarta Sans',
    serif: 'Cormorant Garamond',
    arabic: 'IBM Plex Sans Arabic',
    mono: 'JetBrains Mono',
  },
  radii: {
    card: '0.75rem',
    control: '0.5rem',
    media: '0.625rem',
  },
} as const;

export const SITE_CONFIG = {
  brandName: {
    en: 'Egy Property',
    ar: 'إيجي بروبرتي',
  },
  defaultLocale: 'en' as const,
  supportedLocales: ['en', 'ar'] as const,
  usdPerEgp: 1 / 49.5,
  egpPerUsd: 49.5,
  apiBaseUrl:
    (typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_API_BASE_URL : undefined) ||
    'https://api.egyproperty.eg/v1',
  districts: [
    { slug: 'new-cairo', label: { en: 'New Cairo', ar: 'القاهرة الجديدة' } },
    { slug: 'new-capital', label: { en: 'New Capital', ar: 'العاصمة الإدارية' } },
    { slug: 'sheikh-zayed', label: { en: 'Sheikh Zayed', ar: 'الشيخ زايد' } },
    { slug: 'north-coast', label: { en: 'North Coast', ar: 'الساحل الشمالي' } },
    { slug: 'el-gouna', label: { en: 'El Gouna', ar: 'الجونة' } },
    { slug: 'zamalek', label: { en: 'Zamalek', ar: 'الزمالك' } },
  ] satisfies Array<{ slug: DistrictSlug; label: LocalizedText }>,
} as const;

export function formatCurrency(
  amountEgp: number,
  currency: 'EGP' | 'USD',
  locale: 'en' | 'ar',
  egpPerUsd: number = SITE_CONFIG.egpPerUsd
): string {
  const value = currency === 'USD' ? Math.round(amountEgp / egpPerUsd) : amountEgp;
  if (currency === 'USD') {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: 0,
  }).format(value);
  return locale === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}
