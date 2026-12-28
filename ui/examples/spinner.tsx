import { useLimiLocale, Spinner } from '@/components/ui';

export default function SpinnerDemo() {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
      <Spinner label={localize("正在同步", "Syncing")} style={{ color: 'var(--limi-ai-running)' }} />
      <span aria-hidden>{localize("正在同步…", "Syncing…")}</span>
    </div>
  );
}
