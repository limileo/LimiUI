import { useEffect, useState } from 'react';
import {
  useLimiLocale,
  Bubble, Button, Card, Illustration, ModelPicker, RankChart, ReasoningPicker,
  Sender, Sources, Thinking, ToolApproval, type ReasoningEffort,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';

const hiddenParts: string[] = [];

const models = [{ id: 'pro', name: 'Limi Pro' }, { id: 'flash', name: 'Limi Flash' }];
type Phase = 'done' | 'ask' | 'run' | 'denied' | 'stopped';

export default function ResearchAssistant({ hidden = hiddenParts }: { hidden?: string[] }) {
  const { localize } = useLimiLocale();
  const quotes = [
    { topic: 2, text: localize("希望首页就能看到搜索，不想先打开项目。", "I’d like to search from the home page without opening a project.") },
    { topic: 2, text: localize("我翻了几层菜单才找到搜索。", "I had to dig through menus to find search.") },
    { topic: 1, text: localize("希望周会前能一键导出资料，最好是 Markdown。", "One-click exports before our weekly meeting would help. Ideally Markdown.") },
    { topic: 2, text: localize("搜索框躲得太好了，我上周才发现。", "Search is so well hidden that I only found it last week.") },
    { topic: 2, text: localize("可以在列表上面直接搜索吗？", "Can we put search above the list?") },
    { topic: 1, text: localize("整理完想导出报告，发给没开账号的同事。", "I want to share a report with teammates who don’t have accounts.") },
    { topic: 2, text: localize("搜索入口不太容易发现。", "Search is hard to spot.") },
    { topic: 1, text: localize("想把访谈摘要导出到电脑，方便离线看。", "I’d like to save the interview summary for offline reading.") },
  ];
  const questions = [localize("这轮访谈里，用户最想改进什么？", "What do users want most?"), localize("导出功能该怎么改？", "How should exports work?"), localize("搜索框应该放在哪儿？", "Where should search go?")];
  const answers = [
    localize("建议先把搜索框放到首页。8 人中有 5 人找不到搜索入口，3 人想导出报告。", "Start with search on the home page. Five of eight users missed it and three wanted exports."),
    localize("支持一键导出 Markdown 文件，方便周会分享，也方便离线查看。", "Add one-click Markdown export for meetings and offline reading."),
    localize("放在首页的项目列表上方，让用户不用打开项目就能搜索。", "Above the project list on the home page so people can search without opening a project."),
  ];
  const [phase, setPhase] = useState<Phase>('done');
  const [question, setQuestion] = useState(questions[0]);
  const [draft, setDraft] = useState(questions[1]);
  const [model, setModel] = useState('pro');
  const [effort, setEffort] = useState<ReasoningEffort>('high');
  const [tip, setTip] = useState(false);
  const [duration, setDuration] = useState(2.2);
  const flash = !hidden.includes('ModelPicker') && model === 'flash';
  const topic = /导出|分享|export|shar(e|ing)/i.test(question) ? 1 : /搜索|检索|search/i.test(question) ? 2 : 0;
  const running = phase === 'run';
  const data = [localize("搜索入口", "Find search"), localize("报告导出", "Export reports")].map((label, i) => ({
    label, value: quotes.filter(quote => quote.topic === (i ? 1 : 2)).length,
  }));
  const references = quotes.filter(quote => !topic || quote.topic === topic).map(quote => quote.text);

  // 本地模拟。接入服务后用真实请求和 AbortController 替换计时器。
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setPhase('done'), duration * 1000);
    return () => clearTimeout(timer);
  }, [running, duration]);

  return <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button type="button" aria-label={localize("戳一下研究助手", "Tap the research assistant")} aria-pressed={tip} onClick={() => setTip(!tip)}
        style={{ background: 'none', padding: 0, border: 0, cursor: 'pointer', display: 'flex' }}>
        <Illustration name={tip ? 'complete' : 'assistant'} size={48} />
      </button>
      <strong style={{ marginRight: 'auto', fontSize: 15 }}>{localize("研究助手", "Research assistant")}</strong>
      <Button size="sm" variant="ghost" disabled={running || phase === 'ask'} onClick={() => setPhase('ask')}>
        <Icon name="retry" size={15} animated />{localize("重新分析", "Analyze again")}
      </Button>
    </div>
    {tip && <small role="status">{localize("搜索框拿了捉迷藏冠军。该让它退休了。", "Search won at hide-and-seek. Time to bring it back.")}</small>}
    <Bubble speaker="user">{question}</Bubble>
    {phase === 'ask' && <ToolApproval title={localize("允许读取 8 份示例访谈吗？", "Read 8 sample interviews?")}
      description={localize("仅限本次分析，所有数据都保留在当前页面。", "Only for this analysis. All data stays on this page.")}
      onApprove={() => {
        const seconds = { low: 1.2, medium: 1.8, high: 2.2, xhigh: 2.8 };
        setDuration(flash ? 1.2 : seconds[hidden.includes('ReasoningPicker') ? 'medium' : effort]);
        setPhase('run');
      }} onReject={() => setPhase('denied')} />}
    {running && (hidden.includes('Thinking') ? <span role="status">{localize("正在整理访谈…", "Reviewing interviews…")}</span>
      : <Thinking defaultOpen>{localize("正在整理 8 份访谈中的搜索与导出反馈。", "Reviewing feedback on search and exports from 8 interviews.")}</Thinking>)}
    {phase === 'done' && <>
      {!hidden.includes('Thinking') && <div data-piece="Thinking">
        <Thinking status="success" duration={duration}>
          {localize("按主题归类 8 份访谈，每人每个主题只统计一次。", "Grouped 8 interviews by theme. Each person counts once per theme.")}
        </Thinking>
      </div>}
      <div aria-live="polite" style={{ lineHeight: 1.8 }}>{answers[topic]}</div>
      {!hidden.includes('RankChart') && <div data-piece="RankChart">
        <RankChart data={data} label={localize("提及人数", "Mentions")} formatValue={n => n + localize(" 人", " people")} />
      </div>}
      {!hidden.includes('Sources') && <div data-piece="Sources">
        <Sources defaultOpen={false} items={references.map((title, i) => ({ id: String(i), title }))} />
      </div>}
    </>}
    {(phase === 'denied' || phase === 'stopped') &&
      <div role="status" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        {phase === 'denied' ? localize("已拒绝，未读取资料。", "Access denied. No files were read.") : localize("已停止分析。", "Analysis stopped.")}
        <Button size="sm" variant="secondary" onClick={() => setPhase('ask')}>{localize("重新确认", "Ask again")}</Button>
      </div>}
    <Sender label={localize("询问研究助手", "Ask the research assistant")} value={draft} onChange={setDraft} placeholder={localize("问问搜索或导出反馈…", "Ask about search or exports…")}
      disabled={phase === 'ask'} loading={running} onCancel={() => setPhase('stopped')}
      onSubmit={text => { setQuestion(text); setDraft(questions[/导出|分享|export|shar(e|ing)/i.test(text) ? 2 : 1]); setPhase('ask'); }}
      prefix={<>
        {!hidden.includes('ModelPicker') && <div data-piece="ModelPicker">
          <ModelPicker items={models} value={model} disabled={running} onChange={setModel} />
        </div>}
        {!hidden.includes('ReasoningPicker') && <div data-piece="ReasoningPicker">
          <ReasoningPicker value={effort} disabled={running} onChange={setEffort} />
        </div>}
      </>} />
  </Card>;
}
