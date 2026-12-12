import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';

export default async function AdminPropertiesPage() {
  const { items } = await egyPropertyClient.properties.list({ pageSize: 50 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Property Inventory</h1>
      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 dark:bg-zinc-950 text-xs text-stone-500">
            <tr>
              <th className="px-5 py-3 text-start font-medium">Ref</th>
              <th className="px-5 py-3 text-start font-medium">Title</th>
              <th className="px-5 py-3 text-start font-medium">District</th>
              <th className="px-5 py-3 text-end font-medium">Area</th>
              <th className="px-5 py-3 text-end font-medium">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-zinc-800 tabular-nums">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-mono text-xs">{p.referenceCode}</td>
                <td className="px-5 py-3 font-medium">{p.title.en}</td>
                <td className="px-5 py-3 text-stone-500">{p.districtLabel.en}</td>
                <td className="px-5 py-3 text-end font-mono">{p.areaSqm} sqm</td>
                <td className="px-5 py-3 text-end font-mono">{formatCurrency(p.priceEgp, 'EGP', 'en')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
