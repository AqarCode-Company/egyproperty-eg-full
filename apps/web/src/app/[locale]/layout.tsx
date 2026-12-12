import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import {
  Cormorant_Garamond,
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { CookieConsentModal } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';
import { Providers } from '../../components/Providers';
import '../globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-arabic',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return {
    title: {
      default: isAr
        ? 'إيجي بروبرتي | العقارات الفاخرة والمشروعات في مصر'
        : 'Egy Property | Luxury Real Estate & Developments in Egypt',
      template: isAr ? '%s | إيجي بروبرتي' : '%s | Egy Property',
    },
    description: isAr
      ? 'اكتشف أرقى الفيلات والبنتهاوس والمشروعات السكنية في القاهرة الجديدة والعاصمة الإدارية والشيخ زايد والساحل الشمالي.'
      : 'Curated villas, penthouses, and flagship master developments across New Cairo, New Capital, Sheikh Zayed, and the North Coast.',
    alternates: {
      languages: {
        en: '/en',
        ar: '/ar',
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { url: '/icons/icon.svg', type: 'image/svg+xml' },
        { url: '/icons/icon-120.png', sizes: '120x120', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = locale === 'ar' ? 'ar' : 'en';

  return (
    <html
      lang={resolvedLocale}
      dir={resolvedLocale === 'ar' ? 'rtl' : 'ltr'}
      className={`${plusJakarta.variable} ${cormorant.variable} ${ibmArabic.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-stone-100 antialiased">
        <Providers>
          {children}
          <CookieConsentModal locale={resolvedLocale} privacyHref={`/${resolvedLocale}/about`} />
        </Providers>
      </body>
    </html>
  );
}
