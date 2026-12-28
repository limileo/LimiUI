import { isEnglish, siteLocale, siteText } from './language';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Button, Card, DatePicker, LimiProvider, type LimiLocale, SearchField, SegmentedControl, Toolbar, type ControlSize } from '@/components/ui';
import { Code, Download, Icon } from './shared';
import { entries } from './catalog';
import { siteHref } from './site-path';
import { pathFor, tokenSections } from './products';
import { name as packageName } from './package.json';

declare const UI_ARCHIVE: string;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <Card as="section" className="document"><h2>{title}</h2>{children}</Card>;
}

export function TokenIndex({ online, route, onNavigate }: {
  online: boolean;
  route: string;
  onNavigate: (id: string) => void;
}) {
  return <nav className="token-links token-index" aria-label={siteText("设计规范快捷导航", "Design guide navigation")} tabIndex={-1}>
    {Object.entries(tokenSections).map(([id, [title]]) =>
      <a key={id} className="squircle" href={online ? siteHref(pathFor(id, entries)) : '#' + id}
        aria-current={route === id ? 'location' : undefined}
        onClick={event => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          // 离线版交给原生片段导航。同址重选不会触发 hashchange，需要显式定位。
          if (!online && route !== id) return;
          event.preventDefault();
          if (route !== id) history.pushState(null, '', event.currentTarget.href);
          onNavigate(id);
        }}>{title}<Icon name="arrow" size={14} /></a>)}
  </nav>;
}

function Chapter({ id, children }: { id: keyof typeof tokenSections; children: ReactNode }) {
  return <Card as="section" id={id} className="document chapter" aria-labelledby={id + '-title'}>
    <div className="chapter-head">
      <h2 id={id + '-title'} tabIndex={-1}>{tokenSections[id][0]}</h2>
      <a href="#tokens" className="squircle">{siteText("返回目录", "Back to contents")}<Icon name="arrow" size={14} /></a>
    </div>
    {children}
  </Card>;
}

const colors = [
  [siteText("页面", "Page"), 'limi-page', siteText("工作台整页底色", "Workspace background")], [siteText("表面", "Surface"), 'limi-surface', siteText("卡片与输入框底色", "Cards and fields")],
  [siteText("次级表面", "Subtle surface"), 'limi-surface-muted', siteText("分组面板的底色", "Grouped panels")], [siteText("主文字", "Primary text"), 'limi-fg', siteText("标题与回答正文", "Headings and replies")],
  [siteText("辅助文字", "Secondary text"), 'limi-fg-muted', siteText("时间戳与字段提示", "Timestamps and hints")],
  [siteText("分隔线", "Divider"), 'limi-border-divider', siteText("表格内部行线", "Table rows")], [siteText("容器描边", "Surface border"), 'limi-border-surface', siteText("表格与卡片外框", "Tables and cards")],
  [siteText("控件描边", "Control border"), 'limi-border-control', siteText("次按钮与输入框的基色", "Buttons and inputs")], [siteText("悬停描边", "Hover border"), 'limi-border-hover', siteText("指针移入可编辑字段", "Editable fields on hover")],
  [siteText("主操作", "Primary action"), 'limi-action', siteText("发送与保存按钮底色", "Send and save buttons")], [siteText("操作悬停", "Action hover"), 'limi-action-hover', siteText("主按钮悬停底色", "Primary buttons on hover")],
  [siteText("反色文字", "On action"), 'limi-action-text', siteText("主按钮内的文字", "Primary button text")],
  [siteText("交互高亮", "Highlight"), 'limi-highlight', siteText("选中项与焦点基色", "Selection and focus")], [siteText("高亮前景", "On highlight"), 'limi-on-highlight', siteText("选中框内的对勾", "Selection checkmark")],
  [siteText("推荐底色", "Featured"), 'limi-recommended', siteText("模型推荐标签", "Model badge")], [siteText("推荐文字", "On featured"), 'limi-on-recommended', siteText("橙底上的白色文字", "White text on orange")],
  [siteText("品牌蓝", "Brand blue"), 'limi-brand-500', siteText("插图与辅助信息", "Illustrations and hints")], [siteText("链接", "Link"), 'limi-link', siteText("正文内的可访问链接", "Links in body text")],
  [siteText("靛蓝", "Indigo"), 'limi-chart-indigo', siteText("主要趋势与第一组数据", "Trends and first series")], [siteText("青绿", "Teal"), 'limi-chart-jade', siteText("增长与激活", "Growth and activation")],
  [siteText("琥珀", "Amber"), 'limi-chart-amber', siteText("收入与第三组数据", "Revenue and third series")], [siteText("珊瑚", "Coral"), 'limi-chart-rose', siteText("退款与第四组数据", "Refunds and fourth series")],
  [siteText("天蓝", "Sky"), 'limi-chart-sky', siteText("对照序列与流量", "Comparisons and traffic")], [siteText("藤紫", "Violet"), 'limi-chart-violet', siteText("细分类目与分布", "Categories and shares")],
  [siteText("成功", "Success"), 'limi-positive', siteText("工具调用完成", "Tool call completed")], [siteText("警告背景", "Warning surface"), 'limi-warning-surface', siteText("用量提醒的底色", "Usage alerts")],
  [siteText("警告文字", "Warning text"), 'limi-warning-text', siteText("提醒中的剩余额度", "Remaining quota")], [siteText("错误", "Error"), 'limi-negative', siteText("失败原因与错误摘要", "Failure details")],
];

function ColorScale() {
  const [message, setMessage] = useState('');
  const computed = getComputedStyle(document.documentElement);
  return <Chapter id="tokens/colors">
    <p>{siteText("浅色主题用黑色表示选中，深色主题用近白色。主操作与选中项即使颜色相同，也各用自己的变量。切换右上角主题可比较色值。", "Selections use black in light mode and near-white in dark mode. Keep action and selection tokens separate even when their values match. Switch themes to compare.")}</p>
    <div className="colors">
      {colors.map(([label, name, use]) => (
        <button key={name} type="button" className="squircle" onClick={async () => {
          const css = 'var(--' + name + ')';
          try { await navigator.clipboard.writeText(css); setMessage(siteText("已复制 ", "Copied ") + css); }
          catch { setMessage(siteText("请手动复制 ", "Copy manually ") + css); }
        }}>
          <span className="squircle swatch" style={{ backgroundColor: 'var(--' + name + ')' }} />
          <span>{label}</span><code>{computed.getPropertyValue('--' + name).trim()}</code>
          <small>{use}</small><code>--{name}</code>
        </button>
      ))}
    </div>
    <p role="status">{message || siteText("点击色块复制 CSS 变量。新组件可以通过下方语义变量引用这些颜色。", "Select a swatch to copy its CSS variable. Reference semantic tokens in new components.")}</p>
    <details className="spec-notes">
      <summary>{siteText("在工作台中区分正文、选中项和任务状态", "Text, selection and task status")}</summary>
      <p>{siteText("图表用辅助色区分数据，同一指标跨卡片、图例和明细保持同色。比较前后周期时使用实线和虚线，分类图同时标注名称与数值。控件选中仍用黑白高亮。", "Keep metric colors consistent across charts, legends and tables. Use solid and dashed lines for period comparisons. Label categories with both name and value. Keep control highlights neutral.")}</p>
      <p>{siteText("任务排队时用辅助色，运行时用高亮色，完成或失败时配合状态文字。保留文字标签，方便用户在颜色相近时判断进度。", "Use muted text for queued tasks and a highlight for active tasks. Include a status label so people can tell each state apart without color.")}</p>
      <Code language="CSS" text={`.workspace { background: var(--limi-surface); color: var(--limi-fg); }
.workspace small { color: var(--limi-fg-muted); }
.workspace [aria-selected="true"] { color: var(--limi-selected); }
.task[data-status="waiting"] { color: var(--limi-status-waiting); }
.task[data-status="running"] { color: var(--limi-status-running); }
.task[data-status="complete"] { color: var(--limi-status-complete); }
.task[data-status="failed"] { color: var(--limi-status-failed); }`} />
      <p>{siteText("安装包中的", "The package includes")} <code>tokens.json</code> {siteText("记录默认值和深色覆盖值，", "for defaults and dark overrides, and")}<code>catalog.json</code> {siteText("提供对应组件的接入示例。", "for component examples.")}</p>
    </details>
  </Chapter>;
}

const levels = [
  ['hero', siteText("首屏主标题", "Hero"), '36–72', 650, 1.12, siteText("从一个问题开始", "Start with a question")],
  ['page', siteText("页面标题", "Page title"), '24', 600, isEnglish ? 1.3 : 1.35, siteText("资料研究工作台", "Research workspace")],
  ['title', siteText("内容分组", "Section"), '20', 600, isEnglish ? 1.3 : 1.35, siteText("本次引用的资料", "Sources")],
  ['intro', siteText("段落导语", "Lead"), '16', 400, 1.6, siteText("从八份访谈中提取用户最关心的问题。", "Find common concerns across eight interviews.")],
  ['body', siteText("正文与回答", "Body and replies"), '14', 400, isEnglish ? 1.55 : 1.72, siteText("受访者最关注离线访问和跨设备同步。", "Participants asked for offline access and sync across devices.")],
  ['caption', siteText("来源与时间", "Source and time"), '12', 400, isEnglish ? 1.45 : 1.6, siteText("访谈记录 03 · 2 分钟前更新", "Interview 03 · Updated 2 minutes ago")],
] as const;

function TypeScale() {
  return <Chapter id="tokens/type">
    <p>{siteText("首屏大标题随视口宽度缩放。工作台用 24px 标识页面，20px 划分内容，14px 承载连续阅读。将文件大小、来源和时间收至 12px。", "Scale the hero with the viewport. Use 24px for page titles, 20px for sections, 14px for body text and 12px for metadata.")}</p>
    <p>{siteText(
      '中文正文行高为 1.72，英文为 1.55。切换语言时同步设置 lang 和 LimiProvider。按钮宽度按最长译文和加载图标预留，空间不足时整组换行。数字、日期与读屏提示使用同一种语言。',
      'Use a line height of 1.55 for English body text and 1.72 for Chinese. Match lang to LimiProvider. Size controls for the longest translation plus its loading icon, and wrap groups on narrow screens. Keep numbers, dates and accessible labels in the same locale.',
    )}</p>
    <div className="type-samples">
      {levels.map(([key, label, size, weight, height, text]) => <div key={key}>
        <div><strong>{label}</strong><code>--limi-text-{key}</code>
          <small>{size}{siteText("px · 字重", "px · weight")} {weight} · {height} {siteText("倍行高", "line height")}</small></div>
        <span style={{ fontSize: 'var(--limi-text-' + key + ')', fontWeight: weight, lineHeight: height }}>{text}</span>
      </div>)}
    </div>
    <p>{siteText("字号按根字号 16px 换算。字号变量只决定大小，上方示例给出了建议搭配。正文可直接用", "Sizes assume a 16px root. The size token controls only font size. For body text, use ")} <code>font: var(--limi-font-body)</code>{siteText("，表单标签用", ". For field labels, use ")} <code>--limi-font-label</code>{siteText("，保留 14px 并把字重提高到 500。", " for 14px text with a weight of 500.")}</p>
  </Chapter>;
}

const spaces = [
  [1, siteText("表单标签与输入框的垂直间距", "Label to field")],
  [2, siteText("字数统计或校验提示与输入框的间距，同排控件之间的距离", "Field to hint or validation message, and gaps between controls")],
  [3, siteText("操作结果与控件的间距、文件行两侧留白、表格单元格上下内边距", "Action feedback, file row insets and vertical cell padding")],
  [4, siteText("表格单元格左右内边距", "Horizontal cell padding")],
  [5, siteText("标准卡片内边距、标签页之间的距离", "Card padding and gaps between tabs")],
  [6, siteText("对话框说明文字与操作区的间距", "Dialog description to actions")],
  [8, siteText("首屏大按钮的左右内边距", "Horizontal padding for hero buttons")],
] as const;

function SpacingScale() {
  const [density, setDensity] = useState('regular');
  const inset = density === 'regular' ? '--limi-row-inset' : '--limi-row-inset-sm';
  return <Chapter id="tokens/spacing">
    <p>{siteText("标签距输入框 4px，字数统计和校验提示距输入框 8px。「已创建」等操作结果在按钮下方留 12px，没有结果时不占位。下方按根字号 16px 换算。", "Leave 4px between labels and fields, 8px for hints and 12px for action results. Hide empty result space.")}</p>
    <div className="space-scale">
      {spaces.map(([n, example]) => <div key={n}>
        <span aria-hidden="true" style={{ width: 'var(--limi-space-' + n + ')' }} />
        <strong>{n * 4}px</strong><code>--limi-space-{n}</code><span>{example}</span>
      </div>)}
    </div>
    <div className="spec-controls">
      <h3>{siteText("悬停时，两端该留多少空间？", "How much room does a hover row need?")}</h3>
      <SegmentedControl label={siteText("行内留白", "Row inset")} value={density} onChange={setDensity} options={[
        { value: 'regular', label: siteText("常规 12px", "Default 12px") }, { value: 'compact', label: siteText("紧凑 8px", "Compact 8px") },
      ]} />
    </div>
    <div className="space-demo squircle" style={{ '--row-padding': 'var(' + inset + ')' } as CSSProperties}>
      <a className="squircle" href="#file-card"><Icon name="file-txt" size={22} />{siteText("调研摘要.txt", "Summary.txt")}<Icon name="arrow" size={16} /></a>
      <code>padding-inline: var({inset})</code>
    </div>
    <p>{siteText("文件行两侧各留 12px，思考步骤等紧凑行各留 8px。虚线标出内容边界。请把内边距写在常态，悬停时只改变底色和箭头位置，文件名保持原位。", "Allow 12px on each side of file rows and 8px for compact steps. Dashed lines show the content edges. Set padding on the base state and animate only the background and arrow.")}</p>
  </Chapter>;
}

const radii = [
  ['control', siteText("控件", "Controls"), siteText("单行输入框、选择器和普通按钮共用这一档。并排使用时把高度也设成相同的值。", "Give adjacent fields, selects and buttons the same height and radius.")],
  ['table', siteText("表格", "Tables"), siteText("只把圆角加在表格最外层，行线与单元格保持平直。横向滚动也由外层承接，默认不加外投影。", "Apply the radius and horizontal scrolling to the outer wrapper. Keep rows straight and the table flat.")],
  ['action', siteText("首屏按钮", "Hero actions"), siteText("用于指定 size=\"hero\" 的大按钮与消息气泡。它与表格的基础值相同，两者可独立调整。", "Hero buttons and bubbles share the default table radius with an independent token.")],
  ['card', siteText("卡片", "Cards"), siteText("用于标准卡片和 Sender 消息输入框。输入框聚焦只加深内描边，外轮廓保持不动。", "Cards and message inputs use this radius. On focus, darken the inset stroke without moving the outline.")],
  ['dialog', siteText("对话框", "Dialogs"), siteText("用于悬浮在页面中央的 Dialog。贴屏的 Drawer 保持直角，让边缘与视口贴合。", "Use for centered dialogs. Keep drawers flush with the viewport edges.")],
  ['panel', siteText("大面板", "Panels"), siteText("用于 Card 的 panel 和 promo 变体，给大面积分组容器留出更舒展的转角。", "Use for large panel and promo cards.")],
] as const;

function RadiusScale() {
  const [selected, select] = useState(0);
  const computed = getComputedStyle(document.documentElement);
  const [name, label, note] = radii[selected];
  const token = '--limi-radius-' + name;
  const radius = computed.getPropertyValue(token).trim();
  const scale = parseFloat(computed.getPropertyValue('--limi-squircle-scale'));
  const adjusted = Number((parseFloat(radius) * scale).toFixed(2));
  return <Chapter id="tokens/radii">
    <p>{siteText("先按组件用途选基础半径。选择下方样本，查看它对应的变量、连续圆角半径和浏览器回退值。", "Choose a sample to see its base radius, continuous corner radius and browser fallback.")}</p>
    <div className="radii" role="group" aria-label={siteText("圆角用途", "Corner usage")}>
      {radii.map(([key, title], index) => <button key={key} type="button" className="squircle"
        aria-pressed={selected === index} onClick={() => select(index)}
        style={{ '--squircle-radius': 'var(--limi-radius-' + key + ')' } as CSSProperties}>
        <span>{title}</span><code>{computed.getPropertyValue('--limi-radius-' + key).trim()}</code>
      </button>)}
    </div>
    <div aria-live="polite">
      <p><strong>{label} · {radius}</strong>　{note}</p>
      <p>{siteText("给元素加上", "Add the")} <code>squircle</code> {siteText("类，再设置基础变量。支持连续圆角时，样式自动换算为", "class and set the base variable. Browsers with continuous corners use ")} {radius} × {scale} = {adjusted}{siteText("px，其他浏览器沿用", "px. The fallback is ")} {radius} {siteText("普通圆角。只传基础值，避免重复放大。", ". Supply the base radius only.")}</p>
    </div>
    <Code key={token} language="CSS" text={`.example.squircle {
  --squircle-radius: var(${token});
}`} />
  </Chapter>;
}

const shadows = [
  ['none', siteText("无投影", "Flat"), siteText("表格、静态卡片", "Tables and static cards"), siteText("内容与页面处于同一平面。用容器描边限定表格外框，用更浅的分隔线区分行。", "Use the surface border for the frame and lighter dividers between rows.")],
  ['control', siteText("控件", "Controls"), siteText("滑块、开关、分段选项", "Sliders, switches and segments"), siteText("只有可移动的触点或选中底板高于轨道。投影加在触点上，轨道保持平面。", "Apply a shadow to the moving thumb or selected segment. Keep the track flat.")],
  ['raised', siteText("抬起", "Raised"), siteText("卡片悬停、活动卡片", "Active cards and hover"), siteText("用于可点击卡片的悬停反馈。鼠标移出后恢复静态层级，避免同一列表的每张卡片都显得悬浮。", "Lift interactive cards on hover. Return them to the resting level when the pointer leaves.")],
  ['floating', siteText("浮层", "Overlay"), siteText("下拉菜单、提示、通知", "Menus, tips and notices"), siteText("菜单或提示暂时覆盖正文，页面其余区域仍可操作。投影应落在面板外侧，避免被父容器裁切。", "The rest of the page stays interactive. Leave room for the shadow outside its panel.")],
  ['modal', siteText("模态", "Modal"), siteText("对话框、抽屉", "Dialogs and drawers"), siteText("用户需要先确认或取消，才能继续操作页面。投影配合遮罩，并由 Dialog 或 Drawer 管理键盘焦点。", "Pair the shadow with a backdrop. The dialog or drawer manages focus until the user confirms or cancels.")],
] as const;

function ShadowScale() {
  const [selected, setSelected] = useState(2);
  const [name, label, , note] = shadows[selected];
  const token = '--limi-shadow-' + name;
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return <Chapter id="tokens/shadows">
    <p>{siteText("先判断元素遮住了什么、用户能否继续操作背后的内容。选择一档查看具体参数，切换深色主题可以比较阴影浓度。", "Choose the level based on what is covered and whether users can still interact with it. Switch themes to compare shadows.")}</p>
    <div className="shadow-scale squircle" role="group" aria-label={siteText("投影层级", "Shadow level")}>
      {shadows.map(([key, title, usage], index) => (
        <button key={key} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
          <span className="shadow-tile squircle" aria-hidden="true"
            style={{ boxShadow: 'var(--limi-shadow-' + key + ')' }}>0{index}</span>
          <span className="shadow-caption"><strong>{title}</strong><span>{usage}</span></span>
        </button>
      ))}
    </div>
    <div aria-live="polite">
      <p><strong>{label}</strong>　{note}</p>
      <code className="shadow-parameters">{value}</code>
    </div>
    {name !== 'none' && <p>{siteText("第一层短阴影贴近边缘，第二层长阴影表现离底面的距离。每层依次为水平偏移、垂直偏移、模糊半径、可选的扩展半径和颜色。", "The short layer defines the edge. The longer layer conveys distance. Each uses horizontal and vertical offsets, blur, optional spread and color.")}</p>}
    <Code key={name} language="CSS" text={`box-shadow: var(${token});`} />
  </Chapter>;
}


const heights = {
  sm: [32, siteText("紧凑工具栏", "Compact"), siteText("表格批量操作、列表行内编辑，给数据保留更多空间。", "Use for bulk actions and inline edits in tables.")],
  md: [36, siteText("默认表单", "Default form"), siteText("常规搜索与筛选工具栏。未指定尺寸时，单行控件采用这一档。", "The default for single-line controls, such as search and filters.")],
  lg: [40, siteText("重点输入", "Large"), siteText("登录、创建项目和独立搜索表单，适合字段较少的场景。", "Use for login, project creation and short search forms.")],
  hero: [48, siteText("首屏操作", "Hero"), siteText("适合首页搜索与主要行动入口。同排按钮继承高度，单独给按钮指定 hero 尺寸还会放大圆角与左右留白。", "Use for prominent search and actions. Buttons inherit the row height. The hero size also increases the radius and padding.")],
} as const;

function BorderScale() {
  const [size, setSize] = useState<ControlSize>('md');
  const [search, setSearch] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [height, label, note] = heights[size];
  return <Chapter id="tokens/borders">
    <p>{siteText("同一行的控件通过", "Controls in a row inherit height from")} <code>Toolbar</code> {siteText("继承高度。切换尺寸观察输入框与按钮的上下边缘，再点进搜索框或模拟报错，比较描边变化。", ". Switch sizes to check alignment, then focus the field or simulate an error to compare borders.")}</p>
    <div className="spec-controls">
      <SegmentedControl label={siteText("控件高度", "Control height")} value={size} onChange={setSize}
        options={(Object.keys(heights) as ControlSize[]).map(value => ({ value, label: heights[value][0] }))} />
      <Button size="sm" variant="secondary" aria-pressed={invalid}
        onClick={() => setInvalid(!invalid)}>{invalid ? siteText("解除报错", "Clear error") : siteText("模拟报错", "Show error")}</Button>
    </div>
    <div className="stroke-demo squircle">
      <Toolbar size={size} className="ruler">
        <SearchField placeholder={siteText("搜索模型", "Find a model")} value={search} onChange={e => setSearch(e.target.value)}
          aria-invalid={invalid} aria-describedby={invalid ? 'sample-error' : undefined} />
        <Button variant="secondary" onClick={() => { setSearch(''); setInvalid(false); }}>{siteText("清空", "Clear")}</Button>
      </Toolbar>
      {invalid && <span role="alert" id="sample-error">{siteText("示例错误，请检查模型名称的格式。", "Check the model name format.")}</span>}
    </div>
    <p aria-live="polite"><strong>{height}px · {label}</strong>　{note} {siteText("设置", "Set")} <code>size=&quot;{size}&quot;</code> {siteText("对应", "to use")} <code>--limi-height-{size}</code>{siteText('。', '.')}</p>
    <dl className="stroke-rules">
      <div><dt>{siteText("默认与悬停", "Default and hover")}</dt><dd>{siteText("输入框、选择器、标签和消息框用 1px 内投影模拟描边，偏移和模糊均为 0。默认取控件描边色的 62% 与底色混合，悬停换成悬停描边色。", "Fields, selects, tags and message inputs use a 1px inset shadow with zero offset and blur. Mix 62% of the control border color into the surface, switching to the hover border on hover.")}</dd></div>
      <div><dt>{siteText("聚焦与报错", "Focus and error")}</dt><dd>{siteText("聚焦用", "For focus, use")} <code>--limi-highlight</code>{siteText("，保持 62% 配比。报错时改用 82% 的错误色，聚焦后保持红色。四种状态保持同一轮廓，不叠加外圈。", " at 62%. Errors use 82% of the error color and stay red on focus. Keep the outline geometry constant in all four states.")}</dd></div>
      <div><dt>{siteText("实线与回退", "Solid borders")}</dt><dd>{siteText("次按钮用 1px 实线，2 倍及以上屏幕的常规模式用 0.5px。高对比度或强制颜色模式下，输入框回退到 1px 实线。", "Secondary buttons use a 1px border, or 0.5px at 2× density and above. Fields fall back to a solid 1px border in high contrast and forced colors.")}</dd></div>
    </dl>
    <details className="spec-notes">
      <summary>{siteText("查看当前尺寸的工具栏代码", "Show code for this toolbar size")}</summary>
      <Code text={`import 'limiui/styles.css';
import { Button, SearchField, Toolbar } from 'limiui';

export function ModelSearch() {
  return (
    <form role="search">
      <Toolbar size="${size}">
        <SearchField placeholder="${siteText('搜索模型', 'Find a model')}" name="query" />
        <Button type="reset" variant="secondary">${siteText('清空', 'Clear')}</Button>
      </Toolbar>
    </form>
  );
}`} />
    </details>
    <div className="token-links">
      <a href="#blocks/chat">{siteText("试用消息输入框 →", "Try the message input →")}</a>
      <a href="#motion">{siteText("比较悬停与移出的缓动 →", "Compare hover and exit easing →")}</a>
    </div>
  </Chapter>;
}

export function Tokens() {
  return <div className="stack token-chapters">
    <ColorScale />
    <TypeScale />
    <SpacingScale />
    <RadiusScale />
    <ShadowScale />
    <BorderScale />
  </div>;
}

function CodingAssistants() {
  const [method, setMethod] = useState<'mcp' | 'skill' | 'index'>('mcp');
  const guide = 'https://github.com/limileo/LimiUI/blob/main/docs/coding-assistants' + (isEnglish ? '.en' : '') + '.md';
  return <Section title={siteText('AI 编程工具', 'AI coding tools')}>
    <div className="assistant-options">
      <SegmentedControl label={siteText('接入方式', 'Integration')} value={method} onChange={setMethod}
        options={[{ value: 'mcp', label: 'MCP' }, { value: 'skill', label: 'Agent Skill' }, { value: 'index', label: 'llms.txt' }]} />
    </div>
    {method === 'mcp' ? <>
      <p>{siteText('用 Codex CLI 注册本地只读服务，让助手按需查询组件、属性、示例和设计变量。以下命令使用仓库构建的目录。', 'Register a read-only local server with Codex CLI to look up components, props, examples and design tokens. These commands use the catalog built from the repository.')}</p>
      <Code key={method} language="Shell" text={`git clone https://github.com/limileo/LimiUI.git
cd LimiUI
npm ci
npm run build
codex mcp add limiui -- node "$PWD/scripts/limiui-mcp.mjs"`} />
    </> : method === 'skill' ? <>
      <p>{siteText('将仓库中的 skills/limiui 整个目录复制到应用的 .agents/skills/limiui。打开新的 Codex 会话，试试下面的提示词。', 'Copy the entire skills/limiui folder from the repository into .agents/skills/limiui in your app. Try this prompt in a new Codex session.')}</p>
      <Code key={method} language={siteText('提示词', 'Prompt')} text={siteText('$limiui 请查看项目安装的 AIComposer 示例，接入附件队列和推理强度选择，然后运行类型检查。', 'Use $limiui to inspect the installed AIComposer example, add an attachment queue and reasoning controls, then run the type check.')} />
    </> : <>
      <p>{siteText('将索引链接发给能读取网页的助手。每个条目都提供 Markdown 文档和完整 TSX 示例。', 'Share this index with a web-enabled assistant. Each entry links to Markdown documentation with a complete TSX example.')}</p>
      <Code key={method} language="URL" text="https://ui.limi.art/llms.txt" />
    </>}
    <a className="limi-text-link" href={guide} target="_blank" rel="noopener noreferrer">
      {siteText('查看完整接入指南', 'Read the integration guide')} <Icon name="arrow" size={15} />
    </a>
  </Section>;
}

export function Guide() {
  const [locale, setLocale] = useState<LimiLocale>(siteLocale);
  const [starter, setStarter] = useState<'blank' | 'ai' | 'dashboard'>('blank');
  const [framework, setFramework] = useState<'vite' | 'next'>('vite');
  return (
    <div className="stack">
      <Section title={siteText('安装到你的 React 项目', 'Install in a React project')}>
        <p>{siteText('在项目根目录运行安装命令，在应用入口引入一次样式。支持 React 18.2 至 19，构建工具需支持 ESM 和 CSS 导入。', 'Run the install command in your project root and import the styles once in your app entry point. Use React 18.2 through 19 and a bundler with ESM and CSS support.')}</p>
        {!UI_ARCHIVE && <a className="live-doc" href="#playground"><Icon name="code" size={16} />
          {siteText('在浏览器中试用', 'Try in the playground')}</a>}
        <Code language="Shell" text={`npm install ${packageName}`} />
        <Code text={`import '${packageName}/styles.css';
import { Button } from '${packageName}';

export function Start() {
  return <Button size="hero">${siteText('立即开始', 'Get started')}</Button>;
}`} />
      </Section>
      <Section title={siteText('新建项目', 'Create a project')}>
        <p>{siteText('使用 Node.js 22.12 或更高版本。选好框架和模板后，在父目录运行命令，创建一个独立的 TypeScript 项目。', 'Use Node.js 22.12 or later. Choose a framework and template, then run these commands in a parent directory to create a TypeScript app.')}</p>
        <div className="starter-options">
          <SegmentedControl label={siteText('示例框架', 'Example framework')} value={framework} onChange={setFramework}
            options={[{ label: 'Vite', value: 'vite' }, { label: 'Next.js', value: 'next' }]} />
          <SegmentedControl label={siteText('项目模板', 'Project template')} value={starter} onChange={setStarter}
            options={[
              { label: siteText('空白', 'Blank'), value: 'blank' },
              { label: siteText('AI 工作台', 'AI chat'), value: 'ai' },
              { label: siteText('看板', 'Dashboard'), value: 'dashboard' },
            ]} />
        </div>
        <Code key={framework + starter} language="Shell" text={`npx create-limiui@latest my-app --framework ${framework} --template ${starter} --lang ${isEnglish ? 'en' : 'zh'} --yes --install
cd my-app
npm run dev`} />
        <p>{starter === 'ai'
          ? siteText('在 Workspace.tsx 中替换本地模拟回复。请把模型密钥留在服务端。', 'Replace the simulated replies in Workspace.tsx. Keep model keys on your server.')
          : starter === 'dashboard'
            ? siteText('在 Dashboard.tsx 中替换示例数据，切换周期核对总数和趋势。', 'Replace the sample data in Dashboard.tsx and switch periods to check totals and trends.')
            : siteText('打开终端显示的地址，编辑 Welcome.tsx 查看变化。', 'Open the URL in your terminal and edit Welcome.tsx to see your changes.')}</p>
        <p>{siteText('如需配置 Codex、Cursor 或 Claude Code，单独运行 ', 'To choose project rules for Codex, Cursor or Claude Code, run ')}<code>npx create-limiui@latest</code>{siteText('，按提示选择。', ' and follow the prompts.')}</p>
      </Section>
      {!UI_ARCHIVE && <CodingAssistants />}
      {UI_ARCHIVE && <Section title={siteText('可选的离线安装', 'Optional archive install')}>
        <p>{siteText('如果使用下载的组件包，将它放在项目根目录，改用以下命令安装。样式和组件的引入方式相同。', 'To install from a download instead, place the archive in your project root and run the command below. Use the same style and component imports.')}</p>
        <Download />
        <Code language="Shell" text={`npm install ./${UI_ARCHIVE}`} />
      </Section>}
      <Section title={siteText('语言与内置文案', 'Language and built-in labels')}>
        <p>{siteText('切换下方示例的语言，查看日期、月份和读屏提示的变化。LimiProvider 默认使用简体中文，支持局部覆盖。业务数据和自定义文案由应用管理。', 'Switch the example to compare dates, months and accessible labels. LimiProvider defaults to Simplified Chinese. It applies only to its subtree. Your app supplies its own content.')}</p>
        <div className="locale-sample">
          <SegmentedControl label={siteText('示例语言', 'Example language')} value={locale} onChange={setLocale}
            options={[{ label: '简体中文', value: 'zh-CN' }, { label: 'English', value: 'en-US' }]} />
          <div lang={locale}>
            <LimiProvider locale={locale}>
              <DatePicker defaultValue="2028-02-29" />
            </LimiProvider>
          </div>
        </div>
        <Code text={`import 'limiui/styles.css';
import { DatePicker, LimiProvider } from 'limiui';

export function Schedule() {
  return (
    <div lang="${locale}">
      <LimiProvider locale="${locale}">
        <DatePicker defaultValue="2028-02-29" />
      </LimiProvider>
    </div>
  );
}`} />
        <p>{siteText('用 messages 覆盖单条提示，其他提示继续使用当前语言。使用 useLimiLocale() 获取 locale 和 t，用 localize(中文文案, 英文文案) 选择自己的界面文案。', 'Override a single message and keep other locale defaults. Read locale, t and localize with useLimiLocale(). Pass both translations to localize(zh, en) for your own labels.')}</p>
        <Code text={`<LimiProvider locale="${locale}" messages={{ '选择日期': '${locale === 'en-US' ? 'Pick a date' : '选择交付日期'}' }}>
  <DatePicker />
</LimiProvider>`} />
      </Section>
      <Section title={siteText('使用组合模块', 'Use a block')}>
        <p>{siteText('组合模块和基础组件在同一个安装包里。Vite 在 main.tsx 引入样式。Next.js 在根布局引入样式，交互组件放在客户端边界内。', 'Blocks ship with the components. In Vite, load styles in main.tsx. In Next.js, load styles in the root layout and put interactive components inside a client boundary.')}</p>
        <Code text={`'use client';
import 'limiui/styles.css';
import 'limiui/blocks.css';
import { AIComposer } from 'limiui/blocks';

export default function App() {
  return <AIComposer onSubmit={text => console.log(text)} />;
}`} />
        <p>{siteText('对话助手、筛选表格、表单校验和偏好设置提供完整源码。打开组合模块的代码页签，复制到项目后按需修改。', 'Chat, table filtering, validation and preferences are source examples. Copy them from the Code tab in Blocks and adapt them in your app.')}</p>
      </Section>
      <Section title={siteText('接入模型服务', 'Connect a model service')}>
        <p>{siteText('下载对话助手工程，解压后在 server.mjs 所在目录运行以下命令。默认使用本地示例数据。', 'Download and unpack the chat starter. Run these commands alongside server.mjs to start with local sample data.')}</p>
        <Code language="Shell" text={'node --test service.test.mjs\nnode server.mjs'} />
        <p>{siteText('访问终端显示的地址，发送消息并尝试停止。连接模型时，按工程 README 在服务端配置接口地址、模型名和凭据，再重启服务。', 'Open the URL in the terminal, send a message and try stopping it. Follow the starter README to set the endpoint, model ID and credentials on the server only, then restart it.')}</p>
        <a href="#templates" className="market-text">{siteText('下载带流式服务的对话起步项目', 'Explore starter projects')} <Icon name="arrow" /></a>
      </Section>
      <Section title={siteText('组件索引与设计变量', 'Component catalog and tokens')}>
        <p>{siteText('catalog.json 包含组件属性、交互示例和任务索引。tokens.json 记录亮色默认值、深色覆盖和语义变量。', 'Use catalog.json for component props, examples and tasks. Read tokens.json for light defaults, dark overrides and semantic variables.')}</p>
        <Code language="JS" text={"import catalog from 'limiui/catalog.json';\nimport tokens from 'limiui/tokens.json';\n\nconst sender = catalog.demos.find(item => item.name === 'Sender');"} />
        <a href="#tasks" className="market-text">{siteText('按任务查找', 'Find components by task')} <Icon name="arrow" /></a>
      </Section>
      <Section title={siteText('切换主题', 'Change theme')}>
        <p>{siteText('在页面根元素设置 data-theme。只需颜色、尺寸与连续圆角时，可以单独引用 limiui/tokens.css。', 'Set data-theme on the document root. Import limiui/tokens.css on its own for colors, sizes and continuous corners.')}</p>
        <Code language="JS" text={`document.documentElement.dataset.theme = 'dark';`} />
        <p>{siteText('在组件样式后覆盖 --limi-link、--limi-radius-action 和 --limi-font-sans，分别调整链接、按钮圆角和字体。深色主题可在 [data-theme="dark"] 下单独设色。', 'Override --limi-link, --limi-radius-action and --limi-font-sans after the base styles to customize links, button corners and typography. Use [data-theme="dark"] for dark theme colors.')}</p>
        <a href="#tokens" className="market-text">{siteText('查看设计变量', 'Explore design tokens')} <Icon name="arrow" /></a>
      </Section>
    </div>
  );
}
