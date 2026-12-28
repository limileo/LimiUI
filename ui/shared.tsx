import { siteText } from './language';
import { useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl, buttonClassName } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { recipes } from './catalog';
import { playgroundHref } from './site-path';
import { name as packageName } from './package.json';

export { Icon };

// 生产构建可能把 280ms 压缩成 .28s。兼容独立时长与「时长 + 曲线」两种变量。
export function durationMs(value: string) {
  const match = /^([\d.]+)(ms|s)(?:\s|$)/.exec(value.trim());
  if (!match) return 0;
  return Math.round(Number(match[1]) * (match[2] === 's' ? 1000 : 1));
}

declare const UI_SOURCE_BASE: string;
declare const UI_SOURCES: Record<string, string>;
declare const UI_ARCHIVE: string;
declare const UI_DOWNLOAD: string;

export function Download() {
  return (
    <a className={buttonClassName({ size: 'md' })} aria-label={siteText("下载组件包", "Download")} href={UI_DOWNLOAD} download={UI_ARCHIVE}>
      <Icon name="download" size={16} animated /> <span>{siteText("下载组件包", "Download")}</span>
    </a>
  );
}

// 只为示例中的字符串、关键字和组件名上色。保留纯文本供选择与复制。
export function Highlight({ text }: { text: string }) {
  const parts = text.split(/('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\b(?:import|export|from|default|function|const|return|if|true|false|undefined|type|new|[A-Z][A-Za-z0-9]*)\b)/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const kind = /^['"]/.test(part) ? 'string' : /^[A-Z]/.test(part) ? 'name' : 'keyword';
    return <span key={i} className={kind}>{part}</span>;
  });
}

export function useCopyText(text: string) {
  const [status, setStatus] = useState('');
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 1800);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(siteText("已复制", "Copied"));
    } catch {
      if (ref.current) window.getSelection()?.selectAllChildren(ref.current);
      setStatus(siteText("请手动复制", "Copy manually"));
    }
  }

  return { status, ref, copy };
}

export function Code({ text, language = 'TSX' }: { text: string; language?: string }) {
  const { status, ref, copy } = useCopyText(text);
  return (
    <div className="snippet squircle">
      <div>
        <span>{language}</span>
        <Button size="sm" variant="ghost" onClick={copy}>
          <Icon name={status === siteText("已复制", "Copied") ? 'check' : 'copy'} size={15} animated />
          <span aria-live="polite">{status || siteText("复制代码", "Copy code")}</span>
        </Button>
      </div>
      <pre data-language={language}><code ref={ref}>{language === 'Shell'
        ? text.split(/(\s+)/).map((word, index) => /\S/.test(word) ? <span key={index}>{word}</span> : word)
        : <Highlight text={text} />}</code></pre>
    </div>
  );
}

export function Source({ id }: { id: string }) {
  return UI_SOURCE_BASE
    ? <ExampleLoader key={id} id={id} />
    : <SourceCode id={id} example={UI_SOURCES[id]} />;
}

function ExampleLoader({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0);
  const [example, setExample] = useState<string | null>();
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch(UI_SOURCE_BASE + id + '.json', { signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const text: unknown = await response.json();
        if (typeof text !== 'string') throw new Error('Invalid example');
        if (!signal.aborted) setExample(text);
      } catch {
        if (!signal.aborted) setExample(null);
      }
    }
    void load();
    return () => controller.abort();
  }, [id, attempt]);

  if (typeof example === 'string') return <SourceCode id={id} example={example} />;
  return (
    <div className="source source-status">
      <span role="status">{example === null ? siteText('示例加载失败', 'Could not load example')
        : siteText('正在加载示例…', 'Loading example…')}</span>
      {example === null && <Button size="sm" variant="secondary" onClick={() => {
        setExample(undefined);
        setAttempt(value => value + 1);
      }}>{siteText('重试', 'Retry')}</Button>}
    </div>
  );
}

function SourceCode({ id, example }: { id: string; example: string }) {
  const [target, setTarget] = useState(() => {
    try { return localStorage.getItem('limiui:imports') === 'local' ? 'local' : 'package'; }
    catch { return 'package'; }
  });
  const isBlock = id.startsWith('blocks/');
  const setup = siteText('', '// Wrap this example in <LimiProvider locale="en-US"> and set lang="en-US" on the page.\n');
  const text = "'use client';\n\n" + setup + (target === 'local'
    ? (isBlock ? "import '@/components/ui/blocks.css';\n" : '') + example
    : `import '${packageName}/styles.css';\n` +
      (isBlock ? `import '${packageName}/blocks.css';\n` : '') +
      example.replaceAll('@/components/ui', packageName));
  return (
    <div className="source">
      <SegmentedControl label={siteText("导入方式", "Import method")} value={target} onChange={key => {
          setTarget(key);
          try { localStorage.setItem('limiui:imports', key); } catch { /* 离线禁用存储时只记录本页 */ }
        }}
        options={[{ value: 'package', label: siteText("独立安装", "Package") }, { value: 'local', label: siteText("项目内引用", "Local source") }]} />
      {UI_SOURCE_BASE && <a className="install-link" href={playgroundHref(
        recipes.some(recipe => recipe.id === id) ? 'recipes/' + id : id
      )}><Icon name="code" size={14} />{siteText('在线编辑', 'Open playground')}</a>}
      {target === 'package' && <a className="install-link" href="#guide">{siteText("安装组件包", "Install package")} <Icon name="arrow" size={14} /></a>}
      <Code key={target} text={text} />
    </div>
  );
}
