import { useState } from 'react';
import { useLimiLocale, InsightCard } from '@/components/ui';

export default function InsightCardExample() {
  const { localize } = useLimiLocale();
  const [details, toggle] = useState(false);
  return (
    <InsightCard
      label={localize("平均响应时间", "Avg. response time")}
      value="246 ms"
      comparison={localize("较前 7 天", "vs. prior week")}
      lowerIsBetter
      change={-18}
      trend={[340, 290, 281, 235, 268, 241, 246]}
      note={details ? localize("上期 300 ms，本期 246 ms，减少 54 ms。", "Down 54 ms, from 300 ms to 246 ms.") : localize("两期均按请求量加权，点击右上角核对。", "Weighted by requests. Check the source above.")}
      onDetails={() => toggle(!details)}
    />
  );
}
