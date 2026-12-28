import { avatarPhoto } from './avatar-photo';
import { siteText } from './language';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, SegmentedControl, Switch } from '@/components/ui';
import type { IconName } from '@/components/ui/icons';
import { durationMs, Highlight, Icon } from './shared';
import { entries } from './catalog';
import ResearchAssistant from './playground/assistant';
import Traffic from './playground/analytics';
import TaskList from './playground/tasks';

declare const UI_SOURCES: Record<string, string>;

function part(name: string, label: string, icon: IconName) {
  const { id } = entries.find(entry => entry.name === name)!;
  return { name, label, icon, id };
}

const scenes = [
  { value: 'assistant', title: siteText("AI 对话", "AI chat"), icon: 'chat', Demo: ResearchAssistant, parts: [
    part('Thinking', siteText("思考过程", "Reasoning steps"), 'pulse'),
    part('RankChart', siteText("反馈排行", "Top feedback"), 'bars'),
    part('Sources', siteText("参考来源", "Sources"), 'book'),
    part('ModelPicker', siteText("模型选择", "Model"), 'model'),
    part('ReasoningPicker', siteText("推理强度", "Reasoning effort"), 'gauge'),
  ] },
  { value: 'analytics', title: siteText("数据看板", "Dashboard"), icon: 'dashboard', Demo: Traffic, parts: [
    part('SegmentedControl', siteText("统计周期", "Period"), 'calendar'),
    part('Button', siteText("导出数据", "Export"), 'download'),
    part('Badge', siteText("环比标签", "Change"), 'trend'),
    part('AreaChart', siteText("访问趋势", "Traffic"), 'pulse'),
    part('RankChart', siteText("流量来源", "Sources"), 'bars'),
  ] },
  { value: 'tasks', title: siteText("任务管理", "Tasks"), icon: 'list', Demo: TaskList, parts: [
    part('SearchField', siteText("任务搜索", "Search"), 'search'),
    part('Progress', siteText("完成进度", "Progress"), 'target'),
    part('Badge', siteText("分类标签", "Categories"), 'bookmark'),
    part('Avatar', siteText("负责人", "Owner"), 'users'),
    part('Input', siteText("添加任务", "Add task"), 'plus'),
  ] },
] as const;
type Scene = typeof scenes[number]['value'];
const tabs = scenes.map(scene => ({
  value: scene.value,
  label: <><Icon name={scene.icon} size={16} animated />{scene.title}</>,
}));

// 预览和复制使用同一份 TSX。仅写入配置，不导出用户在预览里输入的内容。
export function sceneSource(text: string, hidden: string[]) {
  return "'use client';\n\nimport 'limiui/styles.css';\n" + text
    .replaceAll('@/components/ui', 'limiui')
    .replace('const hiddenParts: string[] = [];', 'const hiddenParts: string[] = ' + JSON.stringify(hidden) + ';')
    .replace(/ data-piece="\w+"/g, '');
}

const useMeasure = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function HomeLab() {
  const [scene, changeScene] = useState<Scene>('assistant');
  const [settings, configure] = useState<Partial<Record<Scene, string[]>>>({});
  const [code, viewCode] = useState(false);
  const [feedback, report] = useState('');
  const [revision, reset] = useState(0);
  const [spot, point] = useState('');
  const preview = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLElement>(null);
  const before = useRef(new Map<Element, DOMRect>());
  const { Demo, title, parts } = scenes.find(item => item.value === scene)!;
  const hidden = settings[scene] ?? [];
  const getSource = () => sceneSource(UI_SOURCES['playground/' + scene], hidden);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => report(''), 1800);
    return () => clearTimeout(timer);
  }, [feedback]);

  function toggle(name: string) {
    const root = preview.current;
    if (root && !code) {
      for (const node of root.querySelectorAll('.limi-card, .limi-card > *, [data-piece]')) {
        before.current.set(node, node.getBoundingClientRect());
      }
    }
    configure({ ...settings, [scene]: hidden.includes(name) ? hidden.filter(n => n !== name) : [...hidden, name] });
    report('');
  }

  useMeasure(() => {
    const root = preview.current;
    if (!root) return;
    for (const item of root.querySelectorAll<HTMLElement>('[data-piece]')) {
      item.toggleAttribute('data-inspected', item.dataset.piece === spot);
    }
    if (!before.current.size) return;
    const styles = getComputedStyle(root);
    const duration = durationMs(styles.getPropertyValue('--limi-time-move'));
    const easing = styles.getPropertyValue('--limi-ease-standard').trim();
    // 布局已在目标位置。由旧坐标回到原位，连续开关时从屏幕上的当前位置接续。
    if (duration && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const items = Array.from(before.current.keys()).filter(el => el.isConnected);
      for (const el of items) el.getAnimations().filter(a => a.id === 'bench-move').forEach(a => a.cancel());
      const card = root.querySelector('.limi-card');
      const delta = new Map(items.map(el => {
        const old = before.current.get(el)!;
        const now = el.getBoundingClientRect();
        return [el, { x: old.left - now.left, y: old.top - now.top }];
      }));
      if (card && before.current.has(card)) {
        const start = before.current.get(card)!.height;
        const end = card.getBoundingClientRect().height;
        if (start !== end) card.animate({ height: [start + 'px', end + 'px'] }, { duration, easing, id: 'bench-move' });
      }
      for (const [el, shift] of delta) {
        const parent = el.parentElement?.closest('.limi-card, .limi-card > *');
        const offset = parent && delta.get(parent);
        const x = shift.x - (offset?.x ?? 0);
        const y = shift.y - (offset?.y ?? 0);
        if (el !== card && (x || y)) {
          el.animate([{ translate: x + 'px ' + y + 'px' }, { translate: '0 0' }], { duration, easing, id: 'bench-move' });
        }
      }
    }
    before.current.clear();
  }, [spot, settings]);

  function showSource(open: boolean) {
    viewCode(open);
    const bounds = preview.current?.getBoundingClientRect();
    if (bounds && bounds.top < 0) preview.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(getSource());
      report(siteText("已复制", "Copied"));
    } catch {
      showSource(true);
      requestAnimationFrame(() => {
        if (source.current) window.getSelection()?.selectAllChildren(source.current);
      });
      report(siteText("请手动复制", "Copy manually"));
    }
  }

  return <section className="store-section home-lab" aria-label={siteText("组件实验室", "Component lab")}>
    <div className="store-row">
      <div>
        <h2>{siteText("组件实验室", "Component lab")}</h2>
        <p>{siteText("按需搭配组件，复制可运行的 React 代码。", "Combine components and copy a runnable React example.")}</p>
      </div>
      <SegmentedControl className="bench-tabs" label={siteText("选择产品场景", "Choose a use case")} value={scene} options={tabs}
        onChange={next => { changeScene(next); point(''); report(''); }} />
    </div>
    <div className="bench squircle">
      <div className="bench-stage" ref={preview}>
        <div className="bench-paper" hidden={code} key={scene + revision}>
          <Demo hidden={hidden} photo={avatarPhoto} />
        </div>
        {code && <div className="bench-code snippet squircle" key={scene}>
          <div><span>{title} · TSX</span><a className="market-text" href="#guide">{siteText("安装组件包", "Install package")} <Icon name="arrow" size={14}/></a></div>
          <pre tabIndex={0} aria-label={title + siteText("源码", "Source")}><code ref={source}><Highlight text={getSource()} /></code></pre>
        </div>}
      </div>
      <div className="bench-config">
        <div className="store-row">
          <h3>{siteText("组件配置", "Components")}</h3>
          <button type="button" className="bench-reset squircle" onClick={() => {
            configure({ ...settings, [scene]: [] }); reset(n => n + 1); report(''); point('');
          }}><Icon name="reset" size={15} animated />{siteText("重置", "Reset")}</button>
        </div>
        <div className="bench-parts">
          {parts.map(({ name, id, label, icon }) =>
            <div className="bench-part squircle" key={name} data-enabled={!hidden.includes(name)}
              onPointerEnter={e => { if (e.pointerType === 'mouse') point(name); }}
              onPointerLeave={() => point('')}
              onFocus={e => { if (e.target.matches(':focus-visible')) point(name); }}
              onBlur={() => point('')}>
              <a href={'#' + id} title={siteText("查看 ", "View ") + name + siteText(" 文档", " docs")}>
                <span className="bench-icon squircle"><Icon name={icon} size={18} animated /></span>
                <span><strong>{label}</strong><code>{name}</code></span>
              </a>
              <Switch aria-label={label} checked={!hidden.includes(name)} onChange={() => toggle(name)} />
            </div>)}
        </div>
        <div className="bench-actions">
          <Button variant="secondary" onClick={() => showSource(!code)} aria-expanded={code}>
            <Icon name={code ? 'eye' : 'code'} size={16} animated />{code ? siteText("返回预览", "Show preview") : siteText("查看代码", "View code")}
          </Button>
          <Button onClick={copy}>
            <Icon name={feedback === siteText("已复制", "Copied") ? 'check' : 'copy'} size={15} animated />
            <span aria-live="polite">{feedback || siteText("复制代码", "Copy code")}</span>
          </Button>
        </div>
      </div>
    </div>
  </section>;
}
