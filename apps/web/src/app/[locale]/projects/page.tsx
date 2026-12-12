import type { Metadata } from 'next';
import Link from 'next/link';
import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';
import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export const metadata: Metadata = {
  title: 'Master Projects',
};

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const projects = await egyPropertyClient.projects.list();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <MotionStagger trigger="mount" stagger={0.065}>
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'المشروعات العقارية' : 'Master Developments'}
          </h1>
        </MotionStaggerItem>
      </MotionStagger>
      <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <MotionStaggerItem key={project.id} variant="card">
            <Link
              href={`/${locale}/projects/${project.slug}`}
              className="block h-full overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
            >
              <img src={project.heroImage} alt={project.name[locale]} className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <p className="text-xs text-stone-500">{project.developerName[locale]} · {project.districtLabel[locale]}</p>
                <h2 className="mt-1 text-xl font-semibold">{project.name[locale]}</h2>
                <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{project.tagline[locale]}</p>
                <p className="mt-4 font-mono text-sm font-semibold tabular-nums">
                  {formatCurrency(project.startingPriceEgp, 'EGP', locale)}
                </p>
              </div>
            </Link>
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </main>
  );
}
