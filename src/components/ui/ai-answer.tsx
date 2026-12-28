'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

const icons = {
  code: <path d="m6 5-5 5 5 5m8-10 5 5-5 5m-2-13L8 18" />,
  copy: <><rect x="6" y="6" width="11" height="11" rx="2.5" /><path d="M3 13H2.8A1.8 1.8 0 0 1 1 11.2V3a2 2 0 0 1 2-2h8.2A1.8 1.8 0 0 1 13 2.8V3" /></>,
  check: <path d="m3 10 4.5 4.5L17 5" />,
  down: <path d="m5 8 5 5 5-5" />,
  source: <><path d="M2 4q4-2 8 0 4-2 8 0v12q-4-2-8 0-4-2-8 0Zm8 0v12" /></>,
  open: <path d="M5 15 15 5m-9 0h9v9" />,
  next: <path d="m8 5 5 5-5 5" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
};

function Mark({ name }: { name: keyof typeof icons }) {
  const copy = name === 'copy' || name === 'check';
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={copy ? 'limi-icon-pair' : undefined}>
      {copy ? <>
        <g data-visible={name === 'copy'}>{icons.copy}</g>
        <g data-visible={name === 'check'}>{icons.check}</g>
      </> : icons[name]}
    </svg>
  );
}

// 三种来源入口共用白名单。拒绝协议相对地址、反斜杠、控制符和带凭证的网址。
function safeHref(href?: string) {
  if (!href || /[\s\\]/.test(href) || Array.from(href).some(c => c.charCodeAt(0) < 32)) return;
  if (/^(?:#|\?|\.{1,2}\/|\/(?!\/))/.test(href)) return href;
  if (!/^https?:\/\/[^/]/i.test(href)) return;
  try {
    const url = new URL(href);
    if (!url.username && !url.password) return href;
  } catch { /* 无效链接只呈现可见标题。 */ }
}

function linkProps(href: string) {
  return { href, target: /^https?:/i.test(href) ? '_blank' : undefined, rel: 'noopener noreferrer' };
}

export type StreamingTextProps = {
  text: string;
  streaming?: boolean;
  className?: string;
};

export function StreamingText({ text, streaming = false, className = '' }: StreamingTextProps) {
  return (
    <span className={`limi-stream ${className}`} aria-busy={streaming} dir="auto">
      {text}{streaming && <span className="limi-stream-caret" aria-hidden="true" />}
    </span>
  );
}

export type CodeBlockProps = {
  filename?: string;
  lineNumbers?: boolean;
  collapseAfter?: number;
  code: string;
  language?: string;
  className?: string;
};

export function CodeBlock({
  code,
  language,
  filename,
  lineNumbers,
  collapseAfter,
  className = '',
}: CodeBlockProps) {
  const { t } = useLimiLocale();
  const content = useRef<HTMLElement>(null);
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [message, setMessage] = useState('');
  useEffect(() => () => clearTimeout(reset.current), []);

  const [expanded, expand] = useState(false);
  const lines = code.split('\n');
  const limit = collapseAfter && collapseAfter >= 1 ? Math.floor(collapseAfter) : lines.length;
  const shown = expanded ? lines : lines.slice(0, limit);
  async function copy() {
    const node = content.current;
    if (!node) return;
    try {
      await navigator.clipboard.writeText(code);
      if (node !== content.current) return;
      setMessage(t('已复制'));
    } catch {
      if (node !== content.current) return;
      expand(true);
      requestAnimationFrame(() => {
        if (node === content.current) window.getSelection()?.selectAllChildren(node);
      });
      setMessage(t('请手动复制'));
    }
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setMessage(''), 1800);
  }

  return (
    <div className={`limi-code-block ${className}`} dir="ltr">
      <div className="limi-code-bar">
        <Mark name="code" />
        <span>{filename || language || t('纯文本')}</span>
        <button type="button" className="limi-answer-button" onClick={copy} disabled={!code}>
          <Mark name={message === t('已复制') ? 'check' : 'copy'} />
          <span aria-live="polite">{message || t('复制')}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={language ? language + t(' 代码') : t('代码')}>
        <code ref={content}>
          {lineNumbers
            ? shown.map((line, i) => (
                <span className="limi-code-line" data-n={i + 1} key={i}>
                  {line}
                  {i < shown.length - 1 ? '\n' : ''}
                </span>
              ))
            : shown.join('\n')}
        </code>
      </pre>
      {limit < lines.length && (
        <button
          type="button"
          className="limi-answer-button limi-code-expand"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {expanded ? t('收起代码') : t('展开其余 {0} 行', lines.length - limit)}
        </button>
      )}
    </div>
  );
}

// 每段独立解析。未闭合的行内标记保持文本，围栏未闭合时照常输出已接收的代码。
function inline(text: string): ReactNode[] {
  const tokens = /\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\[\]\n]+\]\([^()\s]+\)/g;
  const parts: ReactNode[] = [];
  let start = 0;
  for (const match of text.matchAll(tokens)) {
    const token = match[0];
    const key = match.index;
    if (key > start) parts.push(text.slice(start, key));
    start = key + token.length;
    if (token.startsWith('`')) parts.push(<code key={key}>{token.slice(1, -1)}</code>);
    else if (token.startsWith('**')) parts.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith('*')) parts.push(<em key={key}>{token.slice(1, -1)}</em>);
    else {
      const split = token.indexOf('](');
      const href = safeHref(token.slice(split + 2, -1));
      const label = token.slice(1, split);
      parts.push(href ? <a key={key} {...linkProps(href)}>{label}</a> : label);
    }
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
}

export type MarkdownProps = {
  children: string;
  streaming?: boolean;
  className?: string;
};

const headings = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
const heading = /^(#{1,6})\s+(.+)/;
const listItem = /^([-*+]|\d+\.)\s+(.+)/;
const fence = /^(`{3,}|~{3,})\s*([^\s]*)/;
const quote = /^>\s?/;

export function Markdown({ children, streaming = false, className = '' }: MarkdownProps) {
  const blocks: ReactNode[] = [];
  const lines = children.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const key = i;
    const line = lines[i++];
    if (!line.trim()) continue;
    const opening = line.match(fence);
    const title = line.match(heading);
    const item = line.match(listItem);
    if (opening) {
      const start = i;
      const end = new RegExp('^' + opening[1][0] + '{' + opening[1].length + ',}\\s*$');
      while (i < lines.length && !end.test(lines[i])) i++;
      blocks.push(<CodeBlock key={key} language={opening[2]} code={lines.slice(start, i).join('\n')} />);
      if (i < lines.length) i++;
    } else if (title) {
      const H = headings[title[1].length - 1];
      blocks.push(<H key={key}>{inline(title[2])}</H>);
    } else if (item) {
      const ordered = item[1].endsWith('.');
      const List = ordered ? 'ol' : 'ul';
      const rows = [<li key={key}>{inline(item[2])}</li>];
      while (i < lines.length) {
        const next = lines[i].match(listItem);
        if (!next || next[1].endsWith('.') !== ordered) break;
        rows.push(<li key={i++}>{inline(next[2])}</li>);
      }
      blocks.push(<List key={key} start={ordered ? parseInt(item[1], 10) : undefined}>{rows}</List>);
    } else if (quote.test(line)) {
      while (i < lines.length && quote.test(lines[i])) i++;
      blocks.push(<blockquote key={key}>{inline(lines.slice(key, i).map(s => s.replace(quote, '')).join('\n'))}</blockquote>);
    } else {
      while (i < lines.length && lines[i].trim() && ![fence, heading, listItem, quote].some(re => re.test(lines[i]))) i++;
      blocks.push(<p key={key}>{inline(lines.slice(key, i).join('\n'))}</p>);
    }
  }
  return <div className={`limi-markdown ${className}`} aria-busy={streaming}>{blocks}</div>;
}

export type SourceItem = {
  id: string;
  title: string;
  description?: string;
  href?: string;
};

export type SourcesProps = {
  items: readonly SourceItem[];
  onSelect?: (id: string) => void;
  label?: string;
  defaultOpen?: boolean;
  className?: string;
};

export function Sources({ items, onSelect, label: labelProp, defaultOpen = true, className = '' }: SourcesProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('参考来源');
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  if (!items.length) return null;
  return (
    <div className={`limi-sources ${className}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className="limi-answer-button limi-sources-toggle">
        <Mark name="source" />{label}<span>{items.length}</span><Mark name="down" />
      </button>
      <div id={id} className="limi-sources-panel" aria-hidden={!open}>
        <ol>
          {items.map((item, index) => {
            const href = safeHref(item.href);
            const row = <>
              <span className="limi-source-index" aria-hidden="true">{index + 1}</span>
              <span><strong>{item.title}</strong>{item.description && <span>{item.description}</span>}</span>
              {(onSelect || href) && <Mark name={onSelect ? 'next' : 'open'} />}
            </>;
            return (
              <li key={item.id}>
                {onSelect ? <button className="limi-source-row" type="button" tabIndex={open ? 0 : -1}
                  onClick={() => onSelect(item.id)}>{row}</button>
                  : href ? <a className="limi-source-row" {...linkProps(href)} tabIndex={open ? 0 : -1}>{row}</a>
                  : <div className="limi-source-row">{row}</div>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export type CitationProps = Omit<SourceItem, 'id'> & {
  previewOnHover?: boolean;
  index: number;
  onSelect?: () => void;
  className?: string;
};

export function Citation({
  previewOnHover,
  index,
  title,
  description,
  href,
  onSelect,
  className = '',
}: CitationProps) {
  const { t } = useLimiLocale();
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const url = safeHref(href);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pinned = useRef(false);
  const restoring = useRef(false);
  useEffect(() => () => clearTimeout(closing.current), []);
  function close() {
    clearTimeout(closing.current);
    pinned.current = false;
    restoring.current = true;
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
    restoring.current = false;
  }
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        pinned.current = false;
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pinned.current && !root.current?.contains(document.activeElement))
        setOpen(false);
    }
    const surface = panel.current;
    surface?.showPopover?.();
    function position() {
      if (!panel.current || !root.current) return;
      const anchor = root.current.getBoundingClientRect();
      const width = panel.current.offsetWidth;
      const left = Math.min(
        Math.max(12, anchor.left + (anchor.width - width) / 2),
        window.innerWidth - 12 - width,
      );
      const height = panel.current.offsetHeight;
      panel.current.style.left = left + 'px';
      panel.current.style.top = (anchor.top > height + 12 ? anchor.top - height - 8 : anchor.bottom + 8) + 'px';
    }
    position();
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      surface?.hidePopover?.();
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, title, description]);
  return (
    <span
      ref={root}
      className={`limi-citation ${className}`}
      onPointerEnter={(e) => {
        if (previewOnHover && e.pointerType === 'mouse') {
          clearTimeout(closing.current);
          setOpen(true);
        }
      }}
      onPointerLeave={(e) => {
        if (previewOnHover && e.pointerType === 'mouse') {
          clearTimeout(closing.current);
          closing.current = setTimeout(() => {
            if (!pinned.current && !root.current?.contains(document.activeElement)) setOpen(false);
          }, 180);
        }
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <button
        type="button"
        className="limi-citation-trigger"
        aria-label={t('来源 {0} · {1}', index, title)}
        aria-controls={id}
        aria-expanded={open}
        ref={trigger}
        onFocus={(e) => {
          if (previewOnHover && !restoring.current && e.currentTarget.matches(':focus-visible')) setOpen(true);
        }}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          pinned.current = previewOnHover ? !pinned.current : !open;
          setOpen(pinned.current);
        }}
      >
        {index}
      </button>
      <span
        className="limi-citation-panel"
        ref={panel}
        popover="manual"
        id={id}
        role="group"
        aria-label={title}
        aria-hidden={!open}
      >
        <span>
          <strong>{title}</strong>
          <button
            type="button"
            className="limi-answer-button"
            tabIndex={open ? 0 : -1}
            aria-label={t('关闭引用')}
            onClick={close}
          >
            <Mark name="close" />
          </button>
        </span>
        {description && <span>{description}</span>}
        {onSelect ? (
          <button
            type="button"
            className="limi-answer-button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              close();
              onSelect();
            }}
          >
            {t('查看来源')}
            <Mark name="next" />
          </button>
        ) : (
          url && (
            <a {...linkProps(url)} tabIndex={open ? 0 : -1}>
              {t('查看来源')}
              <Mark name="open" />
            </a>
          )
        )}
      </span>
    </span>
  );
}
