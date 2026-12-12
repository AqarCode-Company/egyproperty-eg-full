import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { leadInquirySchema, type LeadInquiryInput } from '@egy-property/schemas';
import { egyPropertyClient } from '@egy-property/api-client';
import { Button } from '@egy-property/ui';
import type { Locale } from '@egy-property/types';

interface LeadFormProps {
  locale: Locale;
  propertyId?: string;
  propertyTitle?: string;
  projectId?: string;
  source?: LeadInquiryInput['source'];
}

export function LeadForm({
  locale,
  propertyId,
  propertyTitle,
  projectId,
  source = 'property_detail',
}: LeadFormProps) {
  const isAr = locale === 'ar';
  const queryClient = useQueryClient();
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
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
          ? `أرغب في الحصول على جدول السداد وموعد معاينة لـ: ${propertyTitle}`
          : `Requesting floorplan, availability, and payment schedule for ${propertyTitle}.`
        : '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: LeadInquiryInput) => egyPropertyClient.leads.submit(data),
    onSuccess: (created) => {
      setSubmittedName(created.fullName);
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      reset();
    },
  });

  if (submittedName) {
    return (
      <div className="rounded-xl border border-emerald-700/25 bg-emerald-50/70 dark:bg-emerald-950/30 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-stone-900 dark:text-stone-100">
              {isAr ? `شكراً لك، ${submittedName}` : `Consultation Confirmed, ${submittedName}`}
            </h4>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
              {isAr
                ? 'تم تسجيل طلبك في نظام إدارة العملاء، وسيتواصل معك مستشارنا العقاري قريباً.'
                : 'Your inquiry is now logged in our CRM pipeline. A senior advisor will contact you shortly.'}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedName(null)}
              className="mt-3 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
            >
              {isAr ? 'إرسال طلب جديد' : 'Submit another inquiry'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
          {isAr ? 'الاسم الكامل' : 'Full Name'}
        </label>
        <input
          {...register('fullName')}
          placeholder={isAr ? 'كريم المصري' : 'Karim El-Masry'}
          className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
            {isAr ? 'البريد الإلكتروني' : 'Email Address'}
          </label>
          <input
            type="email"
            {...register('email')}
            placeholder="name@company.eg"
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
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
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
          {isAr ? 'التفاصيل والموعد المناسب' : 'Requirements & Preferred Viewing Time'}
        </label>
        <textarea
          rows={3}
          {...register('message')}
          placeholder={
            isAr
              ? 'أفضل التواصل مساءً ومعرفة تفاصيل خطة السداد.'
              : 'Looking for a corner unit with flexible installment terms.'
          }
          className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" disabled={mutation.isPending} className="w-full">
        {mutation.isPending
          ? isAr
            ? 'جاري التسجيل...'
            : 'Submitting...'
          : isAr
            ? 'طلب معاينة وملف الأسعار'
            : 'Request Private Viewing'}
      </Button>
    </form>
  );
}
