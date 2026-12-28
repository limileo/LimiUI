import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Select, Switch } from '@/components/ui';
import { groups, entries } from '../catalog';
import { blockCatalog, pathFor } from '../products';
import { siteLocale, siteText as t } from '../language';
import { siteHref } from '../site-path';
import { Icon } from '../shared';
import type { mount } from './editor';

declare const UI_PLAYGROUND: { editor: string; frame: string; notices: string };
type Editor = ReturnType<typeof mount>;
type Sample = { id: string; name: string; example: string };
type Resources = { mount: typeof mount; demos: Sample[]; frameHTML: string };
type Run = { id: number; code: string };
const sections = [
  ...groups.map(group => ({ title: group.title, items: group.items.map(({ id, name }) => ({ id, name })) })),
  { title: t('组合模块', 'Blocks'), items: blockCatalog.map(b => ({
    id: b.sourceId.startsWith('blocks/') ? b.sourceId : 'recipes/' + b.sourceId, name: b.name,
  })) },
];
const keyFor = (id: string) => 'limiui:playground:' + id;
const getId = () => new URLSearchParams(location.search).get('example') ?? 'button';

export function PlaygroundPage({ dark }: { dark: boolean }) {
  const [id, setId] = useState(getId);
  const [resources, setResources] = useState<Resources>();
  const [failure, setFailure] = useState(false);
  const [attempt, retry] = useState(0);
  const [auto, setAuto] = useState(true);
  const drafts = useRef(new Map<string, string>());

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setFailure(false);
    async function load() {
      const [editor, response, frameSource] = await Promise.all([
        import(UI_PLAYGROUND.editor) as Promise<{ mount: typeof mount }>,
        fetch(siteHref('/catalog.json'), { signal }),
        fetch(UI_PLAYGROUND.frame, { signal }),
      ]);
      if (!response.ok || !frameSource.ok) throw Error('resources');
      const frameHTML = await frameSource.text();
      const { demos } = await response.json() as { demos: Sample[] };
      if (!demos?.length || !editor.mount) throw Error('resources');
      if (!signal.aborted) setResources({ mount: editor.mount, demos, frameHTML });
    }
    load().catch(() => { if (!signal.aborted) setFailure(true); });
    return () => controller.abort();
  }, [attempt]);

  const sample = resources?.demos.find(d => d.id === id) ?? resources?.demos[0];
  function choose(next: string) {
    const url = new URL(location.href);
    url.searchParams.set('example', next);
    history.replaceState(null, '', url);
    setId(next);
  }
  return <main className="live-page">
    <div className="live-heading">
      <h1>{t('在线编辑器', 'Playground')}</h1>
      {sample && <Select aria-label={t('选择示例', 'Choose example')} value={sample.id} onChange={e => choose(e.target.value)}>
        {sections.map(s => <optgroup key={s.title} label={s.title}>
          {s.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </optgroup>)}
      </Select>}
    </div>
    {resources && sample
      ? <Workspace key={sample.id} {...{ sample, dark, auto, setAuto }} frameHTML={resources.frameHTML} mountEditor={resources.mount} drafts={drafts.current} />
      : <div role="status" className="live-loading">{failure ? <>
        {t('编辑器加载失败', 'Could not load the editor')}
        <Button variant="secondary" onClick={() => retry(i => i + 1)}>{t('重试', 'Retry')}</Button>
      </> : t('正在加载编辑器…', 'Loading editor…')}</div>}
  </main>;
}

type Props = {
  sample: Sample; dark: boolean; auto: boolean; setAuto: (auto: boolean) => void;
  frameHTML: string; mountEditor: typeof mount; drafts: Map<string, string>;
};

function Workspace({ sample, dark, auto, setAuto, frameHTML, mountEditor, drafts }: Props) {
  const { id, name, example } = sample;
  // A draft may be restored for editing, but only bundled examples run on load.
  const [initial] = useState(() => {
    if (drafts.has(id)) return drafts.get(id)!;
    try { return sessionStorage.getItem(keyFor(id)) ?? example; } catch { return example; }
  });
  const [text, setText] = useState(initial);
  const [copied, setCopied] = useState('');
  const editor = useRef<Editor | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<Run>({ id: 1, code: example });
  const [restored, setRestored] = useState(initial !== example);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [response, setResponse] = useState<{ id: number; error: string }>();
  const [port, setPort] = useState<MessagePort>();
  const channel = useRef<MessagePort | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const pending = run.code !== text;
  const error = response?.id === run.id ? response.error : '';
  const submit = useCallback((code: string) => {
    setRestored(false);
    setRun(prev => ({ id: prev.id + 1, code }));
  }, []);

  useEffect(() => {
    const instance = mountEditor(host.current!, t('TSX 代码', 'TSX code'), initial, value => {
      setText(value);
      setRestored(false);
      drafts.set(id, value);
      try {
        if (value === example) sessionStorage.removeItem(keyFor(id));
        else sessionStorage.setItem(keyFor(id), value);
      } catch { /* In-memory edits remain usable without storage. */ }
    });
    editor.current = instance;
    return () => { instance.destroy(); editor.current = null; };
  }, [id, example, initial, mountEditor, drafts]);

  useEffect(() => {
    if (!auto || !pending || restored) return;
    const timer = setTimeout(() => submit(text), 500);
    return () => clearTimeout(timer);
  }, [auto, pending, restored, text, submit]);

  useEffect(() => {
    if (port) return;
    const timer = setTimeout(() => { channel.current?.close(); setFailed(true); }, 15000);
    return () => clearTimeout(timer);
  }, [port, attempt]);

  useEffect(() => () => { channel.current?.close(); }, [attempt]);
  useEffect(() => {
    port?.postMessage({ ...run, locale: siteLocale, dark });
  }, [port, run, dark]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(''), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  function connect() {
    if (port || !frame.current?.contentWindow) return;
    const { port1, port2 } = new MessageChannel();
    channel.current = port1;
    port1.onmessage = ({ data }) => {
      if (data?.ready === true) {
        setPort(port1);
        setFailed(false);
      } else if (typeof data?.id === 'number' && typeof data.error === 'string') {
        setResponse({ id: data.id, error: data.error.slice(0, 1200) });
      }
    };
    // No source sent through the window. The opaque iframe gets a dedicated channel.
    frame.current.contentWindow.postMessage('limi:connect', '*', [port2]);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(t('已复制', 'Copied'));
    } catch {
      editor.current?.select();
      setCopied(t('请手动复制', 'Copy manually'));
    }
  }
  const shortcut = navigator.platform.includes('Mac') ? '⌘ ↵' : 'Ctrl ↵';
  const doc = pathFor(id, entries);
  return <>
    <div className="live-toolbar">
      <a className="live-doc" href={siteHref(doc + '/')}>
        <Icon name="book" size={16} />{t('查看文档', 'Read docs')}
      </a>
      <div className="live-actions">
        <Switch label={t('自动运行', 'Auto-run')} checked={auto} onChange={e => setAuto(e.target.checked)} />
        <Button onClick={() => submit(text)} aria-keyshortcuts="Control+Enter Meta+Enter">
          <Icon name="play" animated />{t('运行', 'Run')}<kbd>{shortcut}</kbd>
        </Button>
      </div>
    </div>
    <div className="live-panels squircle">
      <section className="live-source" aria-label={t('代码编辑器', 'Code editor')}>
        <div className="live-bar">
          <strong><Icon name="code" size={16} />App.tsx</strong>
          <div>
            <Button size="sm" variant="ghost" disabled={text === example} onClick={() => {
              editor.current?.reset(example);
              submit(example);
            }}><Icon name="reset" size={15} animated />{t('重置', 'Reset')}</Button>
            <Button size="sm" variant="ghost" onClick={copy}>
              <Icon name={copied ? 'check' : 'copy'} size={15} animated />
              <span aria-live="polite">{copied || t('复制', 'Copy')}</span>
            </Button>
          </div>
        </div>
        <div className="live-editor" ref={host} onKeyDownCapture={event => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault();
            event.stopPropagation();
            submit(text);
          }
        }} />
      </section>
      <section className="live-result" aria-label={t('运行结果', 'Result')}>
        <div className="live-bar">
          <strong><Icon name="eye" size={16} />{t('预览', 'Preview')}</strong>
          <span className="live-status" role="status">{failed ? t('加载失败', 'Failed to load')
            : restored ? t('已恢复草稿，请运行', 'Draft restored · Run to preview')
            : pending ? t('尚未运行', 'Not run yet')
            : response?.id !== run.id ? t('运行中…', 'Running…')
            : error ? t('运行出错', 'Error') : t('运行成功', 'Ready')}</span>
        </div>
        {failed ? <div className="live-loading">
          <Button variant="secondary" onClick={() => { setFailed(false); retry(n => n + 1); }}>{t('重新加载预览', 'Reload preview')}</Button>
        </div> : <iframe key={attempt} ref={frame} title={name + t(' 示例预览', ' example preview')} sandbox="allow-scripts"
          referrerPolicy="no-referrer" srcDoc={frameHTML} onLoad={connect} />}
        {error && <pre className="live-error" role="alert">{error}</pre>}
      </section>
    </div>
    <div className="live-notes">
      <span>{t('代码在浏览器内运行。支持 React、LimiUI、图标和组合模块。', 'Runs in your browser with React, LimiUI, icons and blocks.')}</span>
      <a href={UI_PLAYGROUND.notices} target="_blank" rel="noreferrer">{t('第三方许可', 'Third-party licenses')}</a>
    </div>
  </>;
}
