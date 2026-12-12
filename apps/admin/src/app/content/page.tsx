import { SITE_CONFIG } from '@egy-property/config';

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Localization & District Taxonomy</h1>
      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-stone-100 dark:divide-zinc-800">
        {SITE_CONFIG.districts.map((d) => (
          <div key={d.slug} className="px-5 py-4 flex items-center justify-between text-sm">
            <span className="font-medium">{d.label.en}</span>
            <span className="text-stone-600 dark:text-stone-300">{d.label.ar}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
