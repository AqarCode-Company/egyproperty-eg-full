import { egyPropertyClient } from '@egy-property/api-client';

export default async function AdminProjectsPage() {
  const projects = await egyPropertyClient.projects.list();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Master Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <p className="text-xs text-stone-500">{p.developerName.en} · {p.districtLabel.en}</p>
            <h2 className="mt-1 text-lg font-semibold">{p.name.en}</h2>
            <p className="mt-2 font-mono text-xs tabular-nums">
              Construction: {p.constructionProgress}% · Delivery {p.deliveryYear}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
