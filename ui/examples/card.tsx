import { useState } from 'react';
import { useLimiLocale, Badge, Button, Card } from '@/components/ui';

export default function ModelCard() {
  const { localize } = useLimiLocale();
  const [expanded, setExpanded] = useState(false);

  return (
    <Card as="article" variant="promo" style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <strong>DeepSeek V3</strong>
        <Badge tone="info">{localize("文本", "Text")}</Badge>
      </div>
      <p style={{ color: 'var(--limi-fg-muted)', fontSize: 14, margin: '8px 0' }}>
        {localize("对话生成与代码补全", "Chat and code completion")}
      </p>
      <Button size="sm" variant="secondary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? localize("收起", "Collapse") : localize("查看接口", "View API")}
      </Button>
      {expanded && <code style={{ display: 'block', marginTop: 12, overflowWrap: 'anywhere' }}>/v1/chat/completions</code>}
    </Card>
  );
}
