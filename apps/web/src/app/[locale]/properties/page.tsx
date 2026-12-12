import type { Metadata } from 'next';
import { egyPropertyClient } from '@egy-property/api-client';
import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';
import { PropertyExplorer } from '../../../components/PropertyExplorer';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'جميع الوحدات العقارية' : 'Properties Catalog',
    description:
      locale === 'ar'
        ? 'تصفح الفيلات والشقق والبنتهاوس في مصر.'
        : 'Explore verified villas, penthouses, chalets, and apartments across Egypt.',
  };
}

export default async function PropertiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const { items } = await egyPropertyClient.properties.list({ pageSize: 24 });

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <MotionStagger trigger="mount" stagger={0.065} className="mb-8">
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mb-2">
            {locale === 'ar' ? 'معرض العقارات' : 'Egyptian Property Portfolio'}
          </h1>
        </MotionStaggerItem>
        <MotionStaggerItem variant="hero">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {locale === 'ar'
              ? 'وحدات سكنية وساحلية مختارة في أبرز المجتمعات العمرانية.'
              : 'Curated residential and coastal listings across Egypt’s primary growth corridors.'}
          </p>
        </MotionStaggerItem>
      </MotionStagger>
      <PropertyExplorer initialProperties={items} locale={locale} animateOnMount />
    </main>
  );
}
