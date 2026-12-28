import { useEffect, useState } from 'react';
import {
  useLimiLocale,
  Bubble, Citation, Feedback, MessageActions, MessageBranch, MessageList, ModelPicker, Prompts,
  Sender, Sources, StreamingText, Thinking, ThoughtChain, ToolApproval, ToolCall, type AIStatus,
} from '@/components/ui';

const columnWidth = 640;

// 本地演示数据。业务中由应用把公开的进度事件、工具回执和回答片段传给组件。
function scenario(question: string, localize: ReturnType<typeof useLimiLocale>['localize']) {
  if (/访谈|interview/i.test(question)) return {
    approval: true, topic: localize("本月访谈", "This month’s interviews"), tool: 'search_notes',
    source: { id: 'notes', title: localize("用户访谈 · 示例摘录", "User interviews · Excerpt"), description: localize("8 份模拟记录中，5 人提到入口难找，3 人希望导出结果。", "Five of eight people struggled to find search. Three wanted exports.") },
    answers: [localize("8 份访谈里，5 人希望更快找到搜索，3 人希望能导出结果。建议先把搜索放到顶部，再补充导出入口。", "Five of eight people struggled to find search. Three wanted to export results. Move search to the top first, then add an export button."),
      localize("优先改搜索入口。8 位受访者中，5 位提到查找不便，另外 3 位提到了导出需求。", "Prioritize search. Five of eight people struggled to find it, and three requested exports.")],
  };
  if (/动效|motion|animation/i.test(question)) return {
    topic: localize("动效规范", "Motion guidelines"), tool: 'search_docs',
    source: { id: 'motion', title: localize("LimiUI · 动效规范", "LimiUI · Motion"), description: localize("状态切换使用标准缓动，进场用减速曲线，退场用加速曲线。", "Use standard easing for state changes, ease-out for entry and ease-in for exit.") },
    answers: [localize("把过渡写在控件的常态上，鼠标进入和离开都会平滑变化。颜色切换可用 150 毫秒，面板展开用 280 毫秒。", "Set the transition on the base control so it animates in both directions. Try 150 ms for colors and 280 ms for expanding panels."),
      localize("颜色变化从 150 毫秒开始，面板展开用 280 毫秒。快速切换时，从当前画面继续过渡，避免先跳回起点。", "Start with 150 ms for colors and 280 ms for panels. When switching quickly, continue from the current frame.")],
  };
  if (/输入|边框|描边|圆角|border|input|outline/i.test(question)) return {
    topic: localize("输入框规范", "Input guidelines"), tool: 'search_docs',
    source: { id: 'border', title: localize("LimiUI · 描边与高度", "LimiUI · Borders and height"), description: localize("输入控件沿用连续圆角，使用单层 1px 内描边。", "Inputs use continuous corners and a single 1px inset border.") },
    answers: [localize("把输入框的内投影设为零偏移、零模糊，向内扩展 1px。将描边色与背景混合，就能保留轻薄的轮廓和连续圆角。", "Use a 1px inset shadow with zero offset and blur. Mix the stroke with the background for a subtle, continuous outline."),
      localize("试试降低 --limi-field-stroke-mix，默认取 62% 的描边色。聚焦只改变颜色，线宽保持不变，也不会出现外圈。", "Reduce --limi-field-stroke-mix from its default of 62%. Focus changes only the color, keeping the same width with no outer ring.")],
  };
  if (/主题|深色|暗色|theme|dark/i.test(question)) return {
    topic: localize("主题设置", "Theme settings"), tool: 'search_docs',
    source: { id: 'theme', title: localize("LimiUI · 深浅主题", "LimiUI · Themes"), description: localize("主题变量可以由页面根元素或局部容器控制。", "Set theme variables on the root or on a container.") },
    answers: [localize("在根元素设置 data-theme=\"dark\" 即可切换到深色主题。要恢复浅色，移除这个属性即可。", "Set data-theme=\"dark\" on the root element. Remove it to switch back to light mode."),
      localize("要让局部区域使用深色主题，可以只在它的外层容器设置 data-theme=\"dark\"。", "For a dark section, set data-theme=\"dark\" on its container.")],
  };
  if (/安装|接入|install|setup/i.test(question)) return {
    topic: localize("安装指南", "Installation"), tool: 'search_docs',
    source: { id: 'install', title: localize("LimiUI · 快速接入", "LimiUI · Quick start"), description: localize("组件包支持 React 18.2 和 19，包含类型声明和独立样式。", "The package supports React 18.2 and 19 and includes types and styles.") },
    answers: [localize("在项目根目录运行 npm install limiui，然后在应用入口引入 limiui/styles.css，就可以从 limiui 导入组件了。", "Run npm install limiui in your project root. Import limiui/styles.css in the app entry and import components from limiui."),
      localize("运行 npm install limiui，在应用入口引入 limiui/styles.css。试试用 import { Button } from 'limiui' 添加第一个按钮。", "Run npm install limiui and load limiui/styles.css in your app entry. Try import { Button } from 'limiui' for your first button.")],
  };
  return {
    topic: localize("组件库指南", "Library guide"), tool: 'search_docs',
    source: { id: 'guide', title: localize("LimiUI · 快速接入", "LimiUI · Quick start"), description: localize("通过 npm 安装 LimiUI，导入 limiui/styles.css 和所需组件。", "Install LimiUI with npm and import limiui/styles.css and the components you need.") },
    answers: [localize("这是本地示例，只提供预设回答。可以试试输入框描边、动效或访谈记录，也可以在「快速接入」查看安装方式。", "This local demo has preset replies. Ask about input borders, motion or interviews, or see Quick start for installation."),
      localize("选择「整理访谈记录」体验工具授权，选择描边或动效问题查看设计规范。也可以试试问「如何安装组件」。", "Choose “Summarize interviews” to try tool approval. Ask about borders, motion or installation to explore the docs.")],
  };
}

type Phase = 'find' | 'approval' | 'tool' | 'write' | 'stream' | 'done';
type Answer = {
  phase: Phase;
  stopped?: 'cancelled' | 'rejected';
  model: string;
  text: string;
  length: number;
  vote?: 'up' | 'down' | null;
};
type Turn = { question: string; versions: Answer[]; current: number };

function advance(answer: Answer, needsApproval: boolean): Partial<Answer> {
  switch (answer.phase) {
    case 'find': return { phase: needsApproval ? 'approval' : 'tool' };
    case 'tool': return { phase: 'write' };
    case 'write': return { phase: 'stream', length: 2 };
    case 'stream': {
      const length = Math.min(answer.text.length, answer.length + 2);
      return { length, phase: length === answer.text.length ? 'done' : 'stream' };
    }
    default: return {};
  }
}

function patch(turn: Turn, change: Partial<Answer>) {
  const versions = turn.versions.map((answer, i) => i === turn.current ? { ...answer, ...change } : answer);
  return { ...turn, versions };
}

function ProgressTrace({ question, answer }: { question: string; answer: Answer }) {
  const { localize } = useLimiLocale();
  const data = scenario(question, localize);
  const { phase, stopped } = answer;
  const step = phase === 'find' ? 0 : phase === 'approval' || phase === 'tool' ? 1 : phase === 'write' ? 2 : 3;
  function status(i: number): AIStatus {
    if (i < step) return 'success';
    if (stopped) return 'stopped';
    if (i > step || phase === 'approval') return 'pending';
    return 'running';
  }
  return (
    <Thinking defaultOpen status={step === 3 ? 'success' : status(step)}
      label={phase === 'approval' && !stopped ? localize("等待授权", "Awaiting approval") : undefined}>
      <ThoughtChain items={[
        { id: 'find', title: localize("定位资料", "Locate files"), status: status(0), content: data.topic },
        { id: 'tool', title: localize("检索", "Search ") + data.topic, status: status(1),
          content: <ToolCall name={data.tool} status={status(1)} defaultOpen input={JSON.stringify({ query: data.topic })}
            output={step > 1 ? data.source.title : undefined} /> },
        { id: 'write', title: localize("整理回答与来源", "Draft answer and cite sources"), status: status(2) },
      ]} />
    </Thinking>
  );
}

export default function ChatAssistant() {
  const { localize } = useLimiLocale();
  const models = [
    { id: 'pro', name: 'Pro', description: localize("逐步展示检索和整理进度", "Show search and writing progress") },
    { id: 'flash', name: 'Flash', description: localize("更快返回演示结果", "Get a faster response") },
  ];
  const prompts = [localize("输入框描边怎么减轻？", "How can I soften input borders?"), localize("整理访谈记录", "Summarize interviews"), localize("如何优化动效？", "How can I improve motion?")];

  function createAnswer(question: string, model: string, index: number): Answer {
    const choices = scenario(question, localize).answers;
    return { phase: 'find', model, text: choices[index % choices.length], length: 0 };
  }

  function initialTurn(): Turn {
    const question = prompts[0];
    const answer = createAnswer(question, 'pro', 0);
    return { question, current: 0, versions: [{ ...answer, phase: 'done', length: answer.text.length }] };
  }

  const [draft, setDraft] = useState('');
  const [model, setModel] = useState('pro');
  const [turns, setTurns] = useState<Turn[]>(() => [initialTurn()]);
  const last = turns[turns.length - 1];
  const current = last.versions[last.current];
  const busy = current.phase !== 'done' && !current.stopped;

  function update(index: number, change: (turn: Turn) => Turn) {
    setTurns(history => history.map((turn, i) => i === index ? change(turn) : turn));
  }

  useEffect(() => {
    if (!busy || current.phase === 'approval') return;
    const delay = current.phase === 'stream' ? 65 : 920;
    const timer = setTimeout(() => {
      const next = advance(current, !!scenario(last.question, localize).approval);
      // 停止或重试后，丢弃旧版本迟到的事件。
      setTurns(history => history.map(turn =>
        turn.versions[turn.current] === current ? patch(turn, next) : turn));
    }, current.model === 'flash' ? delay / 3 : delay);
    return () => clearTimeout(timer);
  }, [busy, current, last.question]);

  function send(question: string) {
    if (busy) return;
    const answer = createAnswer(question, model, 0);
    setTurns(history => [...history, { question, current: 0, versions: [answer] }]);
    setDraft('');
  }

  return (
    <div style={{ display: 'grid', gap: 16, width: '100%', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <MessageList contentMaxWidth={columnWidth} maxHeight="min(450px, 55vh)"
        followKey={turns.length} busy={busy && current.phase !== 'approval'}>
        {turns.map((turn, index) => {
          const answer = turn.versions[turn.current];
          const text = answer.text.slice(0, answer.length);
          const complete = answer.phase === 'done';
          const waiting = !answer.stopped && answer.phase === 'approval';
          const source = scenario(turn.question, localize).source;
          const change = (values: Partial<Answer>) => update(index, t => patch(t, values));
          function retry() {
            const next = createAnswer(turn.question, model, turn.versions.length);
            update(index, t => ({ ...t, current: t.versions.length, versions: [...t.versions, next] }));
          }
          return (
            <div key={index} style={{ display: 'grid', gap: 12, minWidth: 0 }}>
              <Bubble speaker="user" appear={index > 0}>{turn.question}</Bubble>
              <ProgressTrace key={turn.current} question={turn.question} answer={answer} />
              {waiting && <ToolApproval title={localize("允许读取 8 份访谈记录？", "Allow access to 8 interviews?")} description={localize("仅使用本地示例数据，授权仅对本次检索有效。", "Uses local sample data for this search only.")}
                onApprove={() => change({ phase: 'tool' })} onReject={() => change({ stopped: 'rejected' })} />}
              {text && <div style={{ lineHeight: 1.85 }}>
                <StreamingText text={text} streaming={!complete && !answer.stopped} />
                {complete && <Citation index={1} title={source.title} description={source.description} />}
              </div>}
              {answer.stopped && <span role="status" style={{ color: 'var(--limi-fg-muted)' }}>
                {answer.stopped === 'rejected' ? localize("已拒绝授权，未读取访谈记录。", "Access denied. No interviews were read.") : localize("已停止生成。", "Stopped generating.")}
              </span>}
              {complete && <Sources items={[source]} defaultOpen={false} />}
              {(complete || answer.stopped) && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {turn.versions.length > 1 && <MessageBranch current={turn.current + 1} total={turn.versions.length}
                  onChange={n => update(index, t => ({ ...t, current: n - 1 }))} />}
                <MessageActions text={text} onRetry={!busy && turn === last ? retry : undefined}>
                  {complete && <Feedback value={answer.vote ?? null} onChange={vote => change({ vote })} />}
                </MessageActions>
              </div>}
            </div>
          );
        })}
      </MessageList>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1fr)', marginInline: 'auto',
        width: 'calc(100% - 2 * var(--limi-message-inset))', maxWidth: columnWidth }}>
        <Prompts items={prompts.map(value => ({ label: value, value, disabled: busy }))} onSelect={send} />
        <Sender prefix={<ModelPicker items={models} value={model} onChange={setModel} disabled={busy} />}
          placeholder={localize("问问 LimiUI…", "Ask LimiUI…")} value={draft} onChange={setDraft} maxLength={500} loading={busy}
          onSubmit={send} onCancel={() => update(turns.length - 1, turn => patch(turn, { stopped: 'cancelled' }))} />
      </div>
    </div>
  );
}
