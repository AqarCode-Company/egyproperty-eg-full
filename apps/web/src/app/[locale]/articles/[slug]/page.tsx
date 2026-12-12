import { notFound } from 'next/navigation';
import { egyPropertyClient } from '@egy-property/api-client';
import type { Locale } from '@egy-property/types';

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const article = await egyPropertyClient.articles.getBySlug(slug);
  if (!article) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 space-y-6">
      <p className="text-xs text-stone-500">
        {article.category[locale]} · {article.author} · {article.publishedAt}
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">{article.title[locale]}</h1>
      <img src={article.coverImage} alt={article.title[locale]} className="aspect-[16/9] w-full rounded-xl object-cover" />
      <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300">{article.body[locale]}</p>
    </main>
  );
}
