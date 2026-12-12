import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';

export default async function AdminOverviewPage() {
  const [summary, leads] = await Promise.all([
    egyPropertyClient.analytics.summary(),
    egyPropertyClient.leads.list(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Executive Overview</h1>
        <p className="mt-1 text-sm text-stone-500">
          Portfolio inventory, active sales pipeline, and district pricing benchmarks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Portfolio Value</span>
          <p className="mt-2 font-mono text-xl font-semibold">
            {formatCurrency(summary.totalPortfolioValueEgp, 'EGP', 'en')}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Active Listings</span>
          <p className="mt-2 font-mono text-xl font-semibold">{summary.activeListingsCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Open CRM Leads</span>
          <p className="mt-2 font-mono text-xl font-semibold">{summary.openLeadsCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Conversion Rate</span>
          <p className="mt-2 font-mono text-xl font-semibold">{summary.conversionRatePercent}%</p>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 dark:border-zinc-800">
          <h2 className="text-sm font-semibold">Recent Client Inquiries</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-stone-50 dark:bg-zinc-950 text-xs text-stone-500">
            <tr>
              <th className="px-5 py-3 text-start font-medium">Client</th>
              <th className="px-5 py-3 text-start font-medium">Interest</th>
              <th className="px-5 py-3 text-start font-medium">Advisor</th>
              <th className="px-5 py-3 text-end font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="px-5 py-3 font-medium">{lead.fullName}</td>
                <td className="px-5 py-3 text-stone-600 dark:text-stone-400">{lead.propertyTitle || 'General Portfolio'}</td>
                <td className="px-5 py-3">{lead.assignedAdvisor}</td>
                <td className="px-5 py-3 text-end font-mono text-xs">{lead.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
