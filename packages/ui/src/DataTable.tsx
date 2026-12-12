import type { ReactNode } from 'react';
import { cn } from './cn';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'start' | 'end';
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: Array<DataTableColumn<T>>;
  getRowKey: (row: T) => string;
  emptyTitle?: string;
  emptyAction?: ReactNode;
  className?: string;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  emptyTitle = 'No records available',
  emptyAction,
  className,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div
        className={cn(
          'rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3',
          className
        )}
      >
        <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{emptyTitle}</p>
        {emptyAction}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto',
        className
      )}
    >
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-stone-50 dark:bg-zinc-950 text-xs text-stone-500 dark:text-stone-400">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-5 py-3 font-medium whitespace-nowrap',
                  col.align === 'end' ? 'text-end' : 'text-start'
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 dark:divide-zinc-800 tabular-nums">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              className="hover:bg-stone-50/70 dark:hover:bg-zinc-800/40 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-5 py-3.5 align-middle',
                    col.align === 'end' ? 'text-end' : 'text-start'
                  )}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
