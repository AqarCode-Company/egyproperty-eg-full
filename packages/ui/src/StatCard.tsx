'use client';

import type { ReactNode } from 'react';
import { MotionMagneticCard } from './MotionPrimitives';
import { cn } from './cn';

export interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, detail, icon, className }: StatCardProps) {
  return (
    <MotionMagneticCard className={cn('rounded-xl h-full', className)} lift={-2}>
      <div className="h-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 tabular-nums transition-colors duration-300 hover:border-amber-700/50 dark:hover:border-amber-500/40">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-stone-500 dark:text-stone-400">{label}</span>
          {icon && <span className="text-stone-400 dark:text-stone-500">{icon}</span>}
        </div>
        <p className="mt-2 font-mono text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          {value}
        </p>
        {detail && <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{detail}</p>}
      </div>
    </MotionMagneticCard>
  );
}
