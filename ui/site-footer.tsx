import { siteText, tagline } from './language';
import { LanguagePicker } from './language-picker';
import { ProjectLinks } from './project-links';
import { useId, useState } from 'react';
import { SegmentedControl, buttonClassName } from '@/components/ui';
import { BrandLogo } from './apps/mark';
import { entries, groups } from './catalog';
import { Peeker } from './home-studio';
import { displayName, name as packageName, version } from './package.json';
import { blockCatalog, destinations } from './products';
import { Icon, useCopyText } from './shared';

declare const UI_ARCHIVE: string;
declare const UI_DOWNLOAD: string;
declare const UI_LICENSE: string;
declare const UI_NOTICES: string;

export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeProps = { theme: ThemeMode; onThemeChange: (value: ThemeMode) => void };

// 只指定精选条目和顺序，名称与总数跟随站点目录。
const labels = new Map<string, string>([
  ...entries.map(item => [item.id, item.title] as const),
  ...groups.map(group => ['components/' + group.id, group.title] as const),
  ...blockCatalog.map(item => ['blocks/' + item.id, item.title] as const),
  ...destinations.map(([id, title]) => [id, title] as const),
]);
const count = (id: string) => groups.find(group => group.id === id)!.items.length;
const columns = [
  { title: siteText("常用组件", "Essentials"), all: 'components', count: entries.length,
    links: ['button', 'input', 'select', 'date-picker', 'table', 'sidebar-layout', 'drawer'] },
  { title: siteText("AI 对话", "AI chat"), all: 'components/ai', count: count('ai'),
    links: ['sender', 'composer-attachments', 'model-picker', 'reasoning-picker', 'voice-input', 'thought-chain', 'tool-approval'] },
  { title: siteText("组合模块", "Blocks"), all: 'blocks', count: blockCatalog.length,
    links: ['blocks/composer', 'blocks/queue', 'blocks/progress', 'blocks/search', 'blocks/references', 'blocks/compare', 'blocks/builder'] },
  { title: siteText("应用模板", "Templates"), all: 'templates', count: destinations.filter(([id]) => id.startsWith('templates/')).length,
    links: ['templates/gateway', 'templates/notes', 'templates/usage', 'templates/writing', 'templates/agent', 'templates/chat', 'templates/research'] },
  { title: siteText("数据可视化", "Charts"), all: 'components/charts', count: count('charts'),
    links: ['line-chart', 'area-chart', 'bar-chart', 'donut-chart', 'heatmap', 'radar-chart', 'activity-calendar'] },
  { title: siteText("文档与资源", "Resources"), links: ['guide', 'tasks', 'tokens', 'motion', 'illustrations', 'icons', 'components/scenes', 'changelog'] },
];

function FooterColumn({ column }: { column: typeof columns[number] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <div className="foot-column">
    <h3>
      <span>{column.title}</span>
      <button type="button" aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>
        {column.title}<Icon name="down" size={16} />
      </button>
    </h3>
    <div className="foot-links" id={id} data-open={open}>
      <div>
        {column.links.map(key => <a key={key} href={'#' + key}>{labels.get(key)}</a>)}
        {column.all && <a className="foot-all" href={'#' + column.all}
          aria-label={siteText("查看全部", "View all ") + (column.all === 'components' ? siteText("组件", "Components") : column.title) + '（' + column.count + '）'}>
          {siteText("查看全部", "View all")} <span>({column.count})</span><Icon name="arrow" size={15} />
        </a>}
      </div>
    </div>
  </div>;
}

function InstallCommand() {
  const online = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-site');
  const command = online ? `npm install ${packageName}` : `npm install ./${UI_ARCHIVE}`;
  const { status, ref, copy } = useCopyText(command);
  return <div className="foot-install">
    <div className="foot-command squircle">
      <code ref={ref}>{command}</code>
      <button type="button" className="icon-btn squircle" title={siteText("复制安装命令", "Copy install command")} aria-label={siteText("复制安装命令", "Copy install command")} onClick={copy}>
        <Icon name={status === siteText("已复制", "Copied") ? 'check' : 'copy'} size={16} animated />
      </button>
      <span role="status">{status}</span>
    </div>
    <a className={buttonClassName({ variant: 'secondary' })} href={UI_DOWNLOAD} download={UI_ARCHIVE}
      aria-label={siteText("下载 LimiUI 组件包", "Download LimiUI")} title={siteText("下载组件包", "Download")}>
      <Icon name="download" size={17} animated />
    </a>
  </div>;
}

const themes = [
  { value: 'light', label: <span title={siteText("浅色", "Light")} role="img" aria-label={siteText("浅色", "Light")}><Icon name="sun" size={17} /></span> },
  { value: 'dark', label: <span title={siteText("深色", "Dark")} role="img" aria-label={siteText("深色", "Dark")}><Icon name="moon" size={17} /></span> },
  { value: 'system', label: <span title={siteText("跟随系统", "System")} role="img" aria-label={siteText("跟随系统", "System")}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      <rect x="2.5" y="4" width="19" height="13" rx="2.8" /><path d="M12 17v3.5M8 20.5h8"/>
    </svg>
  </span> },
] as const;

function backToTop() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.store-foot')?.closest('[data-motion=reduced]');
  document.querySelector<HTMLElement>('.site-mast .brand')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
}

export function SiteFooter({ theme, onThemeChange }: ThemeProps) {
  return <footer className="store-foot" aria-label={siteText("网站页脚", "Site footer")}>
    <div className="foot-intro">
      <div>
        <div className="foot-signature">
          <a className="brand" href="#home" aria-label={displayName + siteText(" 首页", " home")}><BrandLogo />{displayName}</a>
          <a className="version squircle" href="#changelog" aria-label={siteText("查看 v", "See v") + version + siteText(" 更新日志", " release notes")}>v{version}</a>
        </div>
        <p>{tagline}{siteText('。', '.')}</p>
      </div>
      <div className="foot-actions">
        <ProjectLinks />
        <InstallCommand />
      </div>
    </div>
    <nav className="foot-directory" aria-label={siteText("网站地图", "Site map")}>
      {columns.map(column => <FooterColumn key={column.title} column={column} />)}
    </nav>
    <div className="foot-base">
      <div className="foot-preferences">
        <LanguagePicker />
        <SegmentedControl className="foot-theme" label={siteText("外观", "Appearance")} value={theme} options={themes} onChange={onThemeChange} />
      </div>
      <button className="foot-up squircle" type="button" aria-label={siteText("回到顶部", "Back to top")} onClick={backToTop}>
        <Peeker className="foot-friend" />
        <span>{siteText("回到顶部", "Back to top")}</span><Icon name="arrow" size={15} />
      </button>
      <div className="foot-legal">
        <span>© 2026 {displayName}</span>
        <a href="#plans">{siteText("版本与授权", "Licensing")}</a>
        <a href={UI_LICENSE} download="LICENSE.txt">{siteText("MIT 许可", "MIT license")}</a>
        <a href={UI_NOTICES} download="THIRD_PARTY_NOTICES.md">{siteText("第三方声明", "Notices")}</a>
      </div>
    </div>
  </footer>;
}
