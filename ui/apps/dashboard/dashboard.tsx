'use client';
import { siteText } from '../../language';

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  AreaChart,
  BarChart,
  Button,
  Dialog,
  DonutChart,
  Drawer,
  FunnelChart,
  Heatmap,
  LineChart,
  Pagination,
  RankChart,
  ScatterChart,
  SegmentedControl,
  Select,
  SidebarLayout,
  Sparkline,
  Table,
} from '@/components/ui';
import { Icon, type IconName } from '@/components/ui/icons';
import { BrandLogo } from '../mark';
import { colors, configs, csv, daily, heatRows, pages, readout, records, summarize, type PageId } from './data';

type Props = {
  page: PageId;
  dark?: boolean;
  toggleTheme?: () => void;
  showcase?: boolean;
  standalone?: boolean;
};
function Panel({
  title,
  caption,
  right,
  children,
}: {
  title: string;
  caption?: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="db-panel squircle">
      <div className="db-row">
        <h2>{title}</h2>
        {right}
      </div>
      {caption && <p className="db-caption">{caption}</p>}
      {children}
    </section>
  );
}
const sections: [IconName, string][] = [
  ['dashboard', siteText("关键指标", "Key metrics")],
  ['bars', siteText("趋势分析", "Trends")],
  ['table', siteText("每日明细", "Daily data")],
];
function download(text: string, file: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.download = file + '.csv';
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function delta(now: number, was: number) {
  if (!was) return now ? siteText("新增", "New") : siteText("持平", "No change");
  const change = (now / was - 1) * 100;
  return Math.abs(change) < 0.05 ? siteText("持平", "No change") : (change > 0 ? '↗ ' : '↘ ') + Math.abs(change).toFixed(1) + '%';
}
function dates(first: string, last: string) {
  return first.replaceAll('-', '.') + ' – ' + last.slice(5).replace('-', '.');
}
export function Dashboard({ page, dark, toggleTheme, showcase, standalone }: Props) {
  const config = configs[page];
  const { group, names, metrics } = config;
  const allGroups = siteText('全部' + group, { usage: 'All models', revenue: 'All plans', growth: 'All channels' }[page]);
  const info = pages.find((item) => item.id === page)!;
  const scroll = useRef<HTMLDivElement>(null);
  const [menu, openMenu] = useState(false);
  const [smallRail, collapse] = useState(false);
  const [help, explain] = useState(false);
  const [period, range] = useState('30');
  const [filter, setFilter] = useState('all');
  const [metric, choose] = useState(0);
  const [tablePage, paginate] = useState(1);
  const [detail, inspect] = useState<number>();
  const [sort, order] = useState({ key: -1, desc: true });
  const [mode, setMode] = useState(page === 'revenue' ? 'split' : 'compare');
  const size = Number(period);
  const source = useMemo(() => records(page), [page]);
  const days = useMemo(
    () =>
      daily(
        page,
        source.filter((r) => filter === 'all' || r.group === Number(filter)),
      ),
    [page, source, filter],
  );
  const daysNow = days.slice(-size),
    before = days.slice(-2 * size, -size);
  const rows = daysNow.flatMap((d) => d.items);
  const totals = summarize(page, rows),
    prev = summarize(
      page,
      before.flatMap((d) => d.items),
    );
  const active = metrics[metric];
  const labels = daysNow.map((d) => d.day.slice(5).replace('-', '/'));
  const extent = dates(daysNow[0].day, daysNow[size - 1].day);
  const list = names
    .map((label, i) => ({ label, color: colors[i], i }))
    .filter((d) => filter === 'all' || d.i === Number(filter));
  const byGroup = (m: number) =>
    list.map((d) => ({
      ...d,
      value: summarize(
        page,
        rows.filter((r) => r.group === d.i),
      )[m],
    }));
  const changeFilter = (next: string) => {
    setFilter(next);
    paginate(1);
    inspect(undefined);
  };
  const byDate = daysNow
    .map((row, i) => ({ ...row, i }))
    .sort(
      (a, b) => (sort.desc ? -1 : 1) * (sort.key === -1 ? a.i - b.i : a.values[sort.key] - b.values[sort.key]),
    );
  const current = detail == null ? undefined : daysNow[detail];
  const price = page === 'revenue';
  const usage = page === 'usage';
  const rate = (m: number) => readout(totals[m], metrics[m].unit, true);
  const series =
    mode === 'split' && price
      ? list.map(({ i, label, color }) => ({
          name: label,
          color,
          values: daysNow.map((d) => d.items.find((r) => r.group === i)!.values[metric]),
        }))
      : [
          { name: siteText("本周期", "Current"), color: active.color, values: daysNow.map((d) => d.values[metric]) },
          {
            name: siteText("上周期", "Previous"),
            color: 'var(--limi-fg-muted)',
            values: before.map((d) => d.values[metric]),
            dashed: !price,
          },
        ];
  const common = {
    labels,
    series,
    label: active.name + siteText("按日趋势", " daily trend"),
    height: 208,
    onSelect: inspect,
    formatValue: (value: number) => readout(value, active.unit, true),
  };
  function jump(i: number) {
    openMenu(false);
    const node = scroll.current?.querySelectorAll<HTMLElement>('[data-section]')[i];
    if (node && scroll.current) {
      const host = scroll.current;
      host.scrollTo({
        top:
          i === 0
            ? 0
            : node.getBoundingClientRect().top - host.getBoundingClientRect().top + host.scrollTop - 18,
        behavior:
          matchMedia('(prefers-reduced-motion: reduce)').matches || host.closest('[data-motion=reduced]')
            ? 'auto'
            : 'smooth',
      });
    }
  }
  const nav = (
    <div className="db-nav">
      <small>{siteText("数据看板", "Dashboard")}</small>
      {pages.map((p) => (
        <a
          key={p.id}
          className="db-link squircle"
          aria-current={page === p.id ? 'page' : undefined}
          href={(standalone ? '#' : '#templates/') + p.id}
          onClick={() => openMenu(false)}
        >
          <Icon name={p.icon} animated />
          {p.title}
        </a>
      ))}
      <small>{siteText("本页导航", "On this page")}</small>
      {sections.map(([icon, label], i) => (
        <button type="button" className="db-link squircle" key={i} onClick={() => jump(i)}>
          <Icon name={icon} animated />
          {label}
        </button>
      ))}
      <div className="db-bottom">
        <button
          type="button"
          className="db-link squircle"
          onClick={() => {
            openMenu(false);
            explain(true);
          }}
        >
          <Icon name="book" animated />
          {siteText("指标说明", "Metric definitions")}
        </button>
        {!standalone && (
          <a className="db-link squircle" href="#templates">
            <Icon name="grid" animated />
            {siteText("返回应用模板", "Back to templates")}
          </a>
        )}
      </div>
    </div>
  );
  const sideTitle = usage ? siteText("请求分布", "Request mix") : price ? siteText("收入份额", "Revenue share") : siteText("转化漏斗", "Conversion funnel");
  const datesTitle = price ? siteText("收入走势", "Revenue trend") : usage ? siteText("调用趋势", "Request trend") : siteText("获客趋势", "Acquisition trend");
  const slice = byGroup(0);
  const categoryCard = (
    <Panel
      title={sideTitle}
      caption={page === 'growth' ? siteText("各阶段人数与访问人数的比值", "Share of visitors reaching each stage") : siteText(`按${group}统计本周期${metrics[0].name}`, `${metrics[0].name} by ${group.toLowerCase()}`)}
    >
      {page === 'growth' ? (
        <FunnelChart
          label={siteText("获客转化", "Acquisition")}
          data={totals.map((value, i) => ({
            label: [siteText("访问", "Visits"), siteText("注册", "Signups"), siteText("激活", "Active"), siteText("付费", "Paid")][i],
            value,
            color: metrics[i].color,
          }))}
          onSelect={choose}
        />
      ) : (
        <DonutChart
          key={filter}
          label={sideTitle}
          data={slice}
          centerLabel={metrics[0].name}
          innerRadius={0.73}
          formatValue={(value) => readout(value, metrics[0].unit, true)}
        />
      )}
    </Panel>
  );
  const rankingMetric = usage ? 2 : price ? 2 : 1;
  const ranks = byGroup(rankingMetric).sort((a, b) => b.value - a.value);
  const hours = Array.from({ length: 12 }, (_, i) => String(i * 2).padStart(2, '0'));
  return (
    <div className="limi-dashboard" data-preview={showcase || undefined}>
      <div className="db-shell" data-folded={smallRail}>
        <SidebarLayout.Rail className="db-rail" label={siteText("看板导航", "Dashboard navigation")} toggleLabel={siteText("导航", "Menu")}
          heading={<span className="db-brand"><BrandLogo />LimiUI</span>}
          collapsed={smallRail} onCollapsedChange={collapse}>{nav}</SidebarLayout.Rail>
        <div className="db-main" role={showcase ? undefined : 'main'}>
          <div className="db-bar">
            <Button
              className="db-mobile"
              size="sm"
              variant="ghost"
              aria-label={siteText("打开看板导航", "Open dashboard navigation")}
              aria-haspopup="dialog"
              aria-expanded={menu}
              onClick={() => openMenu(true)}
            >
              <Icon name="list" />
            </Button>
            <span className="db-crumb">
              {siteText("数据看板", "Dashboard")} <Icon name="right" size={14} />
            </span>
            <strong>{info.title}</strong>
            <span className="db-space" />
            <Button variant="ghost" size="sm" onClick={() => explain(true)}>
              <Icon name="layers" size={15} />
              {siteText("示例数据", "Sample data")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label={dark ? siteText("切换至浅色", "Light mode") : siteText("切换至深色", "Dark mode")}
              onClick={toggleTheme}
            >
              <Icon name={dark ? 'sun' : 'moon'} animated />
            </Button>
          </div>
          <div className="db-scroll" ref={scroll}>
            <div className="db-content">
              <div className="db-toolbar" data-section="">
                <div>
                  <h1>{info.title}</h1>
                  <p className="db-period">
                    {extent}　{siteText("·　对比前", "· vs. previous ")} {period} {siteText("天", " days")}
                  </p>
                </div>
                <div className="db-controls">
                  <Select
                    aria-label={siteText("筛选", "Filter by ") + group}
                    value={filter}
                    onChange={(e) => changeFilter(e.target.value)}
                  >
                    <option value="all">{allGroups}</option>
                    {names.map((name, i) => (
                      <option key={name} value={i}>
                        {name}
                      </option>
                    ))}
                  </Select>
                  <Select
                    aria-label={siteText("时间范围", "Date range")}
                    value={period}
                    onChange={(e) => {
                      range(e.target.value);
                      paginate(1);
                      inspect(undefined);
                    }}
                  >
                    {[7, 14, 30].map((d) => (
                      <option key={d} value={d}>
                        {siteText(`近 ${d} 天`, `${d} days`)}
                      </option>
                    ))}
                  </Select>
                  <Button
                    onClick={() =>
                      download(
                        csv(page, rows),
                        info.title + '-' + (names[Number(filter)] || siteText("全部", "All")) + '-' + period + siteText("天", " days"),
                      )
                    }
                  >
                    <Icon name="download" size={16} animated />
                    {siteText("导出 CSV", "Export CSV")}
                  </Button>
                </div>
              </div>
              <div className="db-kpis" role="group" aria-label={siteText("切换趋势指标", "Change metric")}>
                {metrics.map((m, i) => {
                  const up = totals[i] > prev[i];
                  const good = m.lower ? !up : up;
                  return (
                    <button
                      type="button"
                      key={m.name}
                      className="db-kpi squircle"
                      style={{ '--db-color': m.color } as CSSProperties}
                      aria-pressed={metric === i}
                      onClick={() => choose(i)}
                    >
                      <span>
                        <i className="squircle">
                          <Icon name={m.icon} size={17} animated />
                        </i>
                        {m.name}
                      </span>
                      <b>{rate(i)}</b>
                      <span className="db-delta" data-good={good}>
                        {delta(totals[i], prev[i])}
                      </span>
                      <span className="db-spark" aria-hidden>
                        <Sparkline
                          label={m.name}
                          color={m.color}
                          height={34}
                          values={daysNow.map((d) => d.values[i])}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="db-grid" data-section="" data-growth={page === 'growth'}>
                {page === 'growth' && categoryCard}
                <Panel
                  title={metric === 0 ? datesTitle : active.name + siteText("趋势", " trend")}
                  right={
                    price ? (
                      <SegmentedControl
                        label={siteText("收入对比方式", "Compare revenue")}
                        value={mode}
                        onChange={setMode}
                        options={[
                          { value: 'split', label: siteText("按方案", "By plan") },
                          { value: 'compare', label: siteText("按周期", "By period") },
                        ]}
                      />
                    ) : (
                      <span className="db-hint">{siteText("点击查看当日明细", "Select a day for details")}</span>
                    )
                  }
                >
                  {price ? (
                    <BarChart {...common} stacked={mode === 'split'} />
                  ) : usage ? (
                    <AreaChart {...common} />
                  ) : (
                    <LineChart {...common} />
                  )}
                </Panel>
                {page !== 'growth' && categoryCard}
              </div>
              <div className="db-grid db-secondary">
                {usage ? (
                  <Panel title={siteText("请求热力图", "Request heatmap")} caption={siteText("按星期和两小时时段模拟分布 · UTC", "By weekday and two-hour window · UTC")}>
                    <Heatmap label={siteText("请求量，单位次", "Requests")} columns={hours} rows={heatRows(rows)} color={colors[0]} />
                  </Panel>
                ) : price ? (
                  <Panel title={siteText("新购与续费", "New and recurring")} caption={siteText("每日订单量 · 单", "Orders per day")}>
                    <LineChart
                      label={siteText("订单构成", "Order mix")}
                      height={152}
                      labels={labels}
                      onSelect={inspect}
                      series={[1, 2].map((i) => ({
                        name: metrics[i].name,
                        values: daysNow.map((d) => d.values[i]),
                        color: metrics[i].color,
                      }))}
                    />
                  </Panel>
                ) : (
                  <Panel title={siteText("获客质量", "Acquisition quality")} caption={siteText("每个点代表一天，点击查看当日转化", "Each dot is a day. Select one for details.")}>
                    <ScatterChart
                      label={siteText("访问人数与付费人数", "Visitors and paying users")}
                      xLabel={siteText("访问人数", "Visitors")}
                      yLabel={siteText("首次付费", "First purchase")}
                      height={152}
                      onSelect={inspect}
                      points={daysNow.map(({ day, values }) => ({
                        x: values[0],
                        y: values[3],
                        label: day,
                        color: colors[1],
                      }))}
                    />
                  </Panel>
                )}
                <Panel title={siteText(group + metrics[rankingMetric].name, `${metrics[rankingMetric].name} by ${group.toLowerCase()}`)} caption={siteText('点击条形筛选' + group, 'Select a bar to filter')}>
                  <RankChart
                    label={group + siteText("排行", " ranking")}
                    data={ranks}
                    formatValue={(v) => readout(v, metrics[rankingMetric].unit, true)}
                    onSelect={(i) => changeFilter(filter === 'all' ? String(ranks[i].i) : 'all')}
                  />
                  {filter !== 'all' && (
                    <Button variant="ghost" size="sm" onClick={() => changeFilter('all')}>
                      {siteText("查看全部", "View all")}{group}
                    </Button>
                  )}
                </Panel>
              </div>
              <section className="db-panel db-ledger squircle" data-section="">
                <div className="db-row">
                  <h2>{siteText("每日明细", "Daily data")}</h2>
                  <span className="db-hint">
                    {byDate.length} {siteText("天 ·", " days ·")} {names[Number(filter)] || allGroups}
                  </span>
                </div>
                <Table aria-label={info.title + siteText("每日明细", " daily data")}>
                  <thead>
                    <tr>
                      {[siteText("日期", "Date"), ...metrics.map((m) => m.name)].map((name, i) => (
                        <th
                          key={name}
                          aria-sort={sort.key === i - 1 ? (sort.desc ? 'descending' : 'ascending') : 'none'}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              order({ key: i - 1, desc: sort.key === i - 1 ? !sort.desc : true });
                              paginate(1);
                            }}
                          >
                            {name}
                            <span>{sort.key === i - 1 ? (sort.desc ? '↓' : '↑') : '↕'}</span>
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {byDate.slice((tablePage - 1) * 7, tablePage * 7).map((d) => (
                      <tr key={d.day}>
                        <td>
                          <Button
                            className="db-date"
                            size="sm"
                            variant="ghost"
                            aria-label={siteText("查看 ", "View ") + d.day + siteText(" 明细", " details")}
                            onClick={() => inspect(d.i)}
                          >
                            {d.day}
                            <Icon name="right" size={13} />
                          </Button>
                        </td>
                        {d.values.map((v, i) => (
                          <td key={i}>{readout(v, metrics[i].unit)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {byDate.length > 7 && (
                  <Pagination count={Math.ceil(byDate.length / 7)} page={tablePage} onChange={paginate} />
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
      {!showcase && (
        <>
          <Drawer title={siteText("数据看板", "Dashboard")} side="left" open={menu} onClose={() => openMenu(false)} className="db-menu">
            {nav}
          </Drawer>
          <Dialog title={info.title + siteText(" · 指标说明", " · Metrics")} open={help} onClose={() => explain(false)}>
            <p className="db-guide">
              {siteText("本页使用截至 2026 年 6 月 30 日的模拟数据。当前周期为", "Sample data through June 30, 2026. Current period ")} {extent}{siteText("，对比周期为", " compared with ")}{' '}
              {dates(before[0].day, before[size - 1].day)}{siteText("。变化百分比按两个周期的指标值计算，导出按日和", ". Change compares the two periods. Exports are grouped by date and ")}{group}
              {siteText("拆分。", ".")}
              {usage && siteText("延迟越低越好。热力图将每日请求数按示例权重分配至各时段。", "Lower latency is better. The heatmap distributes daily requests using sample weights.")}
            </p>
            {metrics.map((m) => (
              <p key={m.name} className="db-guide">
                <strong>{m.name}</strong>
                {m.help}
              </p>
            ))}
          </Dialog>
          <Drawer title={current?.day + ' · ' + info.title} open={!!current} onClose={() => inspect(undefined)}>
            {current && (
              <>
                <p className="db-guide">
                  {siteText("按", "By ")}{group}{siteText("拆分 ·", " breakdown · ")} {current.items.length} {siteText("项", " entries")}
                </p>
                {current.items.map((item) => {
                  const vals = summarize(page, [item]);
                  return (
                    <section key={item.group} className="db-detail squircle">
                      <h3>
                        <i style={{ background: colors[item.group] }} />
                        {names[item.group]}
                      </h3>
                      {metrics.map((m, i) => (
                        <div className="db-row" key={m.name}>
                          <span>{m.name}</span>
                          <b>{readout(vals[i], m.unit)}</b>
                        </div>
                      ))}
                    </section>
                  );
                })}
                <Button
                  variant="secondary"
                  onClick={() => download(csv(page, current.items), info.title + '-' + current.day)}
                >
                  <Icon name="download" animated />
                  {siteText("导出当日 CSV", "Export day")}
                </Button>
              </>
            )}
          </Drawer>
        </>
      )}
    </div>
  );
}
