import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';

export default async function AdminAnalyticsPage() {
  const summary = await egyPropertyClient.analytics.summary();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Portfolio Analytics</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Portfolio Value</span>
          <p className="mt-1 font-mono text-xl font-semibold">{formatCurrency(summary.totalPortfolioValueEgp, 'EGP', 'en')}</p>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Scheduled Viewings</span>
          <p className="mt-1 font-mono text-xl font-semibold">{summary.scheduledViewingsCount}</p>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <span className="text-xs text-stone-500">Conversion Rate</span>
          <p className="mt-1 font-mono text-xl font-semibold">{summary.conversionRatePercent}%</p>
        </div>
      </div>
    </div>
  );
}
