import { siteText } from '../../language';
import { useMemo, useState } from 'react';
import {
  Button,
  InsightCard,
  Select,
  SegmentedControl,
  LineChart,
  SuggestionBanner,
  Drawer,
  Table,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { configs, records, daily, summarize, csv, readout, type RecordRow } from '../dashboard/data';
import { download } from './save';

const { names, metrics } = configs.usage;
const periods = [7, 14, 30].map((n) => ({ label: n + siteText(" 天", " days"), value: String(n) }));
export function Analytics() {
  const data = useMemo(() => records('usage'), []);
  const [period, range] = useState('14');
  const [group, filter] = useState('all');
  const [metric, pick] = useState(0);
  const [day, inspect] = useState<number>();
  const [hide, dismiss] = useState(false);
  const [applied, apply] = useState(false);
  const days = Number(period);
  const all = daily(
    'usage',
    data.filter((row) => group === 'all' || row.group === Number(group)),
  );
  const recent = all.slice(-days),
    past = all.slice(-days * 2, -days);
  const rows = recent.flatMap((r) => r.items);
  const now = summarize('usage', rows),
    before = summarize(
      'usage',
      past.flatMap((r) => r.items),
    );
  const info = metrics[metric];
  const fmt = (n: number) => readout(n, info.unit);
  const values = recent.map((r) => r.values[metric]);
  const peak = values.indexOf(Math.max(...values));
  const item = recent[peak];
  const focused = day == null ? undefined : recent[day];
  const total = now[metric];
  const max = item.values[metric];
  const mean = metric < 2 ? total / days : total;
  const comparison = siteText("较前 ", "vs. prior ") + days + siteText(" 天", " days");
  function reset() {
    inspect(undefined);
    dismiss(false);
    apply(false);
  }
  function choose(i: number) {
    pick(i);
    reset();
  }
  function breakdown(list: RecordRow[]) {
    return (
      <Table>
        <thead>
          <tr>
            <th>{siteText("模型", "Model")}</th>
            <th>{siteText("请求量", "Requests")}</th>
            <th>Token</th>
            <th>{siteText("延迟", "Latency")}</th>
            <th>{siteText("成功率", "Success rate")}</th>
          </tr>
        </thead>
        <tbody>
          {names.map((name, i) => {
            const bucket = list.filter((r) => r.group === i);
            if (!bucket.length) return null;
            return (
              <tr key={name}>
                <td>{name}</td>
                {summarize('usage', bucket).map((v, j) => (
                  <td key={j}>{readout(v, metrics[j].unit)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </Table>
    );
  }
  return (
    <>
      <header className="wf-top wf-analytics">
        <div>
          <small>
            {siteText("模型服务　/", "Model services /")}　{recent[0].day} {siteText("至", "to")} {recent[days - 1].day}
          </small>
          <h1>{siteText("智能分析", "Insights")}</h1>
        </div>
        <div className="wf-actions">
          <div className="wf-select">
            <Select
              aria-label={siteText("筛选模型", "Filter models")}
              value={group}
              onChange={(e) => {
                filter(e.target.value);
                reset();
              }}
            >
              <option value="all">{siteText("全部模型", "All models")}</option>
              {names.map((s, i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <SegmentedControl
            label={siteText("分析周期", "Period")}
            value={period}
            onChange={(p) => {
              range(p);
              reset();
            }}
            options={periods}
          />
          <Button onClick={() => download(siteText("模型明细-", "models-") + period + siteText("天.csv", "-days.csv"), csv('usage', rows), 'text/csv')}>
            <Icon name="download" size={16} />
            {siteText("导出 CSV", "Export CSV")}
          </Button>
        </div>
      </header>
      <div className="wf-stats">
        {metrics.map((m, i) => (
          <div key={i} data-active={i === metric}>
            <InsightCard
              label={m.name}
              value={readout(now[i], m.unit, true)}
              change={before[i] ? 100 * (now[i] / before[i] - 1) : undefined}
              lowerIsBetter={m.lower}
              color={m.color}
              trend={recent.map((d) => d.values[i])}
              comparison={comparison}
              note={siteText("上期 ", "Previous ") + readout(before[i], m.unit, true)}
              onDetails={() => {
                choose(i);
                inspect(days - 1);
              }}
            />
          </div>
        ))}
      </div>
      <div className="wf-grid">
        <section className="wf-paper squircle">
          <div className="wf-row">
            <h2>{info.name}{siteText("趋势", " trend")}</h2>
            <div className="wf-select">
              <Select aria-label={siteText("查看指标", "View metric")} value={String(metric)} onChange={(e) => choose(+e.target.value)}>
                {metrics.map((m, i) => (
                  <option key={i} value={i}>
                    {m.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <LineChart
            label={info.name + siteText("趋势", " trend")}
            labels={recent.map((d) => d.day.slice(5))}
            height={235}
            formatValue={fmt}
            onSelect={inspect}
            series={[
              { name: siteText("本期", "Current"), values, color: info.color },
              ...(applied
                ? [
                    {
                      name: siteText("上期", "Previous"),
                      values: past.map((d) => d.values[metric]),
                      dashed: true,
                      color: 'var(--limi-fg-muted)',
                    },
                  ]
                : []),
            ]}
          />
          <small>
            {siteText("选择数据点查看当天明细。", "Select a point to see daily data. ")}
            {applied ? siteText("虚线按周期内的第几天对齐，起点为 ", "The dashed line starts on ") + past[0].day + siteText('。', '.') : info.help}
          </small>
        </section>
        <aside className="wf-stack">
          <section className="wf-paper squircle">
            <h2>
              <Icon name="trend" size={18} />
              {siteText("数据解读", "Insights")}
            </h2>
            <p>
              {siteText(`${item.day.slice(5)} 的${info.name}最高，达到`, `${info.name} peaked on ${item.day.slice(5)} at`)} <strong>{fmt(max)}</strong>{siteText('。', '. ')}
              {metric < 2 ? siteText("本期日均", "Daily average") : siteText("本期整体", "Overall value")}{siteText("为", " was ")} {fmt(mean)}{siteText("，峰值高出", ", a difference of ")}{' '}
              {mean ? ((max / mean - 1) * 100).toFixed(1) : '—'}%{siteText('。', '.')}
            </p>
            <Button variant="soft" size="sm" onClick={() => inspect(peak)}>
              {siteText("查看峰值当天", "View peak day")} <Icon name="arrow" size={14} />
            </Button>
          </section>
          {!hide ? (
            <SuggestionBanner
              title={siteText("叠加前一周期曲线", "Compare previous period")}
              description={siteText("对照 ", "Compare ") + past[0].day + siteText(" 至 ", " to ") + past[days - 1].day + siteText("，检查峰值是否重复出现。", " to check for recurring peaks.")}
              applied={applied}
              onApply={() => apply(true)}
              onUndo={() => apply(false)}
              onDismiss={() => dismiss(true)}
              compact
            />
          ) : (
            <Button size="sm" variant="secondary" onClick={() => dismiss(false)}>
              {siteText("重新显示建议", "Show suggestion")}
            </Button>
          )}
        </aside>
      </div>
      <section className="wf-paper squircle">
        <div className="wf-row">
          <h2>{siteText("模型明细", "Models")}</h2>
          <small>{rows.length} {siteText("条日记录", " daily records")}</small>
        </div>
        {breakdown(rows)}
      </section>
      <Drawer
        title={(focused?.day || '') + ' · ' + info.name}
        open={!!focused}
        onClose={() => inspect(undefined)}
      >
        {focused && day != null && (
          <div className="wf-stack">
            <p>{info.help}</p>
            <InsightCard
              label={info.name}
              value={fmt(focused.values[metric])}
              note={siteText("上期对应日 ", "Previous date ") + past[day].day + ' · ' + fmt(past[day].values[metric])}
            />
            {breakdown(focused.items)}
            <div className="wf-row">
              <Button variant="secondary" disabled={day === 0} onClick={() => inspect(day - 1)}>
                {siteText("上一天", "Previous day")}
              </Button>
              <Button variant="secondary" disabled={day === days - 1} onClick={() => inspect(day + 1)}>
                {siteText("下一天", "Next day")}
              </Button>
            </div>
            <Button onClick={() => download(focused.day + '.csv', csv('usage', focused.items), 'text/csv')}>
              {siteText("导出当天明细", "Export day")}
            </Button>
          </div>
        )}
      </Drawer>
    </>
  );
}
