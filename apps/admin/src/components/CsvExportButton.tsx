'use client';

import { Download } from 'lucide-react';
import { Button } from '@egy-property/ui';

export interface CsvExportButtonProps {
  filename: string;
  headers: string[];
  rows: Array<Array<string | number>>;
  label: string;
}

export function CsvExportButton({ filename, headers, rows, label }: CsvExportButtonProps) {
  const handleExport = () => {
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button size="sm" variant="outline" disabled={rows.length === 0} onClick={handleExport}>
      <Download className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
