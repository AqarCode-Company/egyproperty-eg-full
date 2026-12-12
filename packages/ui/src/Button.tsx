import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 dark:focus-visible:ring-offset-zinc-950 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        {
          'bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-600 dark:text-zinc-950 dark:hover:bg-amber-500':
            variant === 'primary',
          'bg-stone-100 text-stone-900 hover:bg-stone-200 dark:bg-zinc-800 dark:text-stone-100 dark:hover:bg-zinc-700':
            variant === 'secondary',
          'border border-stone-300 bg-transparent text-stone-800 hover:bg-stone-100 dark:border-zinc-700 dark:text-stone-200 dark:hover:bg-zinc-800/70':
            variant === 'outline',
          'bg-transparent text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-zinc-800/60':
            variant === 'ghost',
        },
        {
          'h-9 px-3.5 text-xs': size === 'sm',
          'h-10 px-5 text-sm': size === 'md',
          'h-12 px-6 text-sm': size === 'lg',
        },
        className
      )}
      {...props}
    />
  );
}
