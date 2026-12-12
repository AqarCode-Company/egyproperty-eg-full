import Link from 'next/link';
import { egyPropertyClient } from '@egy-property/api-client';
import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export default async function DevelopersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const developers = await egyPropertyClient.developers.list();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <MotionStagger trigger="mount" stagger={0.065}>
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'المطورون العقاريون' : 'Master Developers'}
          </h1>
        </MotionStaggerItem>
      </MotionStagger>
      <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {developers.map((dev) => (
          <MotionStaggerItem key={dev.id} variant="card">
            <Link
              href={`/${locale}/developers/${dev.slug}`}
              className="block h-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 hover:border-amber-700/50 transition-colors"
            >
              <p className="text-xs text-stone-500">
                {dev.headquarters[locale]} · {dev.foundedYear}
              </p>
              <h2 className="mt-1 text-xl font-semibold">{dev.name[locale]}</h2>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{dev.summary[locale]}</p>
            </Link>
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </main>
  );
}
