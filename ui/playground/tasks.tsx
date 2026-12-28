import { useRef, useState } from 'react';
import { useLimiLocale, Avatar, Badge, Button, Card, Checkbox, Input, Progress, SearchField } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

const hiddenParts: string[] = [];

export default function TaskList({ hidden = hiddenParts, photo }: { hidden?: string[]; photo?: string }) {
  const { localize } = useLimiLocale();
  const initial = [
    { title: localize("整理内测反馈", "Review beta feedback"), owner: localize("刘可", "Ke Liu"), tag: localize("产品", "Product"), done: true },
    { title: localize("确认首页设计", "Approve home page"), owner: localize("陈晨", "Chen Chen"), tag: localize("设计", "Design"), done: true },
    { title: localize("适配手机导航", "Adapt mobile navigation"), owner: localize("周言", "Yan Zhou"), tag: localize("开发", "Engineering"), done: false },
    { title: localize("更新组件文档", "Update component docs"), owner: localize("刘可", "Ke Liu"), tag: localize("产品", "Product"), done: false },
    { title: localize("检查深色主题", "Check dark mode"), owner: localize("陈晨", "Chen Chen"), tag: localize("设计", "Design"), done: false },
  ];
  const list = useRef<HTMLDivElement>(null);
  const [tasks, setTasks] = useState(initial);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const query = hidden.includes('SearchField') ? '' : search.trim().toLowerCase();
  const rows = tasks.map((task, index) => ({ ...task, index }))
    .filter(task => task.title.toLowerCase().includes(query));
  const completed = tasks.filter(task => task.done).length;

  return <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <strong style={{ fontSize: 16, marginRight: 'auto' }}>{localize("官网上线清单", "Launch checklist")}</strong>
      {!hidden.includes('SearchField') && <div data-piece="SearchField" style={{ width: 166, maxWidth: '100%' }}>
        <SearchField placeholder={localize("搜索任务", "Find tasks")} value={search} onChange={e => setSearch(e.target.value)} />
      </div>}
    </div>
    {!hidden.includes('Progress') && <div data-piece="Progress">
      <Progress label={localize("已完成 ", "Completed ") + completed + ' / ' + tasks.length + localize(" 项", " tasks")} value={completed} max={tasks.length} />
    </div>}
    <div ref={list} style={{ maxHeight: 264, overflow: 'auto' }}>
      {rows.map(task => <div key={tasks.length - task.index} style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px',
        borderBottom: '1px solid var(--limi-border-divider)',
      }}>
        <Checkbox style={{ flex: 1, minWidth: 0 }} checked={task.done}
          onChange={() => setTasks(tasks.map((t, i) => i === task.index ? { ...t, done: !t.done } : t))}
          label={<span style={{ textDecoration: task.done ? 'line-through' : 'none',
            color: task.done ? 'var(--limi-fg-muted)' : 'var(--limi-fg)', overflowWrap: 'anywhere',
            transition: 'color var(--limi-motion-rest)' }}>{task.title}</span>} />
        {!hidden.includes('Badge') && <span data-piece="Badge">
          <Badge tone={task.tag === localize("开发", "Engineering") ? 'success' : task.tag === localize("产品", "Product") ? 'info' : 'warning'}>{task.tag}</Badge>
        </span>}
        {!hidden.includes('Avatar') && <span data-piece="Avatar" title={task.owner}>
          <Avatar name={task.owner} src={task.owner === localize("陈晨", "Chen Chen") ? photo : undefined} size={28} />
        </span>}
      </div>)}
      {rows.length === 0 && <div role="status" style={{ padding: 24, textAlign: 'center' }}>{localize("没有匹配的任务", "No matching tasks")}</div>}
    </div>
    {!hidden.includes('Input') && <form data-piece="Input" style={{ display: 'flex', gap: 8 }}
      onSubmit={event => {
        event.preventDefault();
        if (!draft.trim()) return;
        setTasks([{ title: draft.trim(), tag: localize("产品", "Product"), owner: localize("刘可", "Ke Liu"), done: false }, ...tasks]);
        setSearch('');
        setDraft('');
        list.current?.scrollTo(0, 0);
      }}>
      <Input aria-label={localize("新任务", "New task")} placeholder={localize("添加一项任务…", "Add a task…")} value={draft} style={{ minWidth: 0 }}
        onChange={e => setDraft(e.target.value)} maxLength={64} />
      <Button type="submit" disabled={!draft.trim()}><Icon name="plus" size={15} />{localize("添加", "Add")}</Button>
    </form>}
  </Card>;
}
