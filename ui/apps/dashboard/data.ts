import { isEnglish, siteLocale, siteText } from '../../language';
import type { IconName } from '@/components/ui/icons';

export type PageId = 'usage' | 'growth' | 'revenue';
export const pages = [
  {
    id: 'usage',
    title: siteText("模型用量", "Model usage"),
    icon: 'pulse',
    description: siteText("跟踪请求、Token 消耗、响应速度和成功率，定位不同模型的使用高峰。", "Compare traffic, tokens, latency and success rates to find peak demand."),
  },
  {
    id: 'growth',
    title: siteText("增长转化", "Conversion"),
    icon: 'users',
    description: siteText("按获客渠道跟踪访问、注册、激活和首次付费，找出流失最多的阶段。", "Track visits through signup, activation and purchase to spot drop-offs."),
  },
  {
    id: 'revenue',
    title: siteText("订阅收入", "Subscriptions"),
    icon: 'wallet',
    description: siteText("按订阅方案核对新购、续费和退款，比较不同方案的净收入。", "Review sales, renewals and refunds by plan to compare net revenue."),
  },
] as const;
export function isPage(id: string): id is PageId {
  return pages.some((p) => p.id === id);
}
type Metric = { name: string; unit: string; icon: IconName; color: string; lower?: boolean; help: string };
type Config = { group: string; names: string[]; metrics: Metric[] };
export const colors = ['indigo', 'jade', 'amber', 'rose', 'sky', 'violet'].map(
  (c) => 'var(--limi-chart-' + c + ')',
);
export const configs: Record<PageId, Config> = {
  usage: {
    group: siteText("模型", "Model"),
    names: ['Limi Pro', 'Limi Flash', 'Vision', 'Embedding'],
    metrics: [
      {
        name: siteText("请求量", "Requests"),
        unit: siteText("次", "requests"),
        icon: 'pulse',
        color: colors[0],
        help: siteText("期间内发出的全部请求，含失败请求。", "All requests in the period, including failures."),
      },
      { name: siteText("Token 消耗", "Tokens"), unit: '', icon: 'coins', color: colors[1], help: siteText("输入与输出的 Token 总量。", "Total input and output tokens.") },
      {
        name: siteText("平均延迟", "Avg. latency"),
        unit: 'ms',
        icon: 'gauge',
        color: colors[2],
        lower: true,
        help: siteText("全部请求的耗时之和除以总请求量。", "Total request duration divided by total requests."),
      },
      {
        name: siteText("成功率", "Success rate"),
        unit: '%',
        icon: 'target',
        color: colors[4],
        help: siteText("成功返回的请求占总请求量的百分比。", "Percentage of requests that succeeded."),
      },
    ],
  },
  growth: {
    group: siteText("渠道", "Channel"),
    names: [siteText("自然搜索", "Organic"), siteText("内容推荐", "Referrals"), siteText("社群分享", "Community"), siteText("合作推广", "Partners")],
    metrics: [
      {
        name: siteText("访问人数", "Visitors"),
        unit: siteText("人", "people"),
        icon: 'users',
        color: colors[1],
        help: siteText("按首次访问日与首次来源归因，每人只计一次。", "Each visitor counts once, attributed to their first visit and source."),
      },
      { name: siteText("注册人数", "Signups"), unit: siteText("人", "people"), icon: 'plus', color: colors[0], help: siteText("本批访客中完成注册的用户。", "Visitors in this cohort who signed up.") },
      {
        name: siteText("激活人数", "Activated"),
        unit: siteText("人", "people"),
        icon: 'target',
        color: colors[5],
        help: siteText("注册后成功生成过内容的用户。", "People who generated content after signup."),
      },
      { name: siteText("首次付费", "First purchase"), unit: siteText("人", "people"), icon: 'wallet', color: colors[2], help: siteText("激活后首次购买订阅的用户。", "Activated users making their first subscription purchase.") },
    ],
  },
  revenue: {
    group: siteText("方案", "Plan"),
    names: [siteText("个人版", "Personal"), siteText("专业版", "Pro"), siteText("团队版", "Team"), siteText("企业版", "Enterprise")],
    metrics: [
      {
        name: siteText("净收入", "Net revenue"),
        unit: siteText("元", "CNY"),
        icon: 'wallet',
        color: colors[2],
        help: siteText("新购和续费实收合计，减去当日退款。", "Sales and renewals less refunds for the day."),
      },
      {
        name: siteText("新购订单", "New orders"),
        unit: siteText("单", "orders"),
        icon: 'receipt',
        color: colors[0],
        help: siteText("当日成功支付的首次订阅订单，退款单独列示。", "First subscriptions paid that day. Refunds are reported separately."),
      },
      { name: siteText("续费订单", "Renewals"), unit: siteText("单", "orders"), icon: 'retry', color: colors[1], help: siteText("当日成功续订的订单数。", "Successful renewals that day.") },
      {
        name: siteText("退款金额", "Refunds"),
        unit: siteText("元", "CNY"),
        icon: 'compare',
        color: colors[3],
        lower: true,
        help: siteText("按退款处理日统计的实际退款金额。", "Refunds by processing date."),
      },
    ],
  },
};
export type RecordRow = { day: string; group: number; values: number[] };
// 固定参考日和序列，确保离线打开、切换周期、导出后的数据可以复核。
const noise = (d: number, g: number, seed: number) => {
  const a = Math.sin(d * 12.91 + g * 34.71 + seed * 73.77) * 43758.5453;
  return a - Math.floor(a);
};
export function records(id: PageId): RecordRow[] {
  return Array.from({ length: 60 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 5, 30 - i));
    const d = 60 - i;
    return configs[id].names.map((_, g) => {
      const r = (seed: number) => noise(d, g, seed + (id === 'usage' ? 0 : id === 'growth' ? 10 : 20));
      const day = date.toISOString().slice(0, 10);
      const row = (...values: number[]) => ({ day, group: g, values });
      if (id === 'growth') {
        // 推荐活动分批上线，投放高峰后逐日回落。
        const campaign = [16, 29, 39, 53].reduce((sum, start) => sum + Math.exp(-Math.abs(d - start) / 2.3), 0);
        const mix = (0.74 + d * 0.006 + campaign * [0.16, 0.9, 0.48, 1.08][g]) * (0.83 + r(0) * 0.34);
        const visits = Math.round(mix * [2235, 1580, 1295, 770][g]);
        const signup = Math.round(visits * (0.32 + 0.05 * g + 0.17 * r(6)));
        const activation = Math.round(signup * (0.48 + 0.28 * r(7)));
        return row(visits, signup, activation, Math.round(activation * (0.18 + 0.18 * r(4))));
      }
      if (id === 'revenue') {
        const dateOfMonth = date.getUTCDate();
        const cycle = [1, 10, 20, 28].reduce(
          (sum, start) => sum + Math.exp(-Math.abs(dateOfMonth - start) / 1.3),
          0,
        );
        const base = (0.9 + d * 0.004) * [274, 152, 43, 9][g];
        const renewals = Math.round(base * (0.32 + cycle * 0.58 + r(5) * 0.21));
        const orders = renewals + Math.round(base * (0.36 + r(0) * 0.29));
        const price = [29, 79, 199, 599][g];
        const refunds = Math.floor(orders * (0.005 + r(4) * 0.044)) * price;
        return row(orders * price - refunds, orders - renewals, renewals, refunds);
      }
      const level =
        (0.82 + d * 0.006 + Math.sin(d * 0.62) * 0.09 + Math.sin(d * 0.25) * 0.07 + r(1) * 0.2) *
        ([0, 6].includes(date.getUTCDay()) ? 0.77 : 1);
      const mix = level * (0.72 + r(0) * 0.54);
      const calls = Math.round(mix * [18216, 12670, 6740, 3920][g]);
      const ms = Math.round([427, 187, 520, 124][g] * (0.78 + r(3) * 0.45));
      const success = calls - Math.round(calls * (0.001 + r(5) * 0.012));
      return row(calls, Math.round(calls * (64 + r(2) * 105)), calls * ms, success);
    });
  })
    .reverse()
    .flat();
}
export function summarize(id: PageId, rows: RecordRow[]) {
  const sums = configs[id].metrics.map((_, i) => rows.reduce((total, r) => total + r.values[i], 0));
  if (id === 'usage' && sums[0]) {
    sums[2] /= sums[0];
    sums[3] = (sums[3] / sums[0]) * 100;
  }
  return sums;
}
export function daily(id: PageId, rows: RecordRow[]) {
  const buckets = new Map<string, RecordRow[]>();
  for (const row of rows) {
    if (!buckets.has(row.day)) buckets.set(row.day, []);
    buckets.get(row.day)!.push(row);
  }
  return Array.from(buckets, ([day, items]) => ({ day, items, values: summarize(id, items) }));
}
export function heatRows(rows: RecordRow[]) {
  const cells = Array.from({ length: 7 }, () => Array(12).fill(0) as number[]);
  const weights = [3, 2, 1, 3, 9, 15, 11, 14, 15, 12, 10, 5];
  for (const { day, values } of rows) {
    const weekday = (new Date(day).getUTCDay() + 6) % 7;
    let used = 0;
    weights.forEach((w, i) => {
      const n = i === weights.length - 1 ? values[0] - used : Math.floor((values[0] * w) / 100);
      cells[weekday][i] += n;
      used += n;
    });
  }
  return cells.map((values, i) => ({ label: isEnglish ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] : '周' + '一二三四五六日'[i], values }));
}
export function readout(v: number, unit: string, short = false) {
  const scales: [number, string][] = isEnglish
    ? [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']]
    : [[1e8, '亿'], [1e4, '万']];
  const [divisor, suffix] = (short && scales.find(([factor]) => v >= factor)) || [1, ''];
  const fixed = unit === '%' || divisor > 1 ? 2 : unit === 'ms' ? 1 : 0;
  const text = (v / divisor).toLocaleString(siteLocale, {
    minimumFractionDigits: fixed,
    maximumFractionDigits: fixed,
  });
  return (
    (unit === siteText("元", "CNY") ? '¥' : '') +
    text +
    suffix +
    (unit === '%' ? '%' : unit === 'ms' ? ' ms' : '')
  );
}
export function csv(id: PageId, rows: RecordRow[]) {
  const { metrics, group, names } = configs[id];
  const fields = [siteText("日期", "Date"), group, ...metrics.map((m) => m.name + (m.unit ? ' (' + m.unit + ')' : ''))];
  return (
    '\ufeff' +
    [fields, ...rows.map((r) => [r.day, names[r.group], ...summarize(id, [r]).map((n) => +n.toFixed(6))])]
      .map((row) => row.join(','))
      .join('\r\n')
  );
}
