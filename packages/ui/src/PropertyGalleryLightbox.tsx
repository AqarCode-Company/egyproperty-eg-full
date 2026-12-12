'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { Locale } from '@egy-property/types';
import { EGY_HERO_SPRING, EGY_REVEAL_SPRING, EGY_SPRING } from './MotionPrimitives';
import { cn } from './cn';

export interface PropertyGalleryLightboxProps {
  images: string[];
  title: string;
  locale: Locale;
  className?: string;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 48 : -48,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -48 : 48,
    opacity: 0,
    scale: 0.985,
  }),
};

export function PropertyGalleryLightbox({
  images,
  title,
  locale,
  className,
}: PropertyGalleryLightboxProps) {
  const isAr = locale === 'ar';
  const reduced = useReducedMotion();
  const layoutGroupId = useId();
  const validImages = images.filter(Boolean);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = validImages.length > 0 ? activeIndex % validImages.length : 0;
  const activeSrc = validImages[safeIndex] ?? '';

  const selectIndex = useCallback(
    (nextIndex: number) => {
      if (validImages.length <= 1) return;
      const normalized = (nextIndex + validImages.length) % validImages.length;
      setDirection(nextIndex >= safeIndex ? 1 : -1);
      setActiveIndex(normalized);
    },
    [safeIndex, validImages.length]
  );

  const stepPrev = useCallback(() => {
    selectIndex(safeIndex - 1);
  }, [safeIndex, selectIndex]);

  const stepNext = useCallback(() => {
    selectIndex(safeIndex + 1);
  }, [safeIndex, selectIndex]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        if (isAr) stepPrev();
        else stepNext();
      } else if (e.key === 'ArrowLeft') {
        if (isAr) stepNext();
        else stepPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAr, lightboxOpen, stepNext, stepPrev]);

  if (validImages.length === 0) return null;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Primary Stage */}
      <div className="group relative overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 aspect-[16/10] bg-stone-200 dark:bg-zinc-800">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={isAr ? `فتح معرض الصور: ${title}` : `Open fullscreen gallery for ${title}`}
          className="relative h-full w-full block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-600"
        >
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.img
              key={`${activeSrc}-${safeIndex}`}
              custom={direction}
              variants={reduced ? undefined : slideVariants}
              initial={reduced ? { opacity: 0 } : 'enter'}
              animate={reduced ? { opacity: 1 } : 'center'}
              exit={reduced ? { opacity: 0 } : 'exit'}
              transition={reduced ? { duration: 0.15 } : EGY_REVEAL_SPRING}
              src={activeSrc}
              alt={title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
            />
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100"
          />

          <span className="pointer-events-none absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-[1.03]">
            <Expand className="h-3.5 w-3.5" />
            <span>
              {isAr ? 'تكبير المعرض' : 'Lightbox'} · {safeIndex + 1}/{validImages.length}
            </span>
          </span>
        </button>
      </div>

      {/* Inline Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {validImages.map((imgUrl, idx) => {
            const isSelected = safeIndex === idx;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => selectIndex(idx)}
                aria-label={isAr ? `صورة ${idx + 1}` : `View photo ${idx + 1}`}
                className={cn(
                  'relative overflow-hidden rounded-lg aspect-[16/10] cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600',
                  isSelected ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                )}
              >
                <img
                  src={imgUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                {isSelected && (
                  <motion.span
                    layoutId={`inline-thumb-ring-${layoutGroupId}`}
                    transition={reduced ? { duration: 0 } : EGY_SPRING}
                    className="pointer-events-none absolute inset-0 rounded-lg border-2 border-amber-700 dark:border-amber-500"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Overlay with Spring Entrance & Exit */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="property-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.22 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950/92 backdrop-blur-md p-4 sm:p-6 lg:p-8"
          >
            {/* Top Bar */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={reduced ? { duration: 0.12 } : EGY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 text-white"
            >
              <div className="min-w-0">
                <p className="truncate text-sm sm:text-base font-semibold tracking-tight">{title}</p>
                <p className="font-mono text-xs text-stone-400 tabular-nums mt-0.5">
                  {safeIndex + 1} / {validImages.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label={isAr ? 'إغلاق المعرض' : 'Close gallery'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </motion.div>

            {/* Centered Spring Lightbox Frame */}
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 18 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
              transition={reduced ? { duration: 0.14 } : EGY_HERO_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="relative mx-auto my-auto flex w-full max-w-5xl items-center justify-center"
            >
              {validImages.length > 1 && (
                <button
                  type="button"
                  onClick={stepPrev}
                  aria-label={isAr ? 'الصورة السابقة' : 'Previous photo'}
                  className="hidden sm:inline-flex absolute -start-4 lg:-start-14 z-20 h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-zinc-900/80 text-white hover:bg-zinc-800 backdrop-blur-md transition-colors cursor-pointer"
                >
                  {isAr ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                </button>
              )}

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl">
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.img
                    key={`lightbox-${activeSrc}-${safeIndex}`}
                    custom={direction}
                    variants={reduced ? undefined : slideVariants}
                    initial={reduced ? { opacity: 0 } : 'enter'}
                    animate={reduced ? { opacity: 1 } : 'center'}
                    exit={reduced ? { opacity: 0 } : 'exit'}
                    transition={reduced ? { duration: 0.14 } : EGY_SPRING}
                    src={activeSrc}
                    alt={`${title} — ${safeIndex + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>

              {validImages.length > 1 && (
                <button
                  type="button"
                  onClick={stepNext}
                  aria-label={isAr ? 'الصورة التالية' : 'Next photo'}
                  className="hidden sm:inline-flex absolute -end-4 lg:-end-14 z-20 h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-zinc-900/80 text-white hover:bg-zinc-800 backdrop-blur-md transition-colors cursor-pointer"
                >
                  {isAr ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                </button>
              )}
            </motion.div>

            {/* Bottom Thumbnail Dock */}
            {validImages.length > 1 && (
              <motion.div
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                transition={reduced ? { duration: 0.12 } : EGY_SPRING}
                onClick={(e) => e.stopPropagation()}
                className="mx-auto flex items-center justify-center gap-2.5"
              >
                {validImages.map((imgUrl, idx) => {
                  const isSelected = safeIndex === idx;
                  return (
                    <button
                      key={`dock-${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      aria-label={isAr ? `صورة ${idx + 1}` : `Photo ${idx + 1}`}
                      className={cn(
                        'relative h-14 w-22 overflow-hidden rounded-lg transition-opacity cursor-pointer',
                        isSelected ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                      )}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      {isSelected && (
                        <motion.span
                          layoutId={`lightbox-thumb-ring-${layoutGroupId}`}
                          transition={reduced ? { duration: 0 } : EGY_SPRING}
                          className="pointer-events-none absolute inset-0 rounded-lg border-2 border-amber-400"
                        />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
