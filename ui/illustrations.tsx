import { siteText } from './language';
import { useState, type SyntheticEvent } from 'react';
import {
  Dialog, Empty, Illustration, SegmentedControl, Select, Switch, buttonClassName, type IllustrationName,
} from '@/components/ui';
import { useSlidingIndicator } from '../src/components/ui/indicator';
import { exportArtwork } from './export-art.mjs';
import { useSystemReducedMotion } from './motion';
import { Code, Icon } from './shared';

type Artwork = IllustrationName | 'assistant';
declare const UI_ILLUSTRATIONS: Record<Artwork, string>;
declare const UI_ART_CSS: string;
declare const UI_ART_BASE: string;
declare const UI_ART_ARCHIVE: string;
declare const UI_ART_DOWNLOAD: string;

export function DownloadArt() {
  return (
    <a href={UI_ART_DOWNLOAD} download={UI_ART_ARCHIVE}
      className={buttonClassName({ variant: 'secondary', className: 'art-download' })}>
      <Icon name="download" size={16} />{siteText("下载全部 SVG", "Download SVGs")}
    </a>
  );
}

export function ArtFiles({ name }: { name: Artwork }) {
  const base = name === 'assistant';
  return (
    <div className="art-files">
      {[false, true].map(motion => {
        const filename = name + (motion ? '.motion.svg' : '.svg');
        const href = UI_ART_BASE ? UI_ART_BASE + filename :
          'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(exportArtwork(UI_ILLUSTRATIONS[name], motion ? UI_ART_CSS : undefined));
        const variant = base ? 'ghost' : motion ? 'primary' : 'secondary';
        return <a key={String(motion)} className={buttonClassName({ variant, size: base ? 'sm' : 'md' })}
          download={filename} href={href}>
          <Icon name="download" size={16} />{motion ? siteText("动效 SVG", "Animated SVG") : siteText("静态 SVG", "Static SVG")}
        </a>;
      })}
    </div>
  );
}

const groups = {
  organize: siteText("查找与整理", "Organize"), create: siteText("内容创作", "Create"), activity: siteText("协作与进度", "Collaborate"), recovery: siteText("异常与恢复", "Recovery"),
};

const scenes = {
  folder: [siteText("空文件夹", "Empty folder"), 'organize'], search: [siteText("搜索无结果", "No search results"), 'organize'], filter: [siteText("筛选无结果", "No matches"), 'organize'],
  inbox: [siteText("空收件箱", "Empty inbox"), 'organize'], trash: [siteText("回收站", "Trash"), 'organize'],
  chat: [siteText("新对话", "New chat"), 'create'], images: [siteText("空相册", "Empty album"), 'create'], upload: [siteText("文件上传", "File upload"), 'create'],
  favorites: [siteText("暂无收藏", "No favorites"), 'create'], drafts: [siteText("空草稿箱", "No drafts"), 'create'],
  notifications: [siteText("暂无通知", "No notifications"), 'activity'], history: [siteText("浏览记录", "History"), 'activity'], team: [siteText("邀请成员", "Invite members"), 'activity'],
  complete: [siteText("全部完成", "All done"), 'activity'], calendar: [siteText("空日程", "Clear schedule"), 'activity'],
  offline: [siteText("网络断开", "Offline"), 'recovery'], locked: [siteText("无访问权限", "Access denied"), 'recovery'], 'not-found': [siteText("页面走失", "Page not found"), 'recovery'],
  error: [siteText("加载失败", "Load error"), 'recovery'], maintenance: [siteText("系统维护", "Maintenance"), 'recovery'],
} satisfies Record<IllustrationName, [string, keyof typeof groups]>;
const names = Object.keys(scenes) as IllustrationName[];
const categories = [['', siteText("全部", "All")], ...Object.entries(groups)];
export const artCount = names.length;
export const artKeywords = names.map(name => name + ' ' + scenes[name][0]).join(' ');

function ArtTile({ name, animated, onOpen }: {
  name: IllustrationName; animated: boolean; onOpen: () => void;
}) {
  const [play, setPlay] = useState(0);
  function preview(event: SyntheticEvent<HTMLButtonElement>) {
    if (!animated) return;
    // 移出后让本轮自然收尾。快速划过或聚焦时不会重启仍在进行的动作。
    const svg = event.currentTarget.querySelector('svg');
    if (!svg?.getAnimations?.({ subtree: true }).length) setPlay(value => value + 1);
  }
  return (
    <button type="button" className="art-tile squircle" aria-haspopup="dialog"
      onPointerEnter={preview} onFocus={preview} onClick={onOpen}>
      <Illustration name={name} size={154} animated={animated && play > 0} key={play} />
      <span>{scenes[name][0]}</span><code>{name}</code>
    </button>
  );
}

function ArtDemo({ name, animated, initialView }: {
  name: IllustrationName; animated: boolean; initialView: string;
}) {
  const [view, setView] = useState(initialView);
  const [play, setPlay] = useState(0);
  const empty = view === 'Empty';
  const snippet = `import 'limiui/styles.css';\nimport { ${view} } from 'limiui';\n\n<${view} ${empty ? 'scene' : 'name'}="${name}"${empty ? ' size="lg"' : ' size={224}'}${animated ? '' : ' animated={false}'} />`;
  return (
    <>
      <div className="art-options">
        <SegmentedControl label={siteText("插画用法", "Illustration usage")} value={view} onChange={setView}
          options={[{ value: 'Empty', label: siteText("空状态", "Empty state") }, { value: 'Illustration', label: siteText("仅插画", "Illustration") }]} />
        {animated ? <button type="button" className="icon-btn squircle" title={siteText("重播微动效", "Replay animation")} aria-label={siteText("重播微动效", "Replay animation")}
          onClick={() => setPlay(value => value + 1)}><Icon name="reset" size={17} /></button> : <span>{siteText("静态预览", "Static preview")}</span>}
      </div>
      <div className="art-stage preview-canvas squircle">
        {empty ? <Empty key={play} scene={name} size="lg" animated={animated} /> :
          <Illustration key={play} name={name} size={224} animated={animated} aria-label={scenes[name][0]} />}
      </div>
      <Code key={view} text={snippet} />
      <ArtFiles name={name} />
    </>
  );
}

export function Illustrations({ category, detail }: { category?: string; detail?: 'empty' | 'illustration' }) {
  const [enabled, setEnabled] = useState(true);
  const [selected, setSelected] = useState<IllustrationName>();
  const [open, setOpen] = useState(false);
  const reduced = useSystemReducedMotion() || document.documentElement.dataset.motion === 'reduced';
  const bar = useSlidingIndicator();
  const group = category && categories.some(([id]) => id === category) ? category : '';
  const visible: IllustrationName[] = detail ? ['search', 'chat', 'complete', 'offline'] :
    names.filter(name => !group || scenes[name][1] === group);
  function show(name: IllustrationName) {
    setSelected(name);
    setOpen(true);
  }
  return (
    <>
      {detail ? <div className="art-heading">
        <h2>{siteText("场景示例", "Examples")}</h2>
        <a className="chat-link" href="#illustrations">{siteText("全部", "All")} {artCount} {siteText("幅插画", " illustrations")} <Icon name="arrow" size={15} /></a>
      </div> : <div className="filterbar art-toolbar">
        <Select className="compact-categories" aria-label={siteText("按场景查看", "Browse scenes")} value={group}
          onChange={event => { location.hash = 'illustrations/' + event.target.value; }}>
          {categories.map(([id, label]) => <option key={id} value={id}>{id ? label : siteText("全部场景", "All scenes")}</option>)}
        </Select>
        <div className="categories" role="group" aria-label={siteText("按场景查看", "Browse scenes")} ref={bar}>
          {categories.map(([id, label]) => <a key={id} href={id ? '#illustrations/' + id : '#illustrations'}
            aria-current={group === id ? 'page' : undefined}>{label}{!id && <span>{artCount}</span>}</a>)}
        </div>
        <Switch label={reduced ? siteText("已减少动态效果", "Reduced motion") : siteText("微动效", "Animation")} disabled={reduced} checked={!reduced && enabled}
          onChange={event => setEnabled(event.target.checked)} />
      </div>}
      <div className="art-grid" role="group" aria-label={siteText("场景插画", "Scene illustrations")}>
        {visible.map(name => <ArtTile key={name + (enabled ? '-on' : '-off')} name={name} animated={enabled && !reduced} onOpen={() => show(name)} />)}
      </div>
      {selected && <Dialog title={<>{scenes[selected][0]} <code>{selected}</code></>} open={open}
        className="art-dialog" onClose={() => setOpen(false)}>
        <ArtDemo name={selected} animated={enabled && !reduced} initialView={detail === 'illustration' ? 'Illustration' : 'Empty'} />
      </Dialog>}
      {!detail && <section className="art-guide">
        <h2>{siteText("插画使用规范", "Illustration guidelines")}</h2>
        <p>{siteText("悬浮助手采用白色机身、黑色面屏和双眼，画布为 224 × 160。让视线和道具传达状态，保持机身比例，避免道具挡住眼睛。表格内建议用 98px，卡片用 168px，独立页面用 224px。", "Use the assistant at 98px in tables, 168px in cards or 224px on a full page. Keep the 224 × 160 proportions and the eyes visible.")}</p>
        <p>{siteText("优先说明原因，提供一个能恢复操作的入口。插画只在局部播放一次，减少动态效果时保留静态画面。下载的 SVG 使用透明背景，React 组件会随深浅主题调整。", "Explain the reason and give a way forward. Play the motion once. Under reduced motion, keep the static frame. SVGs have transparent backgrounds and the React components follow the theme.")}</p>
        <div className="token-links"><a href="#empty">{siteText("Empty 空状态 →", "Empty states →")}</a><a href="#illustration">{siteText("查看悬浮助手原形 →", "Assistant illustration →")}</a><a href="#motion">{siteText("动效规范 →", "Motion guide →")}</a></div>
      </section>}
    </>
  );
}
