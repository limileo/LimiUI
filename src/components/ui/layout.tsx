'use client';

import { useLimiLocale } from './locale';
import { useEffect, useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Dialog, type DialogProps } from './surfaces';

export type DrawerProps = DialogProps & { side?: 'left' | 'right' };

export function Drawer({ side = 'right', className = '', ...props }: DrawerProps) {
  return <Dialog {...props} className={`limi-drawer limi-drawer-${side} ${className}`} />;
}

export type SidebarLayoutProps = {
  sidebar: ReactNode;
  children: ReactNode;
  header?: ReactNode;
  label?: string;
  width?: string;
  /** 在侧栏内显示折叠按钮，收起后保留窄栏。 */
  collapsible?: boolean;
  /** 嵌入已有容器时保留分栏，不占用视口高度。 */
  embedded?: boolean;
  className?: string;
};

export type SidebarRailProps = {
  label: string;
  heading: ReactNode;
  children: ReactNode;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  toggleLabel?: string;
  className?: string;
};

/** 独立工作区也使用同一套栏头。收起时保留按钮和滚动容器，焦点与内容均不迁移。 */
function SidebarRail({ label, heading, children, collapsed, onCollapsedChange, toggleLabel, className = '' }: SidebarRailProps) {
  const { t } = useLimiLocale();
  const id = useId();
  const action = (collapsed ? t('展开') : t('收起')) + (toggleLabel ?? label);
  return <aside aria-label={label} className={`limi-rail ${className}`} data-collapsed={collapsed}>
    <div className="limi-rail-head">
      <div className="limi-rail-title" aria-hidden={collapsed}>{heading}</div>
      <button type="button" className="limi-rail-toggle" aria-expanded={!collapsed} aria-controls={id}
        aria-label={action} title={action} onClick={() => onCollapsedChange(!collapsed)}>
        <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden>
          <rect x="2" y="3" width="16" height="14" rx="3"/>
          <path d="M7.5 3v14"/>
          <path fill="currentColor" stroke="none" d="M7 3.5H5A2.5 2.5 0 0 0 2.5 6v8A2.5 2.5 0 0 0 5 16.5h2Z"/>
        </svg>
      </button>
    </div>
    <div className="limi-rail-body" id={id} aria-hidden={collapsed}
      ref={node => { if (node) node.inert = collapsed; }}>{children}</div>
  </aside>;
}

const narrow = '(max-width: 800px)';
function subscribe(notify: () => void) {
  const query = window.matchMedia(narrow);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}
const read = () => window.matchMedia(narrow).matches;
const server = () => false;

function SidebarView({ sidebar, children, header, label: labelProp, width = '16rem', collapsible, embedded, className = '' }: SidebarLayoutProps) {
  const { t } = useLimiLocale();
  const label = labelProp ?? t('导航');
  const mobile = useSyncExternalStore(subscribe, read, server) && !embedded;
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => { if (!mobile) setOpen(false); }, [mobile]);
  return (
    <div className={`limi-layout ${embedded ? 'limi-embedded' : ''} ${className}`}
      style={{ '--limi-sidebar-width': width } as CSSProperties}>
      {(header != null || mobile) && <div className="limi-layout-header">
        {mobile && <button type="button" className="limi-layout-trigger" aria-label={label}
          aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M2 5h16M2 10h16M2 15h16" />
          </svg>
        </button>}
        {header}
      </div>}
      {mobile ? <Drawer side="left" title={label} open={open} onClose={() => setOpen(false)}>
        <div onClick={e => { if ((e.target as Element).closest('a[href]')) setOpen(false); }}>{sidebar}</div>
      </Drawer> : collapsible ? (
        <SidebarRail label={label} heading={label} className="limi-layout-side"
          collapsed={collapsed} onCollapsedChange={setCollapsed}>{sidebar}</SidebarRail>
      ) : <aside aria-label={label} className="limi-layout-side">{sidebar}</aside>}
      <div className="limi-layout-content">{children}</div>
    </div>
  );
}

export const SidebarLayout = /* @__PURE__ */ Object.assign(SidebarView, { Rail: SidebarRail });
