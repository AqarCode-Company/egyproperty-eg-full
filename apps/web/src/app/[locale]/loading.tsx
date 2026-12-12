import { SkeletonCard, SkeletonStatStrip } from '@egy-property/ui';

export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <SkeletonStatStrip />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}
