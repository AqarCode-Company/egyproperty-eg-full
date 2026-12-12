import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';
import { CsvExportButton } from '../../components/CsvExportButton';

export default async function AdminCustomersPage() {
  const leads = await egyPropertyClient.leads.list();

  const buyerMap = new Map<
    string,
    {
      name: string;
      email: string;
      phone: string;
      latestStatus: string;
      inquiriesCount: number;
      estimatedValueEgp: number;
    }
  >();

  for (const lead of leads) {
    const key = lead.email.toLowerCase();
    const existing = buyerMap.get(key);
    const estValue = lead.status === 'closed_won' ? 28_500_000 : 18_500_000;
    if (existing) {
      existing.inquiriesCount += 1;
      existing.latestStatus = lead.status;
    } else {
      buyerMap.set(key, {
        name: lead.fullName,
        email: lead.email,
        phone: lead.phone,
        latestStatus: lead.status,
        inquiriesCount: 1,
        estimatedValueEgp: estValue,
      });
    }
  }

  const customers = Array.from(buyerMap.values());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Buyers & Private Clients</h1>
          <p className="mt-1 text-sm text-stone-500">
            Active buyers and portfolio clients aggregated from qualified CRM inquiries
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-stone-500 tabular-nums">
            {customers.length} Active Accounts
          </span>
          <CsvExportButton
            filename="egy-property-buyer-profiles.csv"
            headers={['Client Name', 'Email', 'Phone', 'Latest Stage', 'Inquiries', 'Est. Portfolio EGP']}
            rows={customers.map((c) => [
              c.name,
              c.email,
              c.phone,
              c.latestStatus,
              c.inquiriesCount,
              c.estimatedValueEgp,
            ])}
            label="Export Buyer Profiles CSV"
          />
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 dark:bg-zinc-950 text-xs text-stone-500">
            <tr>
              <th className="px-5 py-3 text-start font-medium">Client</th>
              <th className="px-5 py-3 text-start font-medium">Phone</th>
              <th className="px-5 py-3 text-start font-medium">Stage</th>
              <th className="px-5 py-3 text-end font-medium">Inquiries</th>
              <th className="px-5 py-3 text-end font-medium">Est. Portfolio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-zinc-800 tabular-nums">
            {customers.map((c) => (
              <tr key={c.email}>
                <td className="px-5 py-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-stone-500">{c.email}</p>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-stone-500">{c.phone}</td>
                <td className="px-5 py-3 font-mono text-xs">{c.latestStatus}</td>
                <td className="px-5 py-3 text-end font-mono">{c.inquiriesCount}</td>
                <td className="px-5 py-3 text-end font-mono">
                  {formatCurrency(c.estimatedValueEgp, 'EGP', 'en')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
