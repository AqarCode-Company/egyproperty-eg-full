import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';

export default async function AdminLocationsPage() {
  const locations = await egyPropertyClient.locations.list();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Districts & Locations</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {locations.map((loc) => (
          <div key={loc.slug} className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="font-semibold">{loc.name.en}</h2>
            <p className="text-xs text-stone-500 mt-1">{loc.region.en} · {formatCurrency(loc.avgPricePerSqmEgp, 'EGP', 'en')} / sqm</p>
          </div>
        ))}
      </div>
    </div>
  );
}
