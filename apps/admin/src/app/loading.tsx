import { SkeletonStatStrip, SkeletonTable } from '@egy-property/ui';

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-7 w-56 rounded bg-stone-200 dark:bg-zinc-800 animate-pulse" />
      <SkeletonStatStrip />
      <SkeletonTable rows={6} cols={5} />
    </div>
  );
}
