import { useEffect, useState } from 'react';
import { useLimiLocale, Button, Toolbar, type ButtonStyle } from '@/components/ui';

export default function Buttons() {
  const english = useLimiLocale().locale === 'en-US';
  const buttons: { label: string; variant: ButtonStyle['variant']; disabled?: boolean }[] = [
    { label: (english ? "Primary" : "主要"), variant: 'primary' },
    { label: (english ? "Secondary" : "次要"), variant: 'secondary' },
    { label: (english ? "Disabled" : "禁用"), variant: 'primary', disabled: true },
    { label: (english ? "Soft" : "柔和"), variant: 'soft' },
    { label: (english ? "Text" : "文字"), variant: 'ghost' },
    { label: (english ? "Danger" : "危险"), variant: 'danger' },
  ];
  const [loading, setLoading] = useState<number | null>(null);

  useEffect(() => {
    if (loading === null) return;
    const timer = setTimeout(() => setLoading(null), 1100);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Toolbar style={{
      display: 'grid', gap: 12,
      width: english ? 'min(100%, 18rem)' : 'min(100%, 15.75rem)',
      gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${english ? 7.125 : 4.625}rem), 1fr))`,
    }}>
      {buttons.map(({ label, variant, disabled }, index) => (
        <Button key={index} variant={variant} disabled={disabled}
          loading={loading === index} onClick={() => setLoading(index)}
          style={{ paddingInline: 6 }}>
          {label}
        </Button>
      ))}
    </Toolbar>
  );
}
