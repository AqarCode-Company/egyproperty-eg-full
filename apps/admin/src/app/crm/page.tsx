import { egyPropertyClient } from '@egy-property/api-client';
import { CsvExportButton } from '../../components/CsvExportButton';

export default async function AdminCrmPage() {
  const leads = await egyPropertyClient.leads.list();
  const qualifiedLeads = leads.filter((l) => l.status !== 'new' && l.status !== 'archived');
  const exportRows = (qualifiedLeads.length > 0 ? qualifiedLeads : leads.filter((l) => l.status !== 'archived')).map((l) => [
    l.id,
    l.fullName,
    l.email,
    l.phone,
    l.status,
    l.assignedAdvisor,
    l.propertyTitle ?? '',
    l.budgetEgp ?? '',
    l.source,
    l.createdAt,
    l.notes ?? l.message,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">CRM Lead Pipeline</h1>
        <CsvExportButton
          filename="egy-property-qualified-crm-leads.csv"
          headers={[
            'Lead ID',
            'Full Name',
            'Email',
            'Phone',
            'Stage',
            'Advisor',
            'Property Interest',
            'Budget EGP',
            'Source',
            'Created At',
            'Notes',
          ]}
          rows={exportRows}
          label="Export Qualified Leads CSV"
        />
      </div>
      <div className="space-y-3">
        {leads.map((lead) => (
          <div key={lead.id} className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">{lead.fullName}</h2>
              <p className="text-xs text-stone-500 mt-0.5">{lead.email} · {lead.phone}</p>
              <p className="text-sm text-stone-600 dark:text-stone-300 mt-2">{lead.message}</p>
            </div>
            <span className="font-mono text-xs shrink-0">{lead.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
