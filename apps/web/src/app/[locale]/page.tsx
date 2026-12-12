import Link from 'next/link';
import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';
import {
  MotionParallaxMedia,
  MotionReveal,
  MotionScrollProgress,
  MotionStagger,
  MotionStaggerItem,
} from '@egy-property/ui';
import type { Locale } from '@egy-property/types';
import { PropertyExplorer } from '../../components/PropertyExplorer';
import { LeadInquiryForm } from '../../components/LeadInquiryForm';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';

  const [{ items: properties }, projects, developers] = await Promise.all([
    egyPropertyClient.properties.list({ pageSize: 12 }),
    egyPropertyClient.projects.list(),
    egyPropertyClient.developers.list(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <MotionScrollProgress />
      <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0"
          >
            <img src="/icons/icon.svg" alt="" aria-hidden="true" className="h-6 w-6 rounded-md shrink-0" />
            <span>{isAr ? 'إيجي بروبرتي' : 'Egy Property'}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-300">
            <Link href={`/${locale}/properties`} className="hover:text-stone-900 dark:hover:text-white whitespace-nowrap shrink-0">
              {isAr ? 'العقارات' : 'Properties'}
            </Link>
            <Link href={`/${locale}/projects`} className="hover:text-stone-900 dark:hover:text-white whitespace-nowrap shrink-0">
              {isAr ? 'المشروعات' : 'Projects'}
            </Link>
            <Link href={`/${locale}/developers`} className="hover:text-stone-900 dark:hover:text-white whitespace-nowrap shrink-0">
              {isAr ? 'المطورون' : 'Developers'}
            </Link>
            <Link href={`/${locale}/about`} className="hover:text-stone-900 dark:hover:text-white whitespace-nowrap shrink-0">
              {isAr ? 'الاستشارات' : 'Advisory'}
            </Link>
          </nav>

          <Link
            href={`/${locale}/contact`}
            className="rounded-lg bg-stone-900 dark:bg-amber-600 px-4 py-2 text-xs font-medium text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0"
          >
            {isAr ? 'احجز معاينة' : 'Book Viewing'}
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pt-12 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <MotionStagger
              trigger="mount"
              stagger={0.075}
              delayChildren={0.03}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <MotionStaggerItem variant="hero">
                <p className="text-xs font-medium tracking-wide text-amber-800 dark:text-amber-400">
                  {isAr
                    ? 'القاهرة الجديدة · العاصمة الإدارية · الشيخ زايد · الساحل الشمالي'
                    : 'New Cairo · New Capital · Sheikh Zayed · North Coast'}
                </p>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-stone-900 dark:text-stone-50 text-balance">
                  {isAr
                    ? 'معمار مصري معاصر ومجتمعات سكنية مختارة بعناية.'
                    : 'Architectural residences across Egypt’s premier districts.'}
                </h1>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero">
                <p className="max-w-xl text-base leading-relaxed text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'استكشف وحدات مختارة من كبار المطورين العقاريين مع خطط سداد مرنة وتقارير سوقية دقيقة.'
                    : 'Curated villas, penthouses, and coastal homes from Egypt’s leading master developers, backed by transparent payment plans.'}
                </p>
              </MotionStaggerItem>
              <MotionStaggerItem variant="hero" className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={`/${locale}/properties`}
                  className="rounded-lg bg-stone-900 dark:bg-amber-600 px-6 py-3 text-sm font-medium text-white dark:text-zinc-950 whitespace-nowrap"
                >
                  {isAr ? 'تصفح الوحدات المتاحة' : 'Browse Portfolio'}
                </Link>
                <Link
                  href={`/${locale}/projects`}
                  className="rounded-lg border border-stone-300 dark:border-zinc-700 px-6 py-3 text-sm font-medium text-stone-800 dark:text-stone-200 whitespace-nowrap"
                >
                  {isAr ? 'استكشف المشروعات' : 'Explore Projects'}
                </Link>
              </MotionStaggerItem>
            </MotionStagger>

            <MotionReveal
              trigger="mount"
              delay={0.14}
              y={20}
              className="lg:col-span-6 relative min-h-[360px] overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800"
            >
              <MotionParallaxMedia className="h-full w-full">
                <img
                  src={properties[0]?.heroImage}
                  alt={properties[0]?.title[locale] || 'Egy Property Flagship Residence'}
                  className="h-full w-full object-cover"
                />
              </MotionParallaxMedia>
            </MotionReveal>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 border-t border-stone-200 dark:border-zinc-800">
          <MotionReveal className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                {isAr ? 'الوحدات المميزة' : 'Featured Residences'}
              </h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                {isAr ? 'عروض محدثة مباشرة من إدارات المبيعات' : 'Verified inventory updated directly with master developers'}
              </p>
            </div>
          </MotionReveal>
          <PropertyExplorer initialProperties={properties} locale={locale} />
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 border-t border-stone-200 dark:border-zinc-800">
          <MotionReveal>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mb-6">
              {isAr ? 'أبرز المشروعات' : 'Signature Master Projects'}
            </h2>
          </MotionReveal>
          <MotionStagger stagger={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project) => (
              <MotionStaggerItem key={project.id} variant="card">
                <Link
                  href={`/${locale}/projects/${project.slug}`}
                  className="group block h-full overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-amber-700/50 transition-colors"
                >
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {project.developerName[locale]} · {project.districtLabel[locale]}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400">
                    {project.name[locale]}
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{project.tagline[locale]}</p>
                  <p className="mt-4 font-mono text-sm font-medium tabular-nums text-stone-900 dark:text-stone-100">
                    {formatCurrency(project.startingPriceEgp, 'EGP', locale)}
                  </p>
                </Link>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 border-t border-stone-200 dark:border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <MotionReveal className="lg:col-span-6 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              {isAr ? 'استشارة عقارية خاصة' : 'Private Real Estate Advisory'}
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {isAr
                ? 'تواصل مع فريقنا المتخصص للحصول على مقارنات العائد الاستثماري وجداول السداد الرسمية من أكثر من ٤ مطورين رئيسيين.'
                : `Compare ROI projections, delivery timelines, and official payment schedules across ${developers.length} tier-one Egyptian developers.`}
            </p>
          </MotionReveal>
          <MotionReveal delay={0.08} className="lg:col-span-6 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            <LeadInquiryForm locale={locale} source="hero_callback" />
          </MotionReveal>
        </section>
      </main>
    </div>
  );
}
