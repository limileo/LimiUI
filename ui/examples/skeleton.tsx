import { useLimiLocale, Skeleton } from '@/components/ui';

export default function SkeletonDemo() {
  const { localize } = useLimiLocale();
  return (
    <div role="status" aria-label={localize("正在加载用户资料", "Loading profile")}
      style={{ display: 'flex', alignItems: 'center', gap: 12, width: 'min(100%, 248px)' }}>
      <Skeleton circle width={42} />
      <div style={{ flex: 1, display: 'grid', gap: 10 }}>
        <Skeleton width="55%" height={14} />
        <Skeleton height={12} />
      </div>
    </div>
  );
}
