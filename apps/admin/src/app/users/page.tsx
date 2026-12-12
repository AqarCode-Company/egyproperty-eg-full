import { egyPropertyClient } from '@egy-property/api-client';

export default async function AdminUsersPage() {
  const users = await egyPropertyClient.users.list();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Team & Access Control</h1>
      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 dark:bg-zinc-950 text-xs text-stone-500">
            <tr>
              <th className="px-5 py-3 text-start font-medium">Advisor</th>
              <th className="px-5 py-3 text-start font-medium">Email</th>
              <th className="px-5 py-3 text-start font-medium">Role</th>
              <th className="px-5 py-3 text-end font-medium">Assigned Leads</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-zinc-800 tabular-nums">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3 font-medium">{u.fullName}</td>
                <td className="px-5 py-3 text-stone-500">{u.email}</td>
                <td className="px-5 py-3 font-mono text-xs">{u.role}</td>
                <td className="px-5 py-3 text-end font-mono">{u.assignedLeadsCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
