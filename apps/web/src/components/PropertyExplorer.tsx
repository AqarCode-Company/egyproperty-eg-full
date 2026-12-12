'use client';

import { useState } from 'react';
import { MotionStagger, MotionStaggerItem, PropertyCard } from '@egy-property/ui';
import { SITE_CONFIG } from '@egy-property/config';
import type { CurrencyCode, DistrictSlug, Locale, Property, PropertyType } from '@egy-property/types';

export function PropertyExplorer({
  initialProperties,
  locale,
  animateOnMount = false,
}: {
  initialProperties: Property[];
  locale: Locale;
  animateOnMount?: boolean;
}) {
  const [district, setDistrict] = useState<DistrictSlug | 'all'>('all');
  const [type, setType] = useState<PropertyType | 'all'>('all');
  const [currency, setCurrency] = useState<CurrencyCode>('EGP');

  const filtered = initialProperties.filter((p) => {
    if (district !== 'all' && p.district !== district) return false;
    if (type !== 'all' && p.type !== type) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDistrict('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              district === 'all'
                ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-zinc-950'
                : 'bg-stone-100 text-stone-700 dark:bg-zinc-800 dark:text-stone-300'
            }`}
          >
            {locale === 'ar' ? 'كل المناطق' : 'All Districts'}
          </button>
          {SITE_CONFIG.districts.slice(0, 4).map((d) => (
            <button
              key={d.slug}
              type="button"
              onClick={() => setDistrict(d.slug)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                district === d.slug
                  ? 'bg-stone-900 text-white dark:bg-amber-600 dark:text-zinc-950'
                  : 'bg-stone-100 text-stone-700 dark:bg-zinc-800 dark:text-stone-300'
              }`}
            >
              {d.label[locale]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label={locale === 'ar' ? 'نوع الوحدة' : 'Property Type'}
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType | 'all')}
            className="rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs"
          >
            <option value="all">{locale === 'ar' ? 'جميع الأنواع' : 'All Types'}</option>
            <option value="villa">{locale === 'ar' ? 'فيلا' : 'Villa'}</option>
            <option value="penthouse">{locale === 'ar' ? 'بنتهاوس' : 'Penthouse'}</option>
            <option value="chalet">{locale === 'ar' ? 'شاليه' : 'Chalet'}</option>
            <option value="duplex">{locale === 'ar' ? 'دوبلكس' : 'Duplex'}</option>
          </select>

          <button
            type="button"
            onClick={() => setCurrency((c) => (c === 'EGP' ? 'USD' : 'EGP'))}
            className="rounded-lg border border-stone-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-mono cursor-pointer"
          >
            {currency}
          </button>
        </div>
      </div>

      <MotionStagger
        key={`explorer-${district}-${type}`}
        trigger={animateOnMount ? 'mount' : 'inView'}
        stagger={0.055}
        delayChildren={0.04}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filtered.map((property) => (
          <MotionStaggerItem key={property.id} variant="card">
            <PropertyCard
              property={property}
              locale={locale}
              currency={currency}
              onSelect={(p) => {
                window.location.href = `/${locale}/properties/${p.slug}`;
              }}
            />
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </div>
  );
}
