import { siteText } from '../../language';
import { useState, type ReactNode } from 'react';
import { Accordion, Button, Dialog } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { sites, type SiteId } from './pages';

export type SiteProps = {
  dark?: boolean;
  toggleTheme?: () => void;
  showcase?: boolean;
  standalone?: boolean;
};

export function download(name: string, text: string, type = 'text/markdown') {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function jump(target: string) {
  const node = document.getElementById(target);
  if (!node) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || node.closest('[data-motion="reduced"]');
  node.focus({ preventScroll: true });
  node.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });
}

export function Emblem({ id }: { id: SiteId }) {
  return <svg width="30" height="30" fill="currentColor" viewBox="0 0 32 32" aria-hidden="true">
    {id === 'gateway' && <path d="M1 17 10 3h6L1 26Zm6 12L24 3h6L13 29Zm11 0L31 9v9l-7 11Z"/>}
    {id === 'notes' && [10,21,28,16,23,10].map((height, i) =>
      <rect key={i} width="3.5" height={height} x={1.75 + i*5} y={16-height/2} rx="1.75" />)}
    {id === 'vault' && <path d="m1 9 15-8 15 8-15 8Zm0 4 15 8 15-8v5l-15 8-15-8Zm0 9 15 8 15-8v3l-15 7-15-7Z"/>}
    {id === 'build' && <path d="M1 2h14v13H1zm16 0h14L17 15ZM1 17h14v14Zm16 0h14v14H17z"/>}
  </svg>;
}

export function Title({ kicker, children, description }: { kicker: string; children: ReactNode; description?: string }) {
  return <div className="ls-title"><small className="ls-kicker">{kicker}</small><h2>{children}</h2>
    {description && <p>{description}</p>}
  </div>;
}

type ShellProps = SiteProps & {
  id: SiteId;
  links: [target: string, text: string][];
  action: string;
  onAction: () => void;
  questions: [string, string][];
  endTitle: string;
  children: ReactNode;
};

export function Shell({ id, dark, toggleTheme, standalone, showcase, children, action, onAction, links, questions, endTitle }: ShellProps) {
  const [dialog, setDialog] = useState<'switch' | 'nav' | null>(null);
  const current = sites.find(item => item.id === id)!;
  const sections = [...links, [id + '-faq', siteText("常见问题", "FAQ")]];
  const brand = <button type="button" className="ls-brand" onClick={() => jump(id + '-start')}>
    <Emblem id={id}/>{current.brand}
  </button>;
  const menu = sections.map(([target, label]) => <button key={target} type="button"
    onClick={() => { setDialog(null); jump(target); }}>{label}</button>);
  return <div className={'limi-site ls-' + id} data-showcase={showcase || undefined} id={id + '-start'} tabIndex={-1}>
    <header className="ls-header"><div className="ls-width">
      {brand}
      <nav aria-label={siteText("页面导航", "Page navigation")}>{menu}</nav>
      <div className="ls-tools">
        {!showcase && <>
          <button type="button" className="ls-icon squircle" title={siteText("切换模板", "Switch template")} aria-label={siteText("切换模板", "Switch template")} onClick={() => setDialog('switch')}><Icon name="grid" size={17} animated /></button>
          <button type="button" className="ls-icon squircle" aria-label={dark ? siteText("切换至浅色", "Light mode") : siteText("切换至深色", "Dark mode")} onClick={toggleTheme}>
            <Icon name={dark ? 'sun' : 'moon'} size={18} animated />
          </button>
        </>}
        <Button className="ls-action" onClick={onAction}>{action}<Icon name="arrow" size={15} animated /></Button>
        <button type="button" className="ls-icon ls-menu squircle" aria-label={siteText("页面菜单", "Page menu")} onClick={() => setDialog('nav')}>
          <Icon name="list" animated />
        </button>
      </div>
    </div></header>
    <div className="ls-main">
      {children}
      {!showcase && <>
        <section id={id + '-faq'} className="ls-width ls-section ls-faq" tabIndex={-1}>
          <Title kicker="FAQ">{siteText("常见问题", "FAQ")}</Title>
          <Accordion items={questions.map(([label, content], i) => ({ label, content, value: String(i) }))}/>
        </section>
        <section className="ls-end">
          <h2>{endTitle}</h2>
          <Button size="hero" onClick={onAction}>{action}<Icon name="arrow" size={18} animated /></Button>
        </section>
      </>}
    </div>
    {!showcase && <>
      <footer className="ls-width ls-footer">
        {brand}<span>LimiUI · {current.type === 'landing' ? siteText("着陆页", "Landing page") : siteText("产品主页", "Product site")}{siteText("演示", "Demo")}</span>
        <button type="button" onClick={() => setDialog('switch')}>{siteText("切换模板", "Switch template")}</button>
        {!standalone && <a href="#templates">{siteText("全部模板", "All templates")}</a>}
      </footer>
      <Dialog open={dialog !== null} onClose={() => setDialog(null)} title={dialog === 'nav' ? siteText("页面菜单", "Page menu") : siteText("切换模板", "Switch template")}>
        <div className="ls-links">{dialog === 'nav' ? menu : <>
          {sites.map(site => <a className="squircle" href={'#' + (standalone ? '' : 'templates/') + site.id} key={site.id}
            onClick={() => setDialog(null)} aria-current={site.id === id ? 'page' : undefined}>
            <Emblem id={site.id}/>{site.title}<Icon name={site.id === id ? 'check' : 'arrow'} size={16} />
          </a>)}
          {!standalone && <a href="#templates" className="squircle"><Icon name="grid" />{siteText("返回全部模板", "Back to templates")}</a>}
        </>}</div>
      </Dialog>
    </>}
  </div>;
}
