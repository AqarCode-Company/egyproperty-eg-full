'use client';

import { useState } from 'react';
import { ArrowUpRight, Building2 } from 'lucide-react';
import type { CurrencyCode, Locale, Project } from '@egy-property/types';
import { formatCurrency } from '@egy-property/config';
import { MotionMagneticCard } from './MotionPrimitives';
import { cn } from './cn';

export interface ProjectCardProps {
  project: Project;
  locale: Locale;
  currency: CurrencyCode;
  egpPerUsd?: number;
  onSelect?: (project: Project) => void;
}

export function ProjectCard({ project, locale, currency, egpPerUsd, onSelect }: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isRtl = locale === 'ar';

  return (
    <MotionMagneticCard className="rounded-xl h-full" lift={-4}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-300 hover:border-amber-700/60 dark:hover:border-amber-500/50">
        <button
          type="button"
          onClick={() => onSelect?.(project)}
          className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800 text-start cursor-pointer"
        >
          {!imgFailed ? (
            <img
              src={project.heroImage}
              alt={project.name[locale]}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-stone-200 dark:bg-zinc-800 text-stone-500">
              <Building2 className="h-8 w-8" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs text-stone-200/90">
              {project.developerName[locale]} · {project.districtLabel[locale]}
            </p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight text-white">
              {project.name[locale]}
            </h3>
          </div>
        </button>

        <div className="flex flex-1 flex-col justify-between p-5">
          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
            {project.tagline[locale]}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-stone-100 dark:border-zinc-800 pt-4 text-xs">
            <div>
              <span className="block text-stone-500 dark:text-stone-400">
                {isRtl ? 'الأسعار تبدأ من' : 'Starting Price'}
              </span>
              <span className="mt-1 block font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {formatCurrency(project.startingPriceEgp, currency, locale, egpPerUsd)}
              </span>
            </div>
            <div>
              <span className="block text-stone-500 dark:text-stone-400">
                {isRtl ? 'خطة السداد' : 'Payment Plan'}
              </span>
              <span className="mt-1 block font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {project.downPaymentPercent}% · {project.installmentYears} {isRtl ? 'سنوات' : 'Yrs'}
              </span>
            </div>
            <div className="flex items-end justify-end">
              <button
                type="button"
                onClick={() => onSelect?.(project)}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRtl ? 'استعراض المشروع' : 'Explore'}
                <ArrowUpRight
                  className={cn(
                    'h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    isRtl
                      ? '-scale-x-100 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                      : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-amber-700 dark:bg-amber-500 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100',
            isRtl ? 'origin-right' : 'origin-left'
          )}
        />
      </article>
    </MotionMagneticCard>
  );
}
