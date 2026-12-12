export function SkeletonCard({ aspect = '4/3' }: { aspect?: '4/3' | '16/10' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
      <div
        className={`${
          aspect === '16/10' ? 'aspect-[16/10]' : 'aspect-[4/3]'
        } w-full bg-stone-200 dark:bg-zinc-800`}
      />
      <div className="p-5 space-y-3">
        <div className="h-3 w-1/3 rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="h-5 w-3/4 rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="h-4 w-full rounded bg-stone-100 dark:bg-zinc-800/60" />
        <div className="pt-3 border-t border-stone-100 dark:border-zinc-800 flex justify-between">
          <div className="h-3 w-1/2 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-3 w-12 rounded bg-stone-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonStatStrip({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3 animate-pulse"
        >
          <div className="h-3 w-28 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-7 w-24 rounded bg-stone-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonListRow({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center justify-between gap-4 animate-pulse"
        >
          <div className="space-y-2 flex-1">
            <div className="h-4 w-44 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-3 w-64 max-w-full rounded bg-stone-100 dark:bg-zinc-800/70" />
          </div>
          <div className="h-7 w-24 rounded-md bg-stone-200 dark:bg-zinc-800 shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
      <div className="border-b border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950 px-5 py-3 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3 flex-1 rounded bg-stone-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="divide-y divide-stone-100 dark:divide-zinc-800">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-5 py-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className={`h-3.5 flex-1 rounded ${
                  c === 0 ? 'bg-stone-200 dark:bg-zinc-800' : 'bg-stone-100 dark:bg-zinc-800/70'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-8 animate-pulse">
      <div className="h-4 w-40 rounded bg-stone-200 dark:bg-zinc-800" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[16/10] w-full rounded-xl bg-stone-200 dark:bg-zinc-800" />
          <div className="grid grid-cols-3 gap-3">
            <div className="aspect-[16/10] rounded-lg bg-stone-200 dark:bg-zinc-800" />
            <div className="aspect-[16/10] rounded-lg bg-stone-200 dark:bg-zinc-800" />
            <div className="aspect-[16/10] rounded-lg bg-stone-200 dark:bg-zinc-800" />
          </div>
          <div className="space-y-3">
            <div className="h-3 w-48 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-8 w-3/4 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-6 w-40 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-4 w-full rounded bg-stone-100 dark:bg-zinc-800/70" />
            <div className="h-4 w-5/6 rounded bg-stone-100 dark:bg-zinc-800/70" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
            <div className="h-5 w-48 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-10 w-full rounded-lg bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full rounded-lg bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full rounded-lg bg-stone-100 dark:bg-zinc-800" />
            <div className="h-24 w-full rounded-lg bg-stone-100 dark:bg-zinc-800" />
            <div className="h-10 w-full rounded-lg bg-stone-200 dark:bg-zinc-700" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonWebShell() {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 animate-pulse">
      <div className="h-16 border-b border-stone-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950 px-6 flex items-center justify-between">
        <div className="h-5 w-32 rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="hidden md:flex gap-6">
          <div className="h-3.5 w-16 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-3.5 w-16 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-3.5 w-16 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-3.5 w-16 rounded bg-stone-200 dark:bg-zinc-800" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-stone-200 dark:bg-zinc-800" />
      </div>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 space-y-5 py-2">
            <div className="h-3 w-48 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-12 w-full rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-12 w-4/5 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-4 w-full rounded bg-stone-100 dark:bg-zinc-800/70" />
            <div className="h-16 w-full rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800" />
          </div>
          <div className="lg:col-span-6 min-h-[340px] rounded-xl bg-stone-200 dark:bg-zinc-800" />
        </div>
        <SkeletonStatStrip />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    </div>
  );
}

export function SkeletonAdminShell() {
  return (
    <div className="min-h-screen flex bg-stone-50 dark:bg-zinc-950 animate-pulse">
      <div className="hidden lg:block w-64 shrink-0 border-e border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <div className="h-6 w-32 rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="space-y-2 pt-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-9 w-full rounded-lg bg-stone-100 dark:bg-zinc-800" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-6 w-48 rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-9 w-32 rounded-lg bg-stone-200 dark:bg-zinc-800" />
        </div>
        <SkeletonStatStrip />
        <SkeletonTable rows={6} cols={5} />
      </div>
    </div>
  );
}
