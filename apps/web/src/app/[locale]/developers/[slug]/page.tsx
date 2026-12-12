import { notFound } from 'next/navigation';
import { egyPropertyClient } from '@egy-property/api-client';
import type { Locale } from '@egy-property/types';

export default async function DeveloperDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const developer = await egyPropertyClient.developers.getBySlug(slug);
  if (!developer) notFound();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 space-y-6">
      <img src={developer.coverImage} alt={developer.name[locale]} className="aspect-[16/7] w-full rounded-xl object-cover" />
      <h1 className="text-3xl font-semibold">{developer.name[locale]}</h1>
      <p className="text-base text-stone-600 dark:text-stone-300">{developer.summary[locale]}</p>
    </main>
  );
}
