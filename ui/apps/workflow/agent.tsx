import { siteText } from '../../language';
import { useEffect, useState } from 'react';
import {
  Button,
  AgentPlan,
  MemoryChips,
  QuotaBanner,
  ToolApproval,
  ThoughtChain,
  ToolCall,
  Alert,
  Textarea,
  Checkbox,
  type MemoryItem,
  type PlanStep,
  type ThoughtChainItem,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { download } from './save';

const plan: PlanStep[] = [
  { id: 'read', title: siteText("读取访谈记录", "Read interviews"), description: siteText("仅使用下方选中的样本", "Use the selected samples only"), required: true, selected: true },
  {
    id: 'topics',
    title: siteText("按主题归类", "Group by theme"),
    description: siteText("统计每类问题出现的次数", "Count recurring issues"),
    dependsOn: ['read'],
    selected: true,
  },
  {
    id: 'quotes',
    title: siteText("摘录用户原话", "Extract quotes"),
    description: siteText("附带记录编号，方便回查", "Include interview IDs for reference"),
    dependsOn: ['read'],
    selected: true,
  },
  {
    id: 'report',
    title: siteText("生成行动清单", "Create action plan"),
    description: siteText("根据高频主题给出改进建议", "Recommend changes based on common themes"),
    dependsOn: ['topics'],
    selected: true,
  },
];
const samples = [
  [siteText("协作", "Collaboration"), siteText("同事改了标题，我不知道哪一个版本可以发。", "A teammate edited the title. Which version should I share?"), siteText("在侧栏显示最近确认的版本。", "Show the latest approved version in the sidebar.")],
  [siteText("检索", "Search"), siteText("搜到一段原话，却找不到对应的访谈记录。", "I found a quote but couldn’t find the interview."), siteText("为每段摘录添加来源入口。", "Link each quote to its source.")],
  [siteText("协作", "Collaboration"), siteText("我想知道谁确认了这次修改。", "Who approved this change?"), siteText("保留每一次确认的人员和时间。", "Record who approved each change and when.")],
  [siteText("导出", "Export"), siteText("发给同事之前，我还得把格式整理一遍。", "I have to reformat everything before sharing."), siteText("提供带标题与来源的导出选项。", "Export with headings and sources.")],
];
type Stage = 'plan' | 'approval' | 'rejected' | 'running' | 'error' | 'stopped' | 'done';
export function Agent() {
  const [prompt, edit] = useState(siteText("梳理本轮访谈中的主要问题，整理下一轮迭代建议。", "Summarize issues from these interviews and recommend next steps."));
  const [steps, arrange] = useState(plan);
  const [queue, queueUp] = useState<PlanStep[]>([]);
  const [stage, go] = useState<Stage>('plan');
  const [index, move] = useState(0);
  const [included, choose] = useState(samples.map(() => true));
  const [used, charge] = useState(0);
  const [reset, renew] = useState<number>();
  const [memories, remember] = useState<MemoryItem[]>([
    { id: 'summary', text: siteText("先列结论，再给依据", "Start with findings, then show evidence"), scope: 'session' },
  ]);
  const planning = stage === 'plan' || stage === 'rejected';
  const selected = samples
    .map(([topic, text, todo], i) => ({ topic, text, todo, id: siteText("访谈 0", "Interview 0") + (i + 1) }))
    .filter((_, i) => included[i]);
  const topics = [...new Set(selected.map((s) => s.topic))]
    .map((topic) => ({ topic, count: selected.filter((s) => s.topic === topic).length }))
    .sort((a, b) => b.count - a.count);
  const outputs: Record<string, string> = {
    read: siteText("已读取 ", "Read ") + selected.length + siteText(" 条记录 · ", " interviews · ") + selected.map((s) => s.id).join('、'),
    topics: topics.map((t) => t.topic + ' · ' + t.count + siteText(" 条", " results")).join('\n'),
    quotes: selected.map((s) => s.id + '　“' + s.text + '”').join('\n'),
    report: topics.map((t, i) => i + 1 + '. ' + selected.find((s) => s.topic === t.topic)!.todo).join('\n'),
  };
  useEffect(() => {
    if (stage !== 'running') return;
    const id = setTimeout(() => {
      move(index + 1);
      if (index + 1 === queue.length) go('done');
    }, 1250);
    return () => clearTimeout(id);
  }, [index, stage, queue]);
  const results = queue.slice(0, index);
  const progress: ThoughtChainItem[] = queue.map((s, i) => ({
    id: s.id,
    title: s.title,
    status:
      i < index
        ? 'success'
        : i > index
          ? 'pending'
          : stage === 'error'
            ? 'error'
            : stage === 'stopped'
              ? 'stopped'
              : 'running',
    content: i < index ? outputs[s.id] : undefined,
  }));
  function restart() {
    go('plan');
    move(0);
    queueUp([]);
  }
  const report = [siteText("# 访谈分析", "# Interview analysis"), prompt, ...results.map((s) => '## ' + s.title + '\n\n' + outputs[s.id])].join(
    '\n\n',
  );
  return (
    <>
      <header className="wf-top">
        <div>
          <small>{siteText("研究助手　/　用户访谈", "Research / Interviews")}</small>
          <h1>{siteText("访谈分析", "Interview analysis")}</h1>
        </div>
        <div className="wf-actions">
          {!planning && stage !== 'running' && (
            <Button variant="secondary" onClick={restart}>
              {siteText("返回计划", "Back to plan")}
            </Button>
          )}
          <Button disabled={!results.length} onClick={() => download(siteText("访谈分析.md", "Interviews.md"), report)}>
            <Icon name="download" size={16} />
            {stage === 'done' || planning ? siteText("导出报告", "Export report") : siteText("导出已完成部分", "Export progress")}
          </Button>
        </div>
      </header>
      <div className="wf-grid">
        <div className="wf-stack">
          <section className="wf-paper squircle">
            <h2>
              <Icon name="target" size={18} />
              {siteText("研究目标", "Research goal")}
            </h2>
            {planning ? (
              <>
                <Textarea
                  aria-label={siteText("研究目标", "Research goal")}
                  rows={2}
                  value={prompt}
                  onChange={(e) => edit(e.target.value)}
                />
                <small>{siteText("目标将写入报告。演示按主题统计，不调用在线模型。", "The report includes your goal. This demo groups themes locally.")}</small>
              </>
            ) : (
              <p>{prompt}</p>
            )}
          </section>
          {stage === 'rejected' && <Alert tone="warning">{siteText("已拒绝读取，计划已保留，没有消耗额度。", "Access denied. The plan was saved and no credits were used.")}</Alert>}
          {planning ? (
            <AgentPlan
              items={steps}
              onChange={arrange}
              disabled={!prompt.trim() || !selected.length || used >= 5}
              onRun={(items) => {
                queueUp(items);
                go('approval');
              }}
            />
          ) : stage === 'approval' ? (
            <ToolApproval
              title={siteText("允许研究助手读取 ", "Allow access to ") + selected.length + siteText(" 条访谈？", " interviews?")}
              description={
                siteText("仅限本次计划 · ", "This plan only · ") + selected.map((s) => s.id).join('、') + siteText("。允许后使用 1 条模拟额度。", ". Approval uses one sample credit.")
              }
              onApprove={() => {
                charge(used + 1);
                if (!used) renew(Date.now() + 300000);
                go('running');
              }}
              onReject={() => go('rejected')}
            />
          ) : (
            <section className="wf-paper squircle">
              <div className="wf-row">
                <h2 aria-live="polite">
                  {stage === 'done'
                    ? siteText("分析完成", "Complete")
                    : stage === 'stopped'
                      ? siteText("已停止", "Stopped")
                      : stage === 'error'
                        ? siteText("等待重试", "Retry pending")
                        : siteText("正在分析", "Analyzing")}
                </h2>
                <small>
                  {index} / {queue.length} {siteText("步", "steps")}
                </small>
              </div>
              <ThoughtChain items={progress} />
              {stage === 'running' && (
                <div className="wf-actions">
                  <Button variant="secondary" onClick={() => go('stopped')}>
                    {siteText("停止", "Stop")}
                  </Button>
                  <Button variant="ghost" onClick={() => go('error')}>
                    {siteText("模拟中断", "Simulate failure")}
                  </Button>
                </div>
              )}
              {stage === 'stopped' && (
                <Button variant="soft" onClick={() => go('running')}>
                  {siteText("继续执行", "Resume")}
                </Button>
              )}
              {stage === 'error' && (
                <Alert tone="danger" onRetry={() => go('running')}>
                  {siteText("处理「", "Interrupted at “")}{queue[index]?.title}{siteText("」时中断。已保留前面", "”. Saved the previous ")} {index} {siteText("步。", " steps.")}
                </Alert>
              )}
            </section>
          )}
          {!!results.length && (
            <section className="wf-paper squircle">
              <h2>
                <Icon name="file" size={18} />
                {siteText("研究报告", "Report")}
              </h2>
              <ToolCall variant="chip" name="read_interviews" status="success" output={outputs.read} />
              {results.slice(1).map((s) => (
                <div key={s.id}>
                  <h3>{s.title}</h3>
                  <p>{outputs[s.id]}</p>
                </div>
              ))}
            </section>
          )}
        </div>
        <aside className="wf-stack">
          <section className="wf-paper squircle">
            <div className="wf-row">
              <h2>
                <Icon name="folder" size={17} />
                {siteText("样本范围", "Sample scope")}
              </h2>
              <small>{siteText("已选", "Selected")} {selected.length} {siteText("条", "records")}</small>
            </div>
            {samples.map(([topic, text], i) => (
              <Checkbox
                key={i}
                label={
                  <span>
                    {siteText("访谈 0", "Interview 0")}{i + 1} · {topic}
                    <small>{text}</small>
                  </span>
                }
                checked={included[i]}
                disabled={!planning}
                onChange={() => choose(included.map((v, j) => (i === j ? !v : v)))}
              />
            ))}
            {!selected.length && <small role="alert">{siteText("请至少选择一条访谈。", "Select at least one interview.")}</small>}
          </section>
          <QuotaBanner
            limit={5}
            used={used}
            resetAt={reset}
            onRefresh={() => {
              charge(0);
              renew(undefined);
            }}
          />
          <MemoryChips items={memories} onChange={remember} compact />
          <small>{siteText("演示偏好仅留在当前页面，不会跨会话保存。", "Preferences are saved on this page only.")}</small>
        </aside>
      </div>
    </>
  );
}
