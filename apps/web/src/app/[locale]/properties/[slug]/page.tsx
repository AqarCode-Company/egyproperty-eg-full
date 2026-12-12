import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { egyPropertyClient } from '@egy-property/api-client';
import { formatCurrency } from '@egy-property/config';
import { PropertyGalleryLightbox, PropertyRoiCalculator } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';
import { LeadInquiryForm } from '../../../../components/LeadInquiryForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: Locale = locale === 'ar' ? 'ar' : 'en';
  const property = await egyPropertyClient.properties.getBySlug(slug);
  if (!property) {
    return { title: 'Property Not Found' };
  }

  return {
    title: property.title[resolvedLocale],
    description: property.summary[resolvedLocale],
    openGraph: {
      title: property.title[resolvedLocale],
      description: property.summary[resolvedLocale],
      images: [property.heroImage],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const property = await egyPropertyClient.properties.getBySlug(slug);

  if (!property) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title[locale],
    description: property.description[locale],
    offers: {
      '@type': 'Offer',
      price: property.priceEgp,
      priceCurrency: 'EGP',
    },
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <PropertyGalleryLightbox
            images={property.gallery.length > 0 ? property.gallery : [property.heroImage]}
            title={property.title[locale]}
            locale={locale}
          />

          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {property.districtLabel[locale]} · {property.projectName[locale]} · {property.referenceCode}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              {property.title[locale]}
            </h1>
            <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-amber-800 dark:text-amber-400">
              {formatCurrency(property.priceEgp, 'EGP', locale)}
            </p>
            <p className="mt-4 text-base leading-relaxed text-stone-600 dark:text-stone-300">
              {property.description[locale]}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 border-y border-stone-200 dark:border-zinc-800 py-5 tabular-nums">
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400">{isAr ? 'المساحة' : 'Area'}</span>
              <p className="font-mono text-lg font-semibold">{property.areaSqm} {isAr ? 'م²' : 'sqm'}</p>
            </div>
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400">{isAr ? 'غرف النوم' : 'Bedrooms'}</span>
              <p className="font-mono text-lg font-semibold">{property.bedrooms}</p>
            </div>
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400">{isAr ? 'التقسيط' : 'Installments'}</span>
              <p className="font-mono text-lg font-semibold">
                {property.paymentPlan.downPaymentPercent}% / {property.paymentPlan.installmentYears} {isAr ? 'سنوات' : 'yrs'}
              </p>
            </div>
          </div>

          <PropertyRoiCalculator property={property} locale={locale} />
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            <h2 className="text-lg font-semibold mb-4">
              {isAr ? 'احجز معاينة خاصة' : 'Schedule a Private Viewing'}
            </h2>
            <LeadInquiryForm
              locale={locale}
              propertyId={property.id}
              propertyTitle={property.title[locale]}
              source="property_detail"
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
