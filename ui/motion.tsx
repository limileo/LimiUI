import { siteText } from './language';
import { memo, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Accordion, Button, Checkbox, Dialog, Drawer, Pagination, RadioGroup, SegmentedControl, Select, Slider, Switch, Toast } from '@/components/ui';
import { durationMs, Icon } from './shared';

const system = matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(update: () => void) {
  system.addEventListener('change', update);
  return () => system.removeEventListener('change', update);
}

export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribe, () => system.matches);
}

const curves = [
  ['standard', siteText("标准切换", "Standard"), siteText("在两个可见位置之间移动", "Move between two visible positions")],
  ['in', siteText("入场减速", "Ease out"), siteText("快速出现，靠近终点时放缓", "Appear quickly and settle gently")],
  ['out', siteText("退场加速", "Ease in"), siteText("从静止开始，加速离开", "Start at rest and accelerate away")],
  ['spring', siteText("轻回弹", "Soft spring"), siteText("小幅越过终点，再平稳落位", "Overshoot slightly before settling")],
].map(([key, title, description]) => {
  const token = '--limi-ease-' + key;
  const css = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const [x1, y1, x2, y2] = css.slice(css.indexOf('(') + 1, -1).split(',').map(Number);
  return { token, title, description, css, x1, y1, x2, y2 };
});

function bezier(t: number, a: number, b: number) {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

// CSS 贝塞尔曲线用 x 表示时间。反求 t 后用 y 驱动图上的标记和滑块。
function position(x: number, curve: typeof curves[number]) {
  if (x === 0 || x === 1) return x;
  let lo = 0, hi = 1;
  for (let i = 0; i < 16; i++) {
    const t = (lo + hi) / 2;
    if (bezier(t, curve.x1, curve.x2) < x) lo = t;
    else hi = t;
  }
  return bezier((hi + lo) / 2, curve.y1, curve.y2);
}

function Curve({ curve, time }: { curve: typeof curves[number]; time: number }) {
  const { title, description, token, css, x1, y1, x2, y2 } = curve;
  const x = (v: number) => 12 + v * 176;
  const y = (v: number) => 134 - v * 92;
  const progress = position(time, curve);
  const [message, setMessage] = useState('');
  const output = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 1800);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <article className="curve squircle">
      <h3>{title}</h3>
      <div className="curve-demo" aria-hidden>
        <svg viewBox="0 0 200 176" fill="none">
          {[0, .25, .5, .75, 1].map(v => <path key={v} d={`M${x(v)} 42V134 M12 ${y(v)}H188`} stroke="var(--rule)" />)}
          <path d={`M12 134L${x(x1)} ${y(y1)}M188 42L${x(x2)} ${y(y2)}`}
            stroke="currentColor" strokeOpacity=".48" strokeDasharray="3 3" />
          <circle cx={x(x1)} cy={y(y1)} r="3" fill="var(--limi-surface)" stroke="currentColor" />
          <circle cx={x(x2)} cy={y(y2)} r="3" fill="var(--limi-surface)" stroke="currentColor" />
          <path d={`M12 134C${x(x1)} ${y(y1)},${x(x2)} ${y(y2)},188 42`} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M${x(time)} 134V${y(progress)}`} stroke="currentColor" strokeOpacity=".4" />
          <circle cx={x(time)} cy={y(progress)} r="6" fill="currentColor" stroke="var(--limi-surface)" strokeWidth="2" />
          <path d="M16 161H184" stroke="var(--rule)" strokeWidth="3" strokeLinecap="round" />
          <circle cx={16 + 168 * progress} cy="161" r="6.5" fill="currentColor" />
        </svg>
      </div>
      <p>{description}</p>
      <button className="copy-curve squircle" title={siteText("复制 ", "Copy ") + css} aria-label={[siteText(`复制${title}曲线`, `Copy ${title} curve`), css, message].filter(Boolean).join(' ')}
        onClick={async () => {
          try { await navigator.clipboard.writeText(css); setMessage(siteText("已复制", "Copied")); }
          catch { if (output.current) window.getSelection()?.selectAllChildren(output.current); setMessage(siteText("请手动复制", "Copy manually")); }
        }}>
        <code ref={output}>{css}</code>
        <Icon name={message === siteText("已复制", "Copied") ? 'check' : 'copy'} size={14} />
        <span role="status">{message}</span>
      </button>
      <code className="curve-token">{token}</code>
    </article>
  );
}

const PlaybackRate = memo(function PlaybackRate({ rate, onChange, reduced }: {
  rate: string; onChange: (value: string) => void; reduced: boolean;
}) {
  return <SegmentedControl value={rate} onChange={onChange} label={siteText("曲线播放速度", "Playback speed")} disabled={reduced} options={[
    { value: '0.25', label: '0.25×' }, { value: '0.5', label: '0.5×' }, { value: '1', label: '1×' },
  ]} />;
});

function CurveLab({ reduced }: { reduced: boolean }) {
  const [rate, setRate] = useState('0.25');
  const [time, setTime] = useState(.42);
  const frame = useRef(0);
  useEffect(() => {
    const stop = () => cancelAnimationFrame(frame.current);
    if (reduced) stop();
    return stop;
  }, [rate, reduced]);
  function play() {
    cancelAnimationFrame(frame.current);
    const duration = durationMs(getComputedStyle(document.documentElement).getPropertyValue('--limi-time-move')) / Number(rate);
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min(1, Math.max(0, now - start) / duration);
      setTime(progress);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    }
    if (duration > 0) frame.current = requestAnimationFrame(tick);
  }
  return (
    <section aria-label={siteText("缓动曲线", "Easing curves")}>
      <div className="motion-row">
        <h2>{siteText("缓动曲线", "Easing curves")}</h2>
        <div className="motion-actions">
          <PlaybackRate rate={rate} onChange={setRate} reduced={reduced} />
          <Button onClick={play} disabled={reduced}><Icon name="reset" size={15} />{siteText("重播", "Replay")}</Button>
        </div>
      </div>
      <div className="curves">{curves.map(curve => <Curve curve={curve} key={curve.token} time={time} />)}</div>
      <div className="timeline">
        <span>{siteText("时间轴", "Timeline")}</span>
        <Slider aria-label={siteText("曲线时间轴", "Curve timeline")} variant="timeline" step="any" value={time * 100}
          formatValue={value => Math.round(value) + '%'} onPointerDown={() => cancelAnimationFrame(frame.current)}
          onValueChange={value => { cancelAnimationFrame(frame.current); setTime(value / 100); }} />
        <span className="squircle">{Math.round(time * 100)}%</span>
      </div>
      <p className="motion-note">
        {reduced ? siteText("已停止自动位移。拖动时间轴仍可逐点查看曲线。", "Autoplay is off. Drag the timeline to inspect each curve.") : siteText("四条曲线均以 280 ms 为基准。横轴代表时间，纵轴代表完成进度，慢放只作用于上方演示。", "Each curve lasts 280 ms. The axes show time and progress. Slow motion affects this demo only.")}
      </p>
    </section>
  );
}

const interactions = [
  { value: 'hover', label: siteText("悬停", "Hover"), hint: siteText("移入再移出，观察底色和描边。点击可切换置顶状态。", "Move the pointer in and out to compare fills and borders. Click to pin."),
    phases: [['hover', siteText("移入", "Enter")], ['rest', siteText("移出", "Leave")]] },
  { value: 'press', label: siteText("按压", "Press"), hint: siteText("按住按钮再松开。指针留在按钮上，回弹也会完整播放。", "Hold and release the button. Keep the pointer over it to see the full rebound."),
    phases: [['press', siteText("按下", "Press")], ['release', siteText("松开", "Release")]] },
  { value: 'select', label: siteText("选中", "Selection"), hint: siteText("连续选择不同页码。底板从当前位置转向最后一次选择。", "Pick several pages in quick succession. The indicator moves from its current position to the latest selection."),
    phases: [['select', siteText("选中项移动", "Move selection")]] },
  { value: 'overlay', label: siteText("浮层", "Overlay"), hint: siteText("打开菜单，选择一项或按 Esc 收起。观察菜单的来回路径。", "Open the menu, choose an item or press Esc. Compare the paths in and out."),
    phases: [['enter', siteText("展开", "Expand")], ['exit', siteText("收起", "Collapse")]] },
];

function InteractionLab({ reduced }: { reduced: boolean }) {
  const [kind, setKind] = useState('hover');
  const [pinned, setPinned] = useState(false);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(2);
  const { hint, phases } = interactions.find(item => item.value === kind)!;
  // 从当前主题读取组合值，系统或页面切换减少动态效果时一起更新。
  const theme = getComputedStyle(document.documentElement);
  return <div className="motion-lab squircle">
    <SegmentedControl label={siteText("交互场景", "Interactions")} value={kind} onChange={setKind} options={interactions} />
    <div className="motion-scene" key={kind}>
      <div className="motion-target squircle">
        {kind === 'hover' && <Button variant="secondary" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
          <Icon name="pin" size={16} animated />{siteText("置顶对话", "Pin chat")}
        </Button>}
        {kind === 'press' && <Button onClick={() => setCount(n => n + 1)}>
          <Icon name="plus" size={16} />{siteText("计数", "Count")} <span aria-live="polite">{count}</span>
        </Button>}
        {kind === 'select' && <Pagination count={4} page={page} onChange={setPage} />}
        {kind === 'overlay' && <Select aria-label={siteText("回答风格", "Response style")} defaultValue="brief">
          <option value="brief">{siteText("简洁回答", "Concise")}</option><option value="full">{siteText("详细回答", "Detailed")}</option><option value="creative">{siteText("自由创作", "Creative")}</option>
        </Select>}
      </div>
      <div>
        <dl>{phases.map(([name, label]) => {
          const token = '--limi-motion-' + name;
          const rule = theme.getPropertyValue(token).trim();
          const curve = curves.find(item => rule.includes(item.css));
          return <div key={name}>
            <dt>{label}</dt>
            <dd>{reduced ? siteText("0 ms · 即时", "0 ms · Instant") : curve ? durationMs(rule) + ' ms · ' + curve.title : rule}</dd>
            <dd><code>{token}</code></dd>
          </div>;
        })}</dl>
        <p className="motion-note">{reduced ? siteText("已关闭位移、缩放与淡入淡出。操作后直接显示目标状态。", "Movement, scaling and fades are off. Actions show the final state immediately.") : hint}</p>
      </div>
    </div>
  </div>;
}

const timings = [
  ['press', '90 ms', siteText("按下", "Press"), siteText("按钮按下时轻微收紧，松开后回到原尺寸。", "Buttons shrink slightly on press and return to full size on release.")],
  ['fast', '150 ms', siteText("悬停与聚焦", "Hover and focus"), siteText("颜色、边框和阴影同步过渡，焦点轮廓即时可见。", "Colors, borders and shadows transition together. Keyboard focus appears immediately.")],
  ['exit', '160 ms', siteText("退场", "Exit"), siteText("弹窗、遮罩与轻提示加速退出，完成前保留内容。", "Dialogs, overlays and toasts accelerate out. Content stays visible until the end.")],
  ['base', '200 ms', siteText("恢复与淡入", "Return and fade"), siteText("鼠标移出时平滑恢复，抽屉收回也使用这档时长。", "Use for pointer leave and closing drawers.")],
  ['move', '280 ms', siteText("状态切换", "State change"), siteText("选中标记、折叠面板、弹窗入场和开关切换。", "Use for selection indicators, panels, dialog entry and switches.")],
  ['large', '360 ms', siteText("长距离入场", "Long entry"), siteText("抽屉沿所在边滑入。避免整页大幅移动。", "Drawers slide in from their edge. Keep the page still.")],
  ['illustration', '1850 ms', siteText("场景插画", "Illustrations"), siteText("视线移动、面屏侧倾和道具反馈仅播放一轮。", "Gaze, tilts and props animate once.")],
  ['thinking', '2400 ms', siteText("思考中", "Thinking"), siteText("四个圆点沿弧线聚成圆角星，再轻轻散开。文字保持稳定。", "Four dots form a rounded star and drift apart. The text stays still.")],
];

function Samples() {
  const [range, setRange] = useState('month');
  const [overlay, setOverlay] = useState('');
  const close = () => setOverlay('');
  return (
    <div className="motion-examples">
      <div className="motion-box squircle">
        <h3>{siteText("选中与切换", "Selection controls")}</h3>
        <SegmentedControl label={siteText("统计时间范围", "Date range")} value={range} onChange={setRange} options={[
          { value: 'day', label: siteText("今天", "Today") }, { value: 'week', label: siteText("近 7 天", "7 days") }, { value: 'month', label: siteText("近 30 天", "30 days") },
        ]} />
        <div className="motion-actions">
          <Switch label={siteText("自动保存", "Autosave")} defaultChecked />
          <Checkbox label={siteText("发送摘要", "Send summary")} />
        </div>
        <RadioGroup label={siteText("摘要长度", "Length")} defaultValue="brief" options={[
          { value: 'brief', label: siteText("简短", "Short") }, { value: 'regular', label: siteText("适中", "Medium") }, { value: 'full', label: siteText("详细", "Long") },
        ]} />
      </div>
      <div className="motion-box squircle">
        <h3>{siteText("展开与收起", "Expand and collapse")}</h3>
        <Accordion items={[
          { label: siteText("为什么要区分入场和退场？", "Why use different entry and exit curves?"), value: 'enter', content: siteText("入场先快速响应，再缓缓停稳。退场更短，让用户尽快回到原任务。", "Entry responds quickly and settles gently. A shorter exit lets people return to their task.") },
          { label: siteText("连续点击时如何处理？", "What happens during rapid clicks?"), value: 'reverse', content: siteText("从当前可见位置转向新的目标。选中状态和文字内容立即更新。", "Redirect motion from the current position. Update selection and text immediately.") },
        ]} />
      </div>
      <div className="motion-box squircle">
        <h3>{siteText("弹层与反馈", "Overlays and feedback")}</h3>
        <div className="motion-actions">
          <Button onClick={() => setOverlay('dialog')}>{siteText("弹窗", "Dialog")}</Button>
          <Button variant="secondary" onClick={() => setOverlay('drawer')}>{siteText("抽屉", "Drawer")}</Button>
          <Button variant="soft" onClick={() => setOverlay('toast')}>{siteText("轻提示", "Toast")}</Button>
        </div>
        <Dialog open={overlay === 'dialog'} onClose={close} title={siteText("弹窗动效", "Dialog motion")} description={siteText("向上移动 12px，并从 97.5% 放大到原尺寸。", "Move up 12px and scale from 97.5% to full size.")}>
          <Button onClick={close}>{siteText("关闭弹窗", "Close dialog")}</Button>
        </Dialog>
        <Drawer open={overlay === 'drawer'} onClose={close} title={siteText("抽屉动效", "Drawer motion")} description={siteText("沿同一侧进出，按 Esc 或点击遮罩可关闭。", "Enter and exit on the same side. Press Esc or click the backdrop to close.")}>
          <Button onClick={close}>{siteText("收起抽屉", "Close drawer")}</Button>
        </Drawer>
        <Toast open={overlay === 'toast'} onClose={close} tone="success">{siteText("已保存设置", "Settings saved")}</Toast>
      </div>
    </div>
  );
}

export function Motion() {
  const osReduced = useSystemReducedMotion();
  const [manual, setManual] = useState(document.documentElement.dataset.motion === 'reduced');
  return (
    <div className="motion">
      <CurveLab reduced={osReduced || manual} />
      <section>
        <div className="motion-row">
          <h2>{siteText("交互过渡", "Transitions")}</h2>
          <Switch label={osReduced ? siteText("系统已减少动态效果", "Reduced motion is on in system settings") : siteText("减少动态效果", "Reduce motion")} disabled={osReduced}
            checked={osReduced || manual} onChange={event => {
              const reduced = event.target.checked;
              if (reduced) document.documentElement.dataset.motion = 'reduced';
              else delete document.documentElement.dataset.motion;
              setManual(reduced);
            }} />
        </div>
        <InteractionLab reduced={osReduced || manual} />
        <p className="motion-note">{siteText("开关作用于整个文档站，刷新后恢复系统偏好。减少动态效果时保留焦点、选中与加载状态。", "Applies to the documentation site. Reload to restore the system setting. Focus, selection and loading states remain visible.")}</p>
      </section>
      <section>
        <div className="motion-row"><h2>{siteText("组件实测", "Live components")}</h2></div>
        <Samples />
        <p className="motion-note">{siteText("键盘焦点立即显示，滑块跟随手指或指针，流式回答随数据更新。这些反馈无需等待过渡结束。", "Show focus immediately, follow slider input directly and render streamed text as data arrives.")}</p>
      </section>
      <section>
        <h2>{siteText("时长与使用规则", "Timing guidelines")}</h2>
        <dl className="timings">{timings.map(([key, duration, title, note]) => (
          <div key={key}>
            <dt>{title}</dt><dd>{duration}</dd><dd><code>--limi-time-{key}</code></dd><dd>{note}</dd>
          </div>
        ))}</dl>
        <p className="motion-note"><a className="chat-link" href="#illustrations">{siteText("场景插画", "Illustrations")} <Icon name="arrow" size={14} /></a> {siteText("只播放一次局部动作。主体用标准曲线，眨眼、星光或提示点错开出现，结束时回到静态构图。", "Play each local motion once. Stagger blinks, highlights and status dots, then return to the resting pose.")}</p>
        <p className="motion-note"><a className="chat-link" href="#thinking">{siteText("思考中", "Thinking")} <Icon name="arrow" size={14} /></a> {siteText("与思考链路、工具调用共用运行图标。减少动态效果时保留静态星形。按钮加载环每 750 ms 旋转一周，骨架屏每 1500 ms 扫光一次。", "Thought chains and tools share a running indicator. Reduced motion keeps the star still. Button spinners rotate every 750 ms and skeletons shimmer every 1500 ms.")}</p>
      </section>
    </div>
  );
}
