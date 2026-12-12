import { egyPropertyClient } from '@egy-property/api-client';

export default async function AdminMediaPage() {
  const [{ items: properties }, projects] = await Promise.all([
    egyPropertyClient.properties.list({ pageSize: 24 }),
    egyPropertyClient.projects.list(),
  ]);

  const mediaAssets = Array.from(
    new Set([
      ...properties.flatMap((p) => [p.heroImage, ...p.gallery]),
      ...projects.map((proj) => proj.heroImage),
    ])
  );

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Architectural Media Library</h1>
          <p className="mt-1 text-sm text-stone-500">
            Verified editorial photography synchronized across listings and master projects
          </p>
        </div>
        <span className="font-mono text-xs text-stone-500 tabular-nums">
          {mediaAssets.length} Assets
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {mediaAssets.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
          >
            <img
              src={url}
              alt={`Egy Property media asset ${index + 1}`}
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="px-4 py-3 flex items-center justify-between gap-3 text-xs text-stone-500">
              <span className="truncate font-mono">{url}</span>
              <span className="shrink-0 font-mono">16:10</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
