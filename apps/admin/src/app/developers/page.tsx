import Link from 'next/link';
import { egyPropertyClient } from '@egy-property/api-client';

export default async function AdminDevelopersPage() {
  const developers = await egyPropertyClient.developers.list();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Developers Directory</h1>
        <Link
          href="/developers/manage"
          className="inline-flex items-center justify-center rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
        >
          Manage Developers
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {developers.map((d) => (
          <div
            key={d.id}
            className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <h2 className="font-semibold truncate">{d.name.en}</h2>
              <p dir="rtl" lang="ar" className="text-xs text-amber-800 dark:text-amber-400 mt-0.5 truncate">
                {d.name.ar}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                {d.headquarters.en} · {d.deliveredUnits.toLocaleString()} delivered
              </p>
            </div>
            <Link
              href={`/developers/manage?edit=${d.id}`}
              className="rounded-lg border border-stone-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              Edit
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

