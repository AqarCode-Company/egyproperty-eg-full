import { egyPropertyClient } from '@egy-property/api-client';

export default async function AdminArticlesPage() {
  const articles = await egyPropertyClient.articles.list();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Editorial & Market Research</h1>
      <div className="space-y-3">
        {articles.map((a) => (
          <div key={a.id} className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <p className="text-xs text-stone-500">{a.category.en} · {a.publishedAt}</p>
            <h2 className="mt-1 font-semibold">{a.title.en}</h2>
          </div>
        ))}
      </div>
    </div>
  );
}
