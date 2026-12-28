'use client';
import { siteText } from '../language';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Dialog, Drawer, Input, SearchField, SegmentedControl, SidebarLayout } from '@/components/ui';
import { Icon, type IconName } from '@/components/ui/icons';
import { serviceLabel, type Service } from './stream';
import { BrandLogo } from './mark';

export type TemplateProps = { home?: string; showcase?: boolean; dark?: boolean; onToggleTheme?: () => void };
export type EntryMeta = { title?: string; starred?: boolean; sample?: boolean };
type Row = EntryMeta & { id: string; title: string; search: string };
type WorkspaceProps = TemplateProps & {
  mode: 'chat' | 'research';
  records: Row[];
  active: string;
  create: () => void;
  select: (id: string) => void;
  update: (changes: EntryMeta) => void;
  remove: () => void;
  saved: boolean;
  service: Service;
  children: ReactNode;
  tools?: ReactNode;
  actions?: ReactNode;
  panel?: ReactNode;
  panelTitle: string;
  panelHeader?: ReactNode;
  panelToggle?: ReactNode;
  closePanel: () => void;
  compact: boolean;
};

export function useCompact(showcase: boolean) {
  const [compact, setCompact] = useState(() => !showcase && matchMedia('(max-width: 1060px)').matches);
  useEffect(() => {
    if (showcase) return;
    const media = matchMedia('(max-width: 1060px)');
    const resize = () => setCompact(media.matches);
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, [showcase]);
  return compact;
}

export function Tool({ name, label, onClick, active, disabled, expanded, drawer }: {
  name: IconName; label: string; onClick: () => void; active?: boolean; disabled?: boolean;
  expanded?: boolean; drawer?: boolean;
}) {
  return <Button size="sm" variant="ghost" aria-label={label} title={label} className="lx-icon"
    aria-expanded={expanded} aria-haspopup={drawer ? 'dialog' : undefined}
    aria-pressed={active} onClick={onClick} disabled={disabled}><Icon name={name} animated /></Button>;
}

export function Workspace({ mode, home, showcase, records, active, select, create, update, remove, actions, tools,
  service, saved, children, panel, panelTitle, panelHeader, panelToggle, closePanel, compact, dark: hostDark, onToggleTheme }: WorkspaceProps) {
  const research = mode === 'research';
  const subject = research ? siteText('研究', 'study') : siteText('对话', 'chat');
  const subjects = research ? siteText('研究', 'studies') : siteText('对话', 'chats');
  const workspaceName = siteText("个人工作区", "My workspace");
  const storage = saved ? siteText("保存在本机", "Saved locally") : siteText("本机存储不可用", "Storage unavailable");
  const current = records.find(row => row.id === active)!;
  const [collapsed, fold] = useState(false);
  const [menu, setMenu] = useState(false);
  const [modal, setModal] = useState<'manage' | 'delete' | 'settings' | ''>('');
  const [name, setName] = useState('');
  const [query, search] = useState('');
  const [filter, setFilter] = useState<'all' | 'stars'>('all');
  const [localDark, setLocalDark] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark');
  const dark = hostDark ?? localDark;
  const field = useRef<HTMLInputElement>(null);
  const focusSearch = useRef(false);
  const term = query.toLowerCase().trim();
  const rows = records.filter(row => (filter === 'all' || row.starred) &&
    (row.title + '\n' + row.search).toLowerCase().includes(term));
  useEffect(() => {
    if (showcase) return;
    function find(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k' || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      if (compact || collapsed) {
        focusSearch.current = true;
        if (compact) setMenu(true);
        else fold(false);
      } else field.current?.focus();
    }
    window.addEventListener('keydown', find);
    return () => window.removeEventListener('keydown', find);
  }, [showcase, compact, collapsed]);
  useEffect(() => {
    if (focusSearch.current && field.current) { focusSearch.current = false; field.current.focus(); }
  }, [menu, collapsed, compact]);
  useEffect(() => { setMenu(false); }, [compact]);

  function toggleTheme() {
    if (onToggleTheme) onToggleTheme();
    else {
      const theme = dark ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('limiui:theme', theme); } catch { /* 本页有效 */ }
    }
    if (hostDark === undefined) setLocalDark(!dark);
  }
  function resetList() { search(''); setFilter('all'); setMenu(false); }
  const nav = <div className="lx-nav">
    <Button className="lx-create" onClick={() => { resetList(); create(); }}><Icon name="plus" size={17} animated />{siteText("新建", "New ")}{subject}</Button>
    <div className="lx-search"><SearchField ref={field} value={query} onChange={e => search(e.target.value)}
      aria-label={siteText('搜索', 'Search ') + subjects} placeholder={siteText('搜索', 'Search ') + subjects} />{!query && !compact && <kbd>⌘ K</kbd>}</div>
    <div className="lx-tabs">
      <button type="button" className="lx-plain squircle" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
        <Icon name={research ? 'folder' : 'chat'} size={17} animated />{siteText('全部', 'All ')}{subjects}<small>{records.length}</small></button>
      <button type="button" className="lx-plain squircle" aria-pressed={filter === 'stars'} onClick={() => setFilter('stars')}>
        <Icon name="star" size={17} animated />{siteText("我的收藏", "Favorites")}<small>{records.filter(row => row.starred).length}</small></button>
      {tools && <div onClick={e => { if ((e.target as Element).closest('button')) setMenu(false); }}>{tools}</div>}
    </div>
    <div className="lx-history">
      {([false, true] as const).map(sample => {
        const group = rows.filter(row => !!row.sample === sample);
        return group.length > 0 && <section key={String(sample)}><small>{sample ? siteText('示例' + subject, 'Samples') : siteText('最近' + subject, 'Recent')}</small>
          {group.map(row => <button type="button" key={row.id} title={row.title} className="lx-plain squircle"
            aria-current={row.id === active ? 'page' : undefined} onClick={() => { select(row.id); setMenu(false); }}>
            <span>{row.title}</span>{row.starred && <Icon name="star" size={14} />}</button>)}
        </section>;
      })}
      {!rows.length && <div className="lx-no-results">
        <Icon name={term ? 'search' : 'star'} size={23} />
        <p>{term ? siteText("没有匹配的内容", "No results") : siteText("还没有收藏", "No favorites")}</p>
        <Button size="sm" variant="ghost" onClick={resetList}>{siteText("查看全部", "View all")}</Button></div>}
    </div>
    <div className="lx-identity">
      <button className="lx-plain squircle" type="button" aria-label={[siteText("工作区设置", "Settings"), workspaceName, storage].join(' ')} onClick={() => { setMenu(false); setModal('settings'); }}>
        <span className="lx-avatar squircle"><Icon name="bot" size={20} /></span>
        <span>{workspaceName} <small>{storage}</small></span><Icon name="sliders" size={17} animated />
      </button>
    </div>
    {home && <a href={home} className="lx-home lx-plain squircle"><Icon name="grid" size={15} />{siteText("返回应用模板", "Back to templates")}</a>}
  </div>;

  return <div className={'lx-app lx-' + mode} data-compact={compact} data-rail={!compact && !collapsed}
    data-panel={!compact && !!panelToggle} data-panel-folded={!panel}>
    {!compact && <SidebarLayout.Rail className="lx-side" label={subject + siteText("列表", " list")} toggleLabel={siteText("侧栏", "Sidebar")}
      heading={<span className="lx-logo"><BrandLogo />LimiUI</span>}
      collapsed={collapsed} onCollapsedChange={fold}>{nav}</SidebarLayout.Rail>}
    <div role={showcase ? undefined : 'main'} className="lx-main">
      <header className="lx-head">
        {compact && <button type="button" className="lx-plain lx-menu squircle" aria-label={siteText("打开侧栏", "Open sidebar")}
          aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="list" size={18}/></button>}
        <button type="button" className="lx-current lx-plain squircle" title={siteText("管理名称与记录", "Manage names and history")} aria-label={siteText('管理', 'Manage ') + subject + ' ' + current.title}
          onClick={() => { setName(current.title); setModal('manage'); }}>
          <span>{current.title}</span><Icon name="down" size={15} /></button>
        <span className="lx-spacer" />
        <Tool name="star" label={current.starred ? siteText("取消收藏", "Unfavorite") : siteText('收藏', 'Favorite ') + subject} active={!!current.starred}
          onClick={() => update({ starred: !current.starred })} />
        {actions}
        {compact && panelToggle}
      </header>
      {!saved && <small role="alert" className="lx-warning">{siteText("本机存储不可用，请先导出再离开页面。", "Storage unavailable. Export before leaving.")}</small>}
      {children}
    </div>
    {!compact && panelToggle && <aside className="lx-panel" aria-label={panelTitle}>
      <div className="lx-panel-head">
        {panel && (panelHeader ?? <><strong>{panelTitle}</strong><span className="lx-spacer" /></>)}
        {panelToggle}
      </div>
      {panel}
    </aside>}
    {compact && <Drawer title={research ? siteText("资料研究", "Research") : siteText("对话助手", "Assistant")} side="left" open={menu} onClose={() => setMenu(false)} className="lx-nav-drawer">
      {nav}
    </Drawer>}
    {compact && <Drawer title={panelTitle} open={!!panel} onClose={closePanel} className="lx-panel-drawer">{panel}</Drawer>}
    <Dialog title={siteText('管理', 'Manage ') + subject} open={modal === 'manage'} onClose={() => setModal('')}>
      <form onSubmit={e => { e.preventDefault(); if (name.trim()) { update({ title: name.trim() }); setModal(''); } }}>
        <label className="lx-label">{siteText(subject + '名称', 'Name')}<Input maxLength={80} value={name} onChange={e => setName(e.target.value)} /></label>
        <div className="lx-confirm"><Button variant="ghost" className="lx-delete" onClick={() => setModal('delete')}>
          <Icon name="trash" size={16} />{siteText('删除', 'Delete ')}{subject}</Button><span className="lx-spacer" />
          <Button variant="secondary" onClick={() => setModal('')}>{siteText("取消", "Cancel")}</Button>
          <Button type="submit" disabled={!name.trim()}>{siteText("保存", "Save")}</Button></div>
      </form>
    </Dialog>
    <Dialog title={siteText("删除这条", "Delete this ") + subject + siteText('？', '?')} description={siteText('「', '“') + current.title + siteText("」和其中的草稿、版本会一并删除，无法撤销。", "” and all its drafts and versions will be permanently deleted.")}
      open={modal === 'delete'} onClose={() => setModal('')}>
      <div className="lx-confirm"><Button variant="secondary" onClick={() => setModal('')}>{siteText("取消", "Cancel")}</Button>
        <Button variant="danger" onClick={() => { setModal(''); resetList(); remove(); }}>{siteText("确认删除", "Delete")}</Button></div>
    </Dialog>
    <Dialog open={modal === 'settings'} title={siteText("工作区设置", "Settings")} onClose={() => setModal('')}>
      <div className="lx-setting">{siteText("外观", "Appearance")}<SegmentedControl label={siteText("外观", "Appearance")} value={dark ? 'dark' : 'light'}
        options={[{ value: 'light', label: siteText("浅色", "Light") }, { value: 'dark', label: siteText("深色", "Dark") }]}
        onChange={next => { if ((next === 'dark') !== dark) toggleTheme(); }} /></div>
      <div className="lx-setting">{siteText("回答服务", "Model service")}<span>{serviceLabel[service]}</span></div>
      <div className="lx-setting">{siteText("本机记录", "Local data")}<span>{records.length} {siteText('条' + subject, records.length === 1 ? subject : subjects)}</span></div>
      <p className="lx-storage">{service === 'live' ? siteText("本次请求将交给已配置的外部模型，可能产生费用。", "This request will go to your external model and may incur charges.") : siteText("演示模式使用内置示例，不请求外部模型。", "Demo mode uses local samples only.")}
        {siteText("历史和草稿只保存在当前浏览器，不跨设备同步。", "History and drafts stay in this browser. They do not sync across devices.")}</p>
    </Dialog>
  </div>;
}
