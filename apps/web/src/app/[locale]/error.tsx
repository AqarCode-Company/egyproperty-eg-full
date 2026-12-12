'use client';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center space-y-4">
      <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
        Unable to load property view
      </h2>
      <p className="text-sm text-stone-600 dark:text-stone-400">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-stone-900 dark:bg-amber-600 px-5 py-2.5 text-sm font-medium text-white dark:text-zinc-950 cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
