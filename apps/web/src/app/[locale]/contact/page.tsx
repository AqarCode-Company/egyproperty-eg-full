import { MotionReveal, MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';
import { LeadInquiryForm } from '../../../components/LeadInquiryForm';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';

  return (
    <main className="mx-auto max-w-3xl px-6 py-16 space-y-8">
      <MotionStagger trigger="mount" stagger={0.07}>
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'تواصل مع مستشارينا' : 'Contact Our Advisory Desk'}
          </h1>
        </MotionStaggerItem>
        <MotionStaggerItem variant="hero">
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {locale === 'ar'
              ? 'اطلب معاينة خاصة أو استشارة حول أفضل فرص الاستثمار العقاري في مصر.'
              : 'Request a private site tour or personalized investment brief.'}
          </p>
        </MotionStaggerItem>
      </MotionStagger>
      <MotionReveal
        trigger="mount"
        delay={0.1}
        className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6"
      >
        <LeadInquiryForm locale={locale} source="contact_page" />
      </MotionReveal>
    </main>
  );
}
