'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from './cn';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface DropdownProps<T extends string = string> {
  value: T;
  options: Array<DropdownOption<T>>;
  onChange: (value: T) => void;
  label?: string;
  placeholder?: string;
  size?: 'sm' | 'md';
  align?: 'start' | 'end';
  className?: string;
}

export function Dropdown<T extends string = string>({
  value,
  options,
  onChange,
  label,
  placeholder = 'Select',
  size = 'md',
  align = 'start',
  className,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const listId = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handlePointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn('relative inline-block w-full sm:w-auto', className)}>
      {label && (
        <label
          htmlFor={buttonId}
          className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
        >
          {label}
        </label>
      )}
      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex w-full items-center justify-between gap-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-900 dark:text-stone-100 hover:border-amber-700/60 dark:hover:border-amber-500/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:focus-visible:ring-amber-500 cursor-pointer whitespace-nowrap',
          size === 'sm' ? 'h-9 px-3 text-xs' : 'h-10 px-3.5 text-sm'
        )}
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-stone-400 shrink-0 transition-transform duration-150',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          id={listId}
          role="listbox"
          className={cn(
            'absolute z-50 mt-1.5 min-w-[11rem] w-full max-h-64 overflow-y-auto rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-lg',
            align === 'end' ? 'end-0' : 'start-0'
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-xs transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-stone-100 dark:bg-zinc-800 font-semibold text-stone-900 dark:text-stone-50'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                )}
              >
                <span className="truncate">
                  {opt.label}
                  {opt.hint && (
                    <span className="ms-1.5 text-stone-400 dark:text-stone-500 font-normal">
                      {opt.hint}
                    </span>
                  )}
                </span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
