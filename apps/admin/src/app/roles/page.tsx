export default function AdminRolesPage() {
  const roles = [
    { name: 'super_admin', scope: 'Full inventory, CRM, RBAC, and system configuration' },
    { name: 'sales_director', scope: 'Pipeline oversight, advisor assignment, and analytics' },
    { name: 'senior_advisor', scope: 'Assigned leads, viewings, and unit reservations' },
    { name: 'content_editor', scope: 'Bilingual articles, location guides, and media assets' },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Access Roles</h1>
      <div className="divide-y divide-stone-100 dark:divide-zinc-800 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        {roles.map((r) => (
          <div key={r.name} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold">{r.name}</span>
            <span className="text-sm text-stone-600 dark:text-stone-400">{r.scope}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
