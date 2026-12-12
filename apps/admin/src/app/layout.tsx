import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Egy Property Admin | Operations & CRM',
    template: '%s | Egy Property Admin',
  },
  robots: { index: false, follow: false },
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

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/properties', label: 'Properties' },
  { href: '/projects', label: 'Projects' },
  { href: '/developers/manage', label: 'Developers' },
  { href: '/crm', label: 'CRM Leads' },
  { href: '/users', label: 'Team & Roles' },
  { href: '/content', label: 'Localization' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-stone-100 antialiased">
        <div className="flex min-h-screen">
          <aside className="w-64 shrink-0 border-e border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between">
            <div>
              <div className="px-3 pb-6 border-b border-stone-200 dark:border-zinc-800 flex items-center gap-2.5">
                <img src="/icons/icon.svg" alt="" aria-hidden="true" className="h-7 w-7 rounded-md shrink-0" />
                <div>
                  <span className="text-base font-bold tracking-tight block leading-none">Egy Property</span>
                  <p className="text-xs text-stone-500 mt-1">Operations Console</p>
                </div>
              </div>
              <nav className="mt-5 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="px-3 pt-4 border-t border-stone-200 dark:border-zinc-800 text-xs text-stone-500">
              Connected to ASP.NET Core API
            </div>
          </aside>
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
