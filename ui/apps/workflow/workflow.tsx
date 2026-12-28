import { siteText } from '../../language';
import { useState } from 'react';
import { Button, Drawer, SidebarLayout } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { BrandLogo } from '../mark';
import { pages, type WorkflowId } from './pages';
import { Writing } from './writing';
import { Agent } from './agent';
import { Analytics } from './analytics';

type Props = {
  page: WorkflowId;
  dark?: boolean;
  showcase?: boolean;
  standalone?: boolean;
  toggleTheme?: () => void;
};
export function Workflow({ page, dark, showcase, standalone, toggleTheme }: Props) {
  const [menu, openMenu] = useState(false);
  const [folded, fold] = useState(false);
  const [help, explain] = useState(false);
  const info = pages.find((p) => p.id === page)!;
  const nav = (
    <nav className="db-nav" aria-label={siteText("工作流导航", "Workflows")}>
      <small>{siteText("AI 工作流", "AI workflows")}</small>
      {pages.map((p) => (
        <a
          key={p.id}
          className="db-link squircle"
          aria-current={page === p.id ? 'page' : undefined}
          href={(standalone ? '#' : '#templates/') + p.id}
          onClick={() => openMenu(false)}
        >
          <Icon name={p.icon} animated />
          {p.title}
        </a>
      ))}
      <div className="db-bottom">
        <button
          type="button"
          className="db-link squircle"
          onClick={() => {
            openMenu(false);
            explain(true);
          }}
        >
          <Icon name="book" animated />
          {siteText("使用说明", "Help")}
        </button>
        {!standalone && (
          <a className="db-link squircle" href="#templates">
            <Icon name="grid" animated />
            {siteText("全部模板", "All templates")}
          </a>
        )}
      </div>
    </nav>
  );
  return (
    <div className="limi-dashboard wf" data-preview={showcase || undefined}>
      <div className="db-shell" data-folded={folded}>
        <SidebarLayout.Rail className="db-rail" label={siteText("工作流侧栏", "Workflow sidebar")} toggleLabel={siteText("导航", "Menu")}
          heading={<span className="db-brand"><BrandLogo />LimiUI</span>}
          collapsed={folded} onCollapsedChange={fold}>{nav}</SidebarLayout.Rail>
        <div className="db-main" role={showcase ? undefined : 'main'}>
          <div className="db-bar">
            <Button
              size="sm"
              variant="ghost"
              className="db-mobile"
              onClick={() => openMenu(true)}
              aria-label={siteText("打开导航", "Open navigation")}
              aria-haspopup="dialog"
              aria-expanded={menu}
            >
              <Icon name="list" />
            </Button>
            <span className="db-crumb">
              {siteText("个人空间", "Personal")} <Icon name="right" size={13} />
            </span>
            <strong>{info.title}</strong>
            <div className="db-space" />
            <Button size="sm" variant="ghost" onClick={() => explain(true)}>
              <Icon name="book" size={15} />
              {siteText("本地演示", "Local demo")}
            </Button>
            <Button size="sm" variant="ghost" aria-label={dark ? siteText("切换浅色", "Light mode") : siteText("切换深色", "Dark mode")} onClick={toggleTheme}>
              <Icon name={dark ? 'sun' : 'moon'} animated size={16} />
            </Button>
          </div>
          <div className="db-scroll">
            <div className="db-content">
              {page === 'writing' ? (
                <Writing showcase={showcase} />
              ) : page === 'agent' ? (
                <Agent />
              ) : (
                <Analytics />
              )}
            </div>
          </div>
        </div>
      </div>
      {!showcase && (
        <>
          <Drawer title={siteText("AI 工作流", "AI workflows")} side="left" open={menu} onClose={() => openMenu(false)} className="db-menu">
            {nav}
          </Drawer>
          <Drawer title={info.title + siteText(" · 使用说明", " · Help")} open={help} onClose={() => explain(false)}>
            <div className="wf-help">
              <p>{info.description}</p>
              <p>
                {page === 'writing'
                  ? siteText("可选择全文或一段文字，使用本地词组规则精简或润色。草稿和最近 20 份快照暂存在当前标签页。点击开始录音才会请求麦克风，录音留在本机，请手动填写文字。", "Select a passage or the full text to shorten or polish it. This tab keeps your draft and up to 20 snapshots. Recording starts only after permission.")
                  : page === 'agent'
                    ? siteText("调整步骤后，允许一次才会读取内置样例。启动时扣除一条模拟额度。可主动模拟中断并从当前步骤重试。记忆仅供预览，离开页面后清空。", "Adjust the steps and approve access to sample data. Each run costs one sample credit. Simulate a failure and resume from the same step. Preferences stay on this page.")
                    : siteText("使用数据看板的同一组模拟请求。对照期是所选日期之前等长的一段时间。平均延迟按请求量加权，成功率按成功请求数计算。点击趋势点核对当天记录。", "Uses the same sample data as the dashboard. The previous period has the same length. Latency is weighted by requests. Success rate uses all requests.")}
              </p>
              <p>{siteText("本页没有连接在线模型，不会上传文件或产生账单。", "This local demo does not upload files or incur model charges.")}</p>
            </div>
          </Drawer>
        </>
      )}
    </div>
  );
}
