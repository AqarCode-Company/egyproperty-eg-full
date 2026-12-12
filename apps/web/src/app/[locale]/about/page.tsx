import { MotionStagger, MotionStaggerItem } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === 'ar' ? 'ar' : 'en';

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <MotionStagger trigger="mount" stagger={0.07} className="space-y-6">
        <MotionStaggerItem variant="hero">
          <h1 className="text-3xl font-semibold tracking-tight">
            {locale === 'ar' ? 'عن إيجي بروبرتي' : 'About Egy Property Advisory'}
          </h1>
        </MotionStaggerItem>
        <MotionStaggerItem variant="hero">
          <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
            {locale === 'ar'
              ? 'تقدم إيجي بروبرتي استشارات عقارية متكاملة للمشترين والمستثمرين في مصر، مع تغطية مباشرة لمشروعات القاهرة الجديدة والعاصمة الإدارية والشيخ زايد والساحل الشمالي.'
              : 'Egy Property connects private buyers and institutional investors with vetted residential inventory across Cairo and Egypt’s coastal corridors.'}
          </p>
        </MotionStaggerItem>
      </MotionStagger>
    </main>
  );
}
