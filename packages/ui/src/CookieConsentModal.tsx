'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import type { Locale } from '@egy-property/types';
import { Button } from './Button';
import { EGY_HERO_SPRING, EGY_SPRING } from './MotionPrimitives';
import { cn } from './cn';

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  personalization: boolean;
  updatedAt: string;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'egy-property-cookie-consent-v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'egy:open-cookie-settings';

export function openCookieSettings() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export interface CookieConsentModalProps {
  locale?: Locale;
  privacyHref?: string;
  onPrivacyClick?: () => void;
}

export function CookieConsentModal({
  locale = 'en',
  privacyHref,
  onPrivacyClick,
}: CookieConsentModalProps) {
  const isAr = locale === 'ar';
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [personalization, setPersonalization] = useState(true);

  useEffect(() => {
    setHydrated(true);
    try {
      const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!raw) {
        const timer = window.setTimeout(() => setIsOpen(true), 450);
        return () => window.clearTimeout(timer);
      }
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      if (typeof parsed.analytics === 'boolean') setAnalytics(parsed.analytics);
      if (typeof parsed.personalization === 'boolean') setPersonalization(parsed.personalization);
    } catch {
      setIsOpen(true);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      setShowCustomize(true);
      setIsOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, []);

  const persistConsent = (nextAnalytics: boolean, nextPersonalization: boolean) => {
    const payload: CookiePreferences = {
      essential: true,
      analytics: nextAnalytics,
      personalization: nextPersonalization,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(payload));
      const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `egy_consent=${encodeURIComponent(
        JSON.stringify({ a: nextAnalytics ? 1 : 0, p: nextPersonalization ? 1 : 0 })
      )}; Path=/; Max-Age=15552000; SameSite=Lax${secureFlag}`;
    } catch {
      // ignore storage errors in restricted contexts
    }
    setAnalytics(nextAnalytics);
    setPersonalization(nextPersonalization);
    setIsOpen(false);
    setShowCustomize(false);
  };

  if (!hydrated) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 sm:px-6"
        >
          <motion.section
            role="dialog"
            aria-modal="false"
            aria-labelledby="egy-cookie-title"
            aria-describedby="egy-cookie-description"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
            transition={reduced ? { duration: 0.15 } : EGY_HERO_SPRING}
            className={cn(
              'pointer-events-auto relative w-full max-w-[680px] overflow-hidden rounded-2xl',
              'border border-stone-200/90 dark:border-zinc-800',
              'bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl',
              'shadow-[0_24px_60px_-15px_rgba(12,15,20,0.24)] dark:shadow-[0_24px_64px_-15px_rgba(0,0,0,0.72)]'
            )}
          >
            {/* Subtle top architectural hairline */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-gradient-to-r from-[#041E3B] via-amber-700 to-[#041E3B] dark:from-amber-600/40 dark:via-amber-500 dark:to-amber-600/40"
            />

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-700/20 bg-amber-700/10 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400">
                    <Cookie className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <h2
                      id="egy-cookie-title"
                      className="text-sm sm:text-[15px] font-semibold tracking-tight text-stone-900 dark:text-stone-50"
                    >
                      {isAr ? 'إعدادات الخصوصية وملفات الارتباط' : 'Your Privacy & Cookie Preferences'}
                    </h2>
                    <p
                      id="egy-cookie-description"
                      className="text-xs leading-relaxed text-stone-600 dark:text-stone-400"
                    >
                      {isAr
                        ? 'نستخدم ملفات تعريف الارتباط الأساسية لتشغيل المنصة وحفظ عملة العرض واللغة، وملفات اختيارية لتحسين توصيات العقارات وتحليل السوق.'
                        : 'We use essential cookies to keep your language and currency preferences working smoothly, plus optional cookies for market analytics and tailored property matches.'}{' '}
                      {onPrivacyClick ? (
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onPrivacyClick();
                          }}
                          className="font-medium text-amber-800 dark:text-amber-400 underline underline-offset-2 hover:opacity-80 cursor-pointer"
                        >
                          {isAr ? 'سياسة الخصوصية' : 'Privacy Notice'}
                        </button>
                      ) : privacyHref ? (
                        <a
                          href={privacyHref}
                          className="font-medium text-amber-800 dark:text-amber-400 underline underline-offset-2 hover:opacity-80"
                        >
                          {isAr ? 'سياسة الخصوصية' : 'Privacy Notice'}
                        </a>
                      ) : null}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => persistConsent(false, false)}
                  aria-label={isAr ? 'إغلاق واستخدام الأساسية فقط' : 'Close and keep essential only'}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-zinc-800 dark:hover:text-stone-200 transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {showCustomize && (
                  <motion.div
                    key="cookie-preferences-panel"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={reduced ? { duration: 0.15 } : EGY_SPRING}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2.5 border-y border-stone-200 dark:border-zinc-800 py-3.5">
                      {/* Essential */}
                      <div className="flex items-center justify-between gap-4 rounded-xl bg-stone-50 dark:bg-zinc-950/70 px-3.5 py-2.5 border border-stone-200/80 dark:border-zinc-800/80">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-stone-100">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>{isAr ? 'ملفات الارتباط الأساسية' : 'Strictly Necessary'}</span>
                          </div>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">
                            {isAr
                              ? 'ضرورية للأمان، وتبديل اللغة (AR/EN)، وعملة الأسعار (EGP/USD).'
                              : 'Required for site security, RTL/LTR language, and EGP/USD currency state.'}
                          </p>
                        </div>
                        <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                          {isAr ? 'مفعل دائماً' : 'Always active'}
                        </span>
                      </div>

                      {/* Analytics */}
                      <div className="flex items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 border border-stone-200/80 dark:border-zinc-800/80">
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                            {isAr ? 'تحليلات الأداء والسوق' : 'Analytics & Market Insights'}
                          </p>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">
                            {isAr
                              ? 'تساعدنا على قياس اهتمام المناطق وتحسين سرعة البحث العقاري.'
                              : 'Helps us measure district demand and improve property search accuracy.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={analytics}
                          aria-label={isAr ? 'تفعيل تحليلات الأداء' : 'Toggle analytics cookies'}
                          onClick={() => setAnalytics((v) => !v)}
                          className={cn(
                            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-lg border transition-colors cursor-pointer',
                            analytics
                              ? 'border-stone-900 bg-stone-900 dark:border-amber-500 dark:bg-amber-600'
                              : 'border-stone-300 bg-stone-200 dark:border-zinc-700 dark:bg-zinc-800'
                          )}
                        >
                          <span
                            className={cn(
                              'inline-block h-4 w-4 rounded-md bg-white dark:bg-zinc-950 shadow-sm transition-transform',
                              analytics
                                ? isAr
                                  ? '-translate-x-5.5'
                                  : 'translate-x-5.5'
                                : isAr
                                  ? '-translate-x-1'
                                  : 'translate-x-1'
                            )}
                          />
                        </button>
                      </div>

                      {/* Personalization */}
                      <div className="flex items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 border border-stone-200/80 dark:border-zinc-800/80">
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                            {isAr ? 'تخصيص العروض والترشيحات' : 'Personalized Property Alerts'}
                          </p>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">
                            {isAr
                              ? 'تذكر فلاتر البحث المفضلة والوحدات التي قمت بمعاينتها مؤخراً.'
                              : 'Remembers your preferred districts, unit types, and recently viewed residences.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={personalization}
                          aria-label={isAr ? 'تفعيل تخصيص العروض' : 'Toggle personalization cookies'}
                          onClick={() => setPersonalization((v) => !v)}
                          className={cn(
                            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-lg border transition-colors cursor-pointer',
                            personalization
                              ? 'border-stone-900 bg-stone-900 dark:border-amber-500 dark:bg-amber-600'
                              : 'border-stone-300 bg-stone-200 dark:border-zinc-700 dark:bg-zinc-800'
                          )}
                        >
                          <span
                            className={cn(
                              'inline-block h-4 w-4 rounded-md bg-white dark:bg-zinc-950 shadow-sm transition-transform',
                              personalization
                                ? isAr
                                  ? '-translate-x-5.5'
                                  : 'translate-x-5.5'
                                : isAr
                                  ? '-translate-x-1'
                                  : 'translate-x-1'
                            )}
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-0.5">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowCustomize((v) => !v)}
                  className="justify-center sm:justify-start gap-1.5 text-xs"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {showCustomize
                    ? isAr
                      ? 'إخفاء التفاصيل'
                      : 'Hide Options'
                    : isAr
                      ? 'تخصيص الاختيارات'
                      : 'Customize'}
                </Button>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => persistConsent(false, false)}
                    className="flex-1 sm:flex-initial text-xs"
                  >
                    {isAr ? 'رفض الاختيارية' : 'Reject Optional'}
                  </Button>

                  {showCustomize ? (
                    <Button
                      size="sm"
                      onClick={() => persistConsent(analytics, personalization)}
                      className="flex-1 sm:flex-initial gap-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isAr ? 'حفظ التفضيلات' : 'Save Preferences'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => persistConsent(true, true)}
                      className="flex-1 sm:flex-initial gap-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isAr ? 'قبول الكل' : 'Accept All'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
