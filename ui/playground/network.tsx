import { useState } from 'react';
import { useLimiLocale, Button, DotGlobe, Sparkline } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

const hiddenParts: string[] = [];

export default function Network({ hidden = hiddenParts }: { hidden?: string[] }) {
  const { localize } = useLimiLocale();
  const nodes = [
    { name: localize("上海", "Shanghai"), code: 'SHA', longitude: 121, latency: [19, 17, 20, 16, 17, 19, 14, 16, 13, 15, 12] },
    { name: localize("东京", "Tokyo"), code: 'NRT', longitude: 140, latency: [28, 24, 30, 26, 29, 24, 22, 27, 26, 29, 24] },
    { name: localize("新加坡", "Singapore"), code: 'SIN', longitude: 104, latency: [40, 43, 39, 38, 44, 45, 42, 46, 41, 39, 42] },
    { name: localize("伦敦", "London"), code: 'LHR', longitude: 0, latency: [96, 88, 94, 87, 89, 84, 90, 92, 86, 84, 86] },
  ];
  const [focus, setFocus] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const globe = !hidden.includes('DotGlobe');
  const trends = !hidden.includes('Sparkline');
  const muted = 'var(--limi-fg-muted)';

  return <div style={{ fontSize: 13, color: 'var(--limi-fg)', fontVariantNumeric: 'tabular-nums' }}>
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 32 }}>
      <strong style={{ fontSize: 18, marginRight: 'auto' }}>{localize("全球节点", "Global network")}</strong>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--limi-positive)', fontSize: 12 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
        {localize("全部在线", "All online")}
      </span>
      {globe && <Button variant="ghost" size="sm" aria-label={paused ? localize("继续旋转", "Resume rotation") : localize("暂停旋转", "Pause rotation")}
        style={{ width: 32, padding: 0 }} onClick={() => { setFocus(null); setPaused(!paused); }}>
        <Icon name={paused ? 'play' : 'pause'} size={15} />
      </Button>}
    </div>
    {globe && <DotGlobe key={focus ?? 'auto'} label={localize("全球节点分布", "Global nodes")} variant="sphere" speed={.55} height={252} interactive
      longitude={focus ?? 110} paused={paused} />}
    <div style={{ display: 'flex', justifyContent: 'space-between', color: muted, fontSize: 12, padding: '10px 8px' }}>
      <span>{localize("节点位置", "Node locations")}</span><span>{localize("网络延迟", "Latency")}</span>
    </div>
    {nodes.map(({ name, code, longitude, latency }) => {
      const content = <>
        <span style={{ fontWeight: 500 }}>{name}</span>
        <span style={{ opacity: .7, font: '11px ui-monospace, monospace', marginRight: 'auto' }}>{code}</span>
        {trends && <span style={{ width: '26%', maxWidth: 94 }}>
          <Sparkline values={latency} label={name + localize("延迟趋势", "Latency trend")} height={22}
            color={focus === longitude ? 'currentColor' : 'var(--limi-chart-jade)'} />
        </span>}
        <span style={{ width: 52, textAlign: 'right' }}>{latency[latency.length - 1]} ms</span>
      </>;
      const style = { display: 'flex', width: '100%', gap: 10, padding: '0 8px', fontSize: 13,
        height: 43, alignItems: 'center', fontWeight: 400 };
      return <div key={code} style={{ borderTop: '1px solid var(--limi-border-divider)' }}>
        {globe ? <Button variant="ghost" style={style}
          aria-pressed={focus === longitude} onClick={() => {
            setFocus(focus === longitude ? null : longitude);
            setPaused(focus !== longitude);
          }}>{content}</Button> : <div style={style}>{content}</div>}
      </div>;
    })}
  </div>;
}
