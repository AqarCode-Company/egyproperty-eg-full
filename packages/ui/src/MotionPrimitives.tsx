'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

export const EGY_EASE = [0.16, 1, 0.3, 1] as const;

export const EGY_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const EGY_REVEAL_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.85,
};

export const EGY_HERO_SPRING = {
  type: 'spring' as const,
  stiffness: 220,
  damping: 24,
  mass: 0.9,
};

export function MotionScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-amber-700 dark:bg-amber-500 pointer-events-none"
    />
  );
}

interface MotionRevealProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
  y?: number;
  trigger?: 'inView' | 'mount';
}

export function MotionReveal({
  children,
  delay = 0,
  y = 18,
  trigger = 'inView',
  className,
  ...props
}: MotionRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const transition = { ...EGY_REVEAL_SPRING, delay };

  if (trigger === 'mount') {
    return (
      <motion.div
        initial={{ opacity: 0, y, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={transition}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={transition}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionMaskText({
  children,
  delay = 0,
  trigger = 'inView',
  className,
}: {
  children: ReactNode;
  delay?: number;
  trigger?: 'inView' | 'mount';
  className?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const transition = { ...EGY_HERO_SPRING, delay };

  return (
    <div className="overflow-hidden">
      {trigger === 'mount' ? (
        <motion.div
          initial={{ opacity: 0, y: '24%' }}
          animate={{ opacity: 1, y: '0%' }}
          transition={transition}
          className={className}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: '24%' }}
          whileInView={{ opacity: 1, y: '0%' }}
          viewport={{ once: true, amount: 0.1 }}
          transition={transition}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

export function MotionSectionDivider({
  className = '',
  rtl = false,
}: {
  className?: string;
  rtl?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={`h-px w-full bg-stone-200 dark:bg-zinc-800 ${className}`} />;
  }

  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={EGY_REVEAL_SPRING}
      style={{ transformOrigin: rtl ? 'right' : 'left' }}
      className={`h-px w-full bg-stone-200 dark:bg-zinc-800 ${className}`}
    />
  );
}

export function MotionStagger({
  children,
  className,
  stagger = 0.055,
  delayChildren = 0.03,
  trigger = 'inView',
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
  trigger?: 'inView' | 'mount';
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };

  if (trigger === 'mount') {
    return (
      <motion.div initial="hidden" animate="visible" variants={variants} className={className}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.04 }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({
  children,
  className,
  variant = 'card',
}: {
  children: ReactNode;
  className?: string;
  variant?: 'card' | 'hero' | 'subtle';
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const variantsByType = {
    card: {
      hidden: { opacity: 0, y: 20, scale: 0.975 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: EGY_REVEAL_SPRING,
      },
    },
    hero: {
      hidden: { opacity: 0, y: 24, scale: 0.985 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: EGY_HERO_SPRING,
      },
    },
    subtle: {
      hidden: { opacity: 0, y: 12 },
      visible: {
        opacity: 1,
        y: 0,
        transition: EGY_REVEAL_SPRING,
      },
    },
  };

  return (
    <motion.div variants={variantsByType[variant]} className={className}>
      {children}
    </motion.div>
  );
}

export function MotionMagneticCard({
  children,
  className = '',
  lift = -4,
}: {
  children: ReactNode;
  className?: string;
  lift?: number;
}) {
  const reduced = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(180, 120, 40, 0.11), transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      whileHover={{ y: lift }}
      whileTap={{ scale: 0.992 }}
      transition={EGY_SPRING}
      className={`group/card relative ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />
      {children}
    </motion.div>
  );
}

export function MotionParallaxMedia({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-16, 16]);
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1.04, 1]);

  return (
    <div ref={containerRef} className={className}>
      <motion.div style={{ y, scale }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
