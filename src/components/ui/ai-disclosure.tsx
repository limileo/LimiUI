'use client';

import { useId, useRef, useState, type ReactNode } from 'react';

export type DisclosureProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

// 详情常驻，保持内容状态和正在进行的高度过渡。收起时立即移出键盘导航。
export function Disclosure({
  heading, buttonLabel, liveHeading, description, children, open, defaultOpen = false, onOpenChange,
}: DisclosureProps & { heading: ReactNode; buttonLabel?: string; liveHeading?: boolean; description?: ReactNode; children?: ReactNode }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const expanded = open ?? localOpen;
  const summary = description != null && <div className="limi-ai-description">{description}</div>;
  if (children == null || typeof children === 'boolean') {
    return <><div className="limi-ai-head">{heading}</div>{summary}</>;
  }

  const content = <>
    {heading}
    <svg className="limi-ai-chevron" aria-hidden width="14" height="14" viewBox="0 0 16 16"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5.5 3 5 5-5 5" />
    </svg>
  </>;
  const button = (
    <button type="button" ref={trigger} aria-controls={id} aria-expanded={expanded} aria-label={buttonLabel}
      className="limi-ai-head"
      onClick={() => {
        if (open === undefined) setLocalOpen(!expanded);
        onOpenChange?.(!expanded);
      }}>
      {!liveHeading && content}
    </button>
  );
  return (
    <>
      {/* 计时器和状态区独立于按钮，读秒不会反复更改按钮名称。 */}
      {liveHeading ? <div className="limi-ai-head limi-ai-live">{button}{content}</div> : button}
      {summary}
      <div id={id} className="limi-ai-details" aria-hidden={!expanded} ref={node => {
        if (!node) return;
        if (!expanded && node.contains(node.ownerDocument.activeElement)) trigger.current?.focus();
        node.inert = !expanded;
      }}>
        <div><div className="limi-ai-content">{children}</div></div>
      </div>
    </>
  );
}
