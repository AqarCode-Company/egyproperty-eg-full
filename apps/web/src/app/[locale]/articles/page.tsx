import Link from 'next/link';
import { egyPropertyClient } from '@egy-property/api-client';
import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const articles = await egyPropertyClient.articles.list();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <MotionStagger trigger="mount" stagger={0.065}>
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'أبحاث السوق والمقالات' : 'Market Insights & Advisory Articles'}
          </h1>
        </MotionStaggerItem>
      </MotionStagger>
      <MotionStagger trigger="mount" stagger={0.06} delayChildren={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((art) => (
          <MotionStaggerItem key={art.id} variant="card">
            <Link
              href={`/${locale}/articles/${art.slug}`}
              className="block h-full overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
            >
              <img src={art.coverImage} alt={art.title[locale]} className="aspect-[16/9] w-full object-cover" />
              <div className="p-6 space-y-2">
                <p className="text-xs text-stone-500">
                  {art.category[locale]} · {art.publishedAt} · {art.readMinutes} min read
                </p>
                <h2 className="text-xl font-semibold">{art.title[locale]}</h2>
                <p className="text-sm text-stone-600 dark:text-stone-400">{art.excerpt[locale]}</p>
              </div>
            </Link>
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </main>
  );
}
