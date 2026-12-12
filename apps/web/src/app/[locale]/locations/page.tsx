import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';
import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export default async function LocationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const locations = await egyPropertyClient.locations.list();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <MotionStagger trigger="mount" stagger={0.065}>
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'المناطق والوجهات العقارية' : 'Egypt Property Locations'}
          </h1>
        </MotionStaggerItem>
      </MotionStagger>
      <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {locations.map((loc) => (
          <MotionStaggerItem key={loc.slug} variant="card">
            <article className="h-full overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <img src={loc.heroImage} alt={loc.name[locale]} className="aspect-[16/9] w-full object-cover" />
              <div className="p-6 space-y-2">
                <p className="text-xs text-stone-500">{loc.region[locale]} · {loc.activeProjectsCount} {locale === 'ar' ? 'مشروعاً' : 'Projects'}</p>
                <h2 className="text-xl font-semibold">{loc.name[locale]}</h2>
                <p className="text-sm text-stone-600 dark:text-stone-400">{loc.summary[locale]}</p>
                <p className="pt-2 font-mono text-sm font-semibold tabular-nums">
                  {formatCurrency(loc.avgPricePerSqmEgp, 'EGP', locale)} / sqm
                </p>
              </div>
            </article>
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </main>
  );
}
