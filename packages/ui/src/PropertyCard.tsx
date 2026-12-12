'use client';

import { useState } from 'react';
import { ArrowUpRight, BedDouble, Bath, Maximize2, Building2 } from 'lucide-react';
import type { CurrencyCode, Locale, Property } from '@egy-property/types';
import { formatCurrency } from '@egy-property/config';
import { MotionMagneticCard } from './MotionPrimitives';
import { cn } from './cn';

export interface PropertyCardProps {
  property: Property;
  locale: Locale;
  currency: CurrencyCode;
  egpPerUsd?: number;
  onSelect?: (property: Property) => void;
  className?: string;
}

const TYPE_LABELS: Record<Property['type'], { en: string; ar: string }> = {
  villa: { en: 'Standalone Villa', ar: 'فيلا مستقلة' },
  penthouse: { en: 'Penthouse', ar: 'بنتهاوس' },
  apartment: { en: 'Apartment', ar: 'شقة سكنية' },
  chalet: { en: 'Beachfront Villa', ar: 'شاليه / فيلا شاطئية' },
  townhouse: { en: 'Townhouse', ar: 'تاون هاوس' },
  duplex: { en: 'Sky Duplex', ar: 'دوبلكس' },
};

const STATUS_LABELS: Record<Property['status'], { en: string; ar: string }> = {
  available: { en: 'Available', ar: 'متاح' },
  reserved: { en: 'Reserved', ar: 'محجوز' },
  sold: { en: 'Sold', ar: 'تم البيع' },
  off_plan: { en: 'Off-Plan', ar: 'قيد الإنشاء' },
};

export function PropertyCard({
  property,
  locale,
  currency,
  egpPerUsd,
  onSelect,
  className,
}: PropertyCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isRtl = locale === 'ar';

  return (
    <MotionMagneticCard className={cn('rounded-xl h-full', className)} lift={-4}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-300 hover:border-amber-700/60 dark:hover:border-amber-500/50">
        <button
          type="button"
          onClick={() => onSelect?.(property)}
          className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200 dark:bg-zinc-800 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-600 cursor-pointer"
          aria-label={property.title[locale]}
        >
          {!imgFailed ? (
            <img
              src={property.heroImage}
              alt={property.title[locale]}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-200 to-stone-300 dark:from-zinc-800 dark:to-zinc-900 p-6 text-stone-600 dark:text-stone-400">
              <Building2 className="h-8 w-8 opacity-60" />
              <span className="text-xs font-medium">{property.title[locale]}</span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 group-hover:opacity-90"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white">
            <div>
              <p className="text-xs text-stone-200/90">
                {property.districtLabel[locale]} · {TYPE_LABELS[property.type][locale]}
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold tracking-tight tabular-nums text-white">
                {formatCurrency(property.priceEgp, currency, locale, egpPerUsd)}
              </p>
            </div>
            <span className="text-xs font-medium text-amber-200 shrink-0">
              {STATUS_LABELS[property.status][locale]}
            </span>
          </div>
        </button>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
              <span className="truncate">{property.projectName[locale]}</span>
              <span className="font-mono tabular-nums shrink-0">{property.referenceCode}</span>
            </div>

            <h3 className="mt-2 text-lg font-semibold leading-snug text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors duration-200">
              <button
                type="button"
                onClick={() => onSelect?.(property)}
                className="text-start cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                {property.title[locale]}
              </button>
            </h3>

            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {property.summary[locale]}
            </p>
          </div>

          <div className="mt-5 border-t border-stone-100 dark:border-zinc-800 pt-4">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-300">
              <div className="flex items-center gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-stone-400" />
                  {property.bedrooms} {isRtl ? 'غرف' : 'Beds'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="h-3.5 w-3.5 text-stone-400" />
                  {property.bathrooms} {isRtl ? 'حمام' : 'Baths'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="h-3.5 w-3.5 text-stone-400" />
                  {property.areaSqm} {isRtl ? 'م²' : 'sqm'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelect?.(property)}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRtl ? 'التفاصيل' : 'Inspect'}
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
