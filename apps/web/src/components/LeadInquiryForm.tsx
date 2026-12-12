'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { leadInquirySchema, type LeadInquiryInput } from '@egy-property/schemas';
import { egyPropertyClient } from '@egy-property/api-client';
import { Button } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

export function LeadInquiryForm({
  locale,
  propertyId,
  propertyTitle,
  projectId,
  source = 'property_detail',
}: {
  locale: Locale;
  propertyId?: string;
  propertyTitle?: string;
  projectId?: string;
  source?: LeadInquiryInput['source'];
}) {
  const [submitted, setSubmitted] = useState(false);
  const isAr = locale === 'ar';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadInquiryInput>({
    resolver: zodResolver(leadInquirySchema),
    defaultValues: {
      preferredLocale: locale,
      propertyId,
      propertyTitle,
      projectId,
      source,
      message: propertyTitle
        ? isAr
          ? `أرغب في الحصول على تفاصيل وخطة سداد: ${propertyTitle}`
          : `Requesting brochure, floorplan, and payment schedule for ${propertyTitle}.`
        : '',
    },
  });

  const onSubmit = async (values: LeadInquiryInput) => {
    await egyPropertyClient.leads.submit(values);
    setSubmitted(true);
    reset();
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-700/20 bg-emerald-50/70 dark:bg-emerald-950/30 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-stone-900 dark:text-stone-100">
              {isAr ? 'تم استلام طلبك بنجاح' : 'Private Consultation Confirmed'}
            </h4>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
              {isAr
                ? 'سيتواصل معك مستشارنا العقاري خلال ساعتين لتنسيق المعاينة وتفاصيل السداد.'
                : 'A senior property advisor will contact you within 2 hours with availability and payment schedules.'}
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-3 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
            >
              {isAr ? 'إرسال استفسار آخر' : 'Submit another inquiry'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
          {isAr ? 'الاسم الكامل' : 'Full Name'}
        </label>
        <input
          {...register('fullName')}
          placeholder={isAr ? 'كريم المصري' : 'Karim El-Masry'}
          className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
            {isAr ? 'البريد الإلكتروني' : 'Email'}
          </label>
          <input
            type="email"
            {...register('email')}
            placeholder="name@company.eg"
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
            {isAr ? 'رقم الهاتف' : 'Phone Number'}
          </label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+20 100 000 0000"
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
          {isAr ? 'متطلباتك وملاحظاتك' : 'Requirements & Preferred Viewing Time'}
        </label>
        <textarea
          rows={3}
          {...register('message')}
          className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting
          ? isAr
            ? 'جاري الإرسال...'
            : 'Sending...'
          : isAr
            ? 'طلب معاينة وملف الأسعار'
            : 'Request Private Viewing'}
      </Button>
    </form>
  );
}
