import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, SearchField, SegmentedControl, Switch } from '@/components/ui';
import { Icon, fileIconNames, getFileIconName, iconNames } from '@/components/ui/icons';
import { useSlidingIndicator } from '../src/components/ui/indicator';
import { siteText } from './language';
import { Code, durationMs } from './shared';

declare const UI_ICON_CSS: string;
type IconName = (typeof iconNames)[number];

export const iconGroups = {
  chat: [siteText("AI 对话", "AI chat"), ['chat', 'note', 'bot', 'send', 'mic', 'voice', 'attach', 'stop', 'retry', 'branch', 'quote', 'like', 'dislike', 'globe', 'model']],
  files: [siteText("文件媒体", "Media"), ['picture', 'book', 'download', 'upload', 'file', 'folder', 'link', 'code', 'table', 'video', 'play', 'pause', 'camera', 'volume', 'archive']],
  edit: [siteText("编辑操作", "Editing"), ['search', 'reset', 'copy', 'plus', 'edit', 'trash', 'share', 'pin', 'star', 'bookmark', 'filter', 'sliders', 'eye', 'lock', 'more']],
  layout: [siteText("导航状态", "Navigation"), ['home', 'grid', 'shapes', 'list', 'layers', 'motion', 'palette', 'down', 'arrow', 'right', 'moon', 'sun', 'check', 'close', 'clock', 'bell']],
  charts: [siteText("数据分析", "Analytics"), ["dashboard","trend","bars","pie","pulse","users","wallet","coins","target","gauge","funnel","scatter","calendar","compare","receipt"]],
  documents: [siteText("文档格式", "Files"), fileIconNames],
} as const satisfies Record<string, readonly [string, readonly IconName[]]>;

type Group = keyof typeof iconGroups;
const options = (Object.keys(iconGroups) as Group[]).map(value => ({ value, label: iconGroups[value][0] }));

export const iconPage = {
  id: 'icons', title: siteText('图标库','Icons'), icon: 'shapes',
  description: siteText(`${iconNames.length} 个图标，分为 ${options.length} 类。按名称或文件扩展名搜索，悬停或聚焦预览动效，选中后可复制 SVG 或 React 代码。`, `${iconNames.length} icons across ${options.length} categories. Search by name or extension. Hover or focus to preview motion and select an icon to copy SVG or React code.`),
} as const;

const usage: Record<IconName, [string, string]> = {
  'file-pdf': [siteText("PDF 文档", "PDF document"), siteText("适用于 PDF 手册、合同或报告。红色折角纸张中的 PDF 字样由矢量路径绘制。", "Identify PDF reports, manuals and agreements.")],
  'file-doc': [siteText("Word 文档", "Word document"), siteText("标识 DOC、DOCX、ODT、WPS 等可编辑的文字文档。", "Use for DOC, DOCX, ODT and WPS documents.")],
  'file-xls': [siteText("Excel 表格", "Spreadsheet"), siteText("标识 XLS、XLSX、ODS 和 Numbers 工作簿。", "Use for XLS, XLSX, ODS and Numbers workbooks.")],
  'file-ppt': [siteText("PowerPoint 演示文稿", "Presentation"), siteText("标识 PPT、PPTX、Keynote 和 ODP 演示文件。", "Use for PPT, PPTX, Keynote and ODP slides.")],
  'file-txt': [siteText("纯文本", "Plain text"), siteText("用于 TXT 文本、日志和无格式的笔记。", "Identify plain notes, TXT files and logs.")],
  'file-md': [siteText("Markdown 文档", "Markdown"), siteText("标识 MD、MDX 和 Markdown 格式的说明文档。", "Use for MD, MDX and Markdown documentation.")],
  'file-csv': [siteText("CSV 数据表", "CSV table"), siteText("网格标识 CSV、TSV 等以分隔符组织的数据。", "Identify delimited data such as CSV or TSV.")],
  'file-json': [siteText("JSON 数据", "JSON data"), siteText("花括号标识 JSON、JSONL 和 GeoJSON 数据文件。", "Use for JSON, JSONL and GeoJSON data.")],
  'file-code': [siteText("代码文件", "Source code"), siteText("尖括号标识脚本、源代码及配置文件。", "Identify scripts, source files and configuration.")],
  'file-zip': [siteText("压缩包", "Archive file"), siteText("拉链标识 ZIP、RAR、7Z、TAR 和 GZ 等压缩文件。", "Identify compressed files such as ZIP, RAR and 7Z.")],
  'file-img': [siteText("图片文件", "Image file"), siteText("用于 PNG、JPG、WebP、SVG 等图片附件。无需读取图片内容。", "Use when no thumbnail is available for an image.")],
  'file-audio': [siteText("音频文件", "Audio file"), siteText("音频波形标识 MP3、WAV、M4A 等声音文件。", "Pair a recording with its duration and filename.")],
  'file-video': [siteText("视频文件", "Video file"), siteText("播放符号标识 MP4、MOV、WebM 等视频附件。", "Identify video attachments before loading a preview.")],
  'file-art': [siteText("设计源文件", "Design file"), siteText("钢笔尖标识 FIG、Sketch、PSD 和 AI 等设计稿。", "Identify editable design assets.")],
  'file-other': [siteText("通用文件", "Other file"), siteText("文件扩展名和 MIME 类型都无法识别时使用，保留原始文件名。", "Fallback when the type is unknown.")],
  dashboard: [siteText("仪表盘", "Dashboard"),siteText("看板首页，汇总多个业务指标。", "Open an overview of key metrics and charts.")],
  trend: [siteText("趋势", "Trend"),siteText("表示走势或增长分析，下降时同时标明变化方向。", "Show changes over time with the period and units.")],
  bars: [siteText("柱状图", "Bar chart"),siteText("比较多个周期或类别的数值。", "Compare amounts across categories.")],
  pie: [siteText("饼图与环图", "Share"),siteText("展示各类数据占总量的比例。", "Show how each part contributes to the total.")],
  pulse: [siteText("监控", "Activity"),siteText("查看请求状态和服务异常。", "Indicate recent requests or system health.")],
  users: [siteText("用户", "Users"),siteText("分组查看用户数量、渠道与转化。", "Represent team members or a visitor count.")],
  wallet: [siteText("钱包", "Wallet"),siteText("查看收入、余额与支出。", "Access balances and billing settings.")],
  coins: [siteText("用量", "Cost"),siteText("标注计费用量或账户额度。", "Pair a usage charge with its currency.")],
  target: [siteText("目标", "Goal"),siteText("表示付费转化率与目标进度。", "Show progress toward a target.")],
  gauge: [siteText("仪表", "Gauge"),siteText("查看延迟或资源利用率。", "Pair a measurement with its range or limit.")],
  funnel: [siteText("漏斗", "Funnel"),siteText("查看每个阶段的转化和流失。", "Compare conversion across consecutive steps.")],
  scatter: [siteText("散点图", "Scatter plot"),siteText("在两个数值维度上对照样本。", "Explore the relationship between two numeric metrics.")],
  calendar: [siteText("日历", "Calendar"),siteText("选择数据周期或打开日程。", "Open a date picker or a schedule.")],
  compare: [siteText("对比", "Compare"),siteText("比较当前周期和上一周期。", "Inspect differences between alternatives.")],
  receipt: [siteText("账单", "Receipt"),siteText("打开订单明细和对账记录。", "Open a transaction or billing record.")],
  picture: [siteText("插画库", "Image"), siteText("用在插画入口或图片附件旁。打开本地文件选择器时，按钮可标为“添加图片”。", "Open a gallery or insert an image.")],
  shapes: [siteText("图标库", "Icon library"), siteText("三角形、方形和圆形组成一组图形，适合用作图标库或形状选择器的入口。", "Browse reusable symbols.")],
  chat: [siteText("对话", "Chat"), siteText("在侧栏标识会话入口。用它开始一次新会话时，写明“新建对话”。", "Return to a conversation or open a message thread.")],
  motion: [siteText("动效", "Motion"), siteText("用在缓动曲线或动效设置入口。两个节点表示路径的起点和终点。", "Preview timing and easing options.")],
  search: [siteText("搜索", "Search"), siteText("放在搜索框左侧时由输入框提供名称。作为独立按钮时，标明搜索范围，如“搜索组件”。", "Focus the search field and show matching results.")],
  grid: [siteText("网格视图", "Grid view"), siteText("和列表视图并排使用。切换为卡片网格后，按钮的 aria-pressed 设为 true。", "Browse cards. Mark the active view as selected.")],
  list: [siteText("列表视图", "List view"), siteText("用于逐行浏览组件或文件。与网格按钮互斥，选中时加深图标颜色。", "Browse items in rows. Pair with a grid toggle.")],
  layers: [siteText("组合模块", "Layers"), siteText("用在组合模块入口，表示多个组件构成的工作区。图层面板也可用这个符号。", "Explore grouped content and composite blocks.")],
  book: [siteText("接入指南", "Documentation"), siteText("用在安装步骤、使用手册等阅读入口，旁边标明要打开的文档。", "Open the guide for the current task.")],
  palette: [siteText("设计规范", "Palette"), siteText("用在色板或设计规范入口。切换深浅主题时选用太阳或月亮。", "Open theme and color settings.")],
  down: [siteText("展开选项", "Expand"), siteText("放在选择器右端，菜单打开后旋转 180°。在触发按钮上同步 aria-expanded。", "Rotate when expanded and set aria-expanded on the trigger.")],
  arrow: [siteText("前往目标", "Continue"), siteText("放在“查看示例”等链接末尾，整行链接共用一个点击区域。", "Move to the next step or open a related page.")],
  right: [siteText("进入下一级", "Next level"), siteText("放在有子级的列表行末尾。作为面包屑分隔符时隐藏图标的读屏语义。", "Enter a subpage. Hide decorative breadcrumb separators from screen readers.")],
  reset: [siteText("重置示例", "Reset"), siteText("恢复当前示例的初始值。写清重置范围，避免用户误解为刷新整个页面。", "Restore the default value and state what will change.")],
  moon: [siteText("切换至深色", "Dark theme"), siteText("浅色主题下显示月亮。按钮名称说明点击后的主题，切换后换成太阳。", "Switch to dark mode and update the accessible label.")],
  sun: [siteText("切换至浅色", "Light theme"), siteText("深色主题下显示太阳。按钮名称说明点击后的主题，切换后换成月亮。", "Switch to light mode and update the accessible label.")],
  download: [siteText("下载文件", "Download"), siteText("放在下载入口前。按钮名称带上文件类型，例如“下载组件包”。", "Name the file or format in the action label.")],
  code: [siteText("查看代码", "Code"), siteText("用于从组件预览切换至源码。与预览页签共用一组选中状态。", "Switch from a preview to its source.")],
  copy: [siteText("复制内容", "Copy"), siteText("放在代码块或消息旁。写入剪贴板成功后，原位换成对勾并显示“已复制”。", "Confirm success or provide a manual copy fallback.")],
  check: [siteText("已确认", "Done"), siteText("在已选菜单项右侧预留固定位置。配合选项的 aria-selected 传达选中状态。", "Confirm selection or a completed action.")],
  close: [siteText("关闭面板", "Close"), siteText("用于弹窗或抽屉的关闭按钮。移除附件时，在按钮名称中写明文件名。", "Dismiss a panel and restore focus to its trigger.")],
  note: [siteText("建议便签", "Note"), siteText("折角表示一条待处理的建议或灵感。采纳后改用对勾，撤销时恢复便签。", "Create a note or edit the current draft.")],
  bot: [siteText("智能助手", "Assistant"), siteText("用于助手列表和消息头像。面屏与双眼沿用 LimiUI 悬浮助手的造型。", "Identify an automated reply or assistant profile.")],
  send: [siteText("发送消息", "Send"), siteText("置于输入框右端，发送前检查草稿和附件。生成开始后可原位换为停止按钮。", "Submit a message. Ignore empty drafts.")],
  mic: [siteText("语音输入", "Microphone"), siteText("点击开始录音前说明麦克风用途。录音中提供停止入口与时长。", "Start voice input after explicit user interaction.")],
  voice: [siteText("语音波形", "Voice"), siteText("用于语音消息与朗读入口。波形伸缩只响应交互，录音进度另用计时显示。", "Represent a recording or voice conversation.")],
  attach: [siteText("添加附件", "Attach"), siteText("放在消息框的工具区，打开文件选择器前可提示文件类型和大小限制。", "Choose files. State any size and format limits.")],
  stop: [siteText("停止生成", "Stop"), siteText("只在任务运行时显示。中断后保留已经生成的正文。", "Stop generation and keep the received content.")],
  retry: [siteText("重新生成", "Retry"), siteText("用于再次生成回答，或单独重试一个失败步骤。用按钮名称区分操作对象。", "Retry a failed operation without losing the draft.")],
  branch: [siteText("对话分支", "Branch"), siteText("从指定消息继续另一条对话。在选项中保留原对话的返回入口。", "Start a new version while keeping earlier replies.")],
  quote: [siteText("引用消息", "Quote"), siteText("截取一段回答作为下次提问的上下文，让用户能看到并移除引用。", "Reference a passage and link back to it.")],
  like: [siteText("有帮助", "Helpful"), siteText("和负面评价并排展示，投票后同步 aria-pressed，并允许撤回。", "Record positive feedback and expose the pressed state.")],
  dislike: [siteText("没有帮助", "Not helpful"), siteText("用于收集回答反馈。可选填原因，提交前让用户检查反馈内容。", "Collect feedback and offer an optional explanation.")],
  globe: [siteText("联网搜索", "Web"), siteText("在消息框中切换网络检索。用选中态表示下次提问是否允许联网。", "Toggle online search or open a public source.")],
  model: [siteText("选择模型", "Model"), siteText("标识模型选择入口，图标后显示当前模型名称，展开后保留选中标记。", "Open the model picker and show the current choice.")],
  upload: [siteText("上传文件", "Upload"), siteText("用于从设备添加资料，上传后显示文件名、进度和取消操作。", "Choose a local file and show progress during transfer.")],
  file: [siteText("文档", "File"), siteText("在附件行标识文本或通用文件。文件名较长时保留扩展名。", "Open a file and show its name alongside the icon.")],
  folder: [siteText("文件夹", "Folder"), siteText("用于进入同一项目下的资料目录。打开后在路径中显示当前层级。", "Select a project or browse a directory.")],
  link: [siteText("插入链接", "Link"), siteText("用于添加网址或复制分享链接。复制地址前让用户了解访问范围。", "Insert a URL or copy a shareable link.")],
  table: [siteText("表格", "Table"), siteText("用在数据表预览或切换至表格视图的入口，保持行列方向清晰。", "Show data in rows and columns.")],
  video: [siteText("视频", "Video"), siteText("标识视频附件、视频生成或通话入口。按钮文案说明具体用途。", "Open a video or a call.")],
  play: [siteText("播放", "Play"), siteText("开始或继续当前音视频，播放期间在原位置显示暂停。", "Resume playback or an animation.")],
  pause: [siteText("暂停", "Pause"), siteText("暂时中断播放并保留进度，允许从当前位置继续。", "Pause playback without resetting its position.")],
  camera: [siteText("拍照", "Camera"), siteText("打开相机或拍摄附件。触发设备授权前说明拍摄用途。", "Start a capture after permission is granted.")],
  volume: [siteText("音量", "Volume"), siteText("打开音量调节或切换静音。读屏名称需同步当前可执行的动作。", "Adjust playback volume or mute audio.")],
  archive: [siteText("归档", "Archive"), siteText("将不再活跃的会话移出最近列表，并保留在归档目录里。", "Move an item out of the active list while retaining it.")],
  plus: [siteText("新建", "Add"), siteText("放在会话列表或项目标题旁，使用“新建对话”等具体名称。", "Create an item. Name it in the accessible label.")],
  edit: [siteText("编辑", "Edit"), siteText("用在可改写的消息或标题旁。进入编辑后提供保存与取消操作。", "Edit the current item and focus the first field.")],
  trash: [siteText("删除", "Delete"), siteText("用于移除内容。删除不可恢复时先说明影响，并提供明确的确认操作。", "Identify the target and confirm irreversible deletion.")],
  share: [siteText("分享", "Share"), siteText("在回答或文件旁打开分享选项，分享前确认接收范围。", "Choose recipients and access rights before sharing.")],
  pin: [siteText("置顶", "Pin"), siteText("把常用会话固定在列表前部。已置顶时将按钮名称更新为“取消置顶”。", "Keep a conversation at the top of a list.")],
  star: [siteText("收藏", "Favorite"), siteText("用于收藏模型或模板，选中时同步 aria-pressed，允许再次点击取消。", "Add or remove a favorite. Expose the pressed state.")],
  bookmark: [siteText("保存书签", "Bookmark"), siteText("标记长文档中的阅读位置，再次打开时可直接定位到该段落。", "Save a reading position and return to it later.")],
  filter: [siteText("筛选", "Filter"), siteText("放在结果列表上方。应用条件后显示已选数量和清除入口。", "Show the number of active filters and a way to clear them.")],
  sliders: [siteText("参数设置", "Settings"), siteText("打开温度、生成长度等参数面板。数值旁展示当前单位和默认值。", "Adjust parameters and display units and defaults.")],
  eye: [siteText("预览", "Preview"), siteText("用于查看文件或切换可见性。若显示敏感字段，同时提供再次隐藏的入口。", "Reveal or hide content. Allow sensitive fields to be hidden again.")],
  lock: [siteText("锁定", "Locked"), siteText("表示只读或受限内容。无法编辑时，通过文字说明如何申请权限。", "Explain why access is restricted and how to request it.")],
  more: [siteText("更多操作", "More actions"), siteText("收纳低频操作。展开菜单时将 aria-expanded 设为 true。", "Group less frequent actions. Use aria-expanded on the menu trigger.")],
  home: [siteText("首页", "Home"), siteText("作为侧栏或面包屑的起点，点击后回到工作台首页。", "Return to the main workspace.")],
  clock: [siteText("历史记录", "History"), siteText("打开最近会话或版本记录。使用时间戳帮助区分同名内容。", "Use timestamps to distinguish similar conversations or versions.")],
  bell: [siteText("通知", "Notifications"), siteText("用于任务完成和系统通知的入口，有未读消息时同步未读数量。", "Show updates and the unread count.")],
};

export function findIcons(query: string, group: Group): readonly IconName[] {
  const term = query.trim().toLowerCase();
  if (!term) return iconGroups[group][1];
  const file = getFileIconName('sample.' + term.replace(/^\./, ''));
  return iconNames.filter(name => (name + ' ' + usage[name][0]).toLowerCase().includes(term) ||
    (file !== 'file-other' && name === file));
}

export function iconSource(markup: string, color?: (token: string) => string) {
  // 复制和批量导出都将纸张色写入 SVG，离开 LimiUI 样式表也能显示。
  if (color) markup = markup.replace(/var\((--limi-file-[a-z]+),\s*(#[\da-f]+)\)/gi,
    (_, token, fallback) => color(token)?.trim() || fallback);
  if (!markup.includes(' data-limi-icon=')) return markup;
  // 内联 SVG 的 style 会影响整份文档，导出时与组件的主题变量隔离。
  return markup.replace('</svg>', '<style>' + UI_ICON_CSS + '</style></svg>')
    .replaceAll('data-limi-icon', 'data-limi-export');
}

function IconPreview({ name, size, animated }: { name: IconName; size: number; animated: boolean }) {
  const preview = useRef<HTMLSpanElement>(null);
  const [result, setResult] = useState('');
  useLayoutEffect(() => setResult(''), [name, size, animated]);
  useEffect(() => {
    if (result !== siteText("已复制", "Copied")) return;
    const timer = setTimeout(() => setResult(''), 1800);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    const svg = preview.current?.querySelector('svg');
    if (!svg) return;
    const source = iconSource(new XMLSerializer().serializeToString(svg), token => getComputedStyle(svg).getPropertyValue(token));
    try {
      await navigator.clipboard.writeText(source);
      if (preview.current?.contains(svg)) setResult(siteText("已复制", "Copied"));
    } catch {
      if (preview.current?.contains(svg)) setResult(source);
    }
  }
  return <>
    <div className="icon-preview">
      <span ref={preview} className="icon-proof squircle"><Icon key={name + size + animated} name={name} size={size} animated={animated} /></span>
      <div aria-live="polite"><strong>{usage[name][0]}</strong><code>{size} × {size} px</code></div>
      <Button size="sm" variant="secondary" onClick={copy}>
        <Icon name={result === siteText("已复制", "Copied") ? 'check' : 'copy'} size={15} animated={animated} />
        <span aria-live="polite">{result === siteText("已复制", "Copied") ? result : siteText("复制 SVG", "Copy SVG")}</span>
      </Button>
    </div>
    <p>{usage[name][1]}</p>
    {result && result !== siteText("已复制", "Copied") && <>
      <p role="status">{siteText("浏览器限制了剪贴板写入，请手动复制下方 SVG。", "Clipboard access is unavailable. Copy the SVG below manually.")}</p>
      <Code language="SVG" text={result} />
    </>}
  </>;
}

export function IconGuide() {
  const [group, setGroup] = useState<Group>('chat');
  const [query, setQuery] = useState('');
  const [selected, select] = useState<IconName>('bot');
  const [size, resize] = useState('18');
  const [animated, setAnimated] = useState(true);
  const [playing, setPlaying] = useState<IconName>();
  const search = useRef<HTMLInputElement>(null);
  const samples = useSlidingIndicator();
  const visible = findIcons(query, group);
  const name = visible.includes(selected) ? selected : visible[0];
  const searching = Boolean(query.trim());

  useEffect(() => {
    if (!playing) return;
    const duration = getComputedStyle(document.documentElement).getPropertyValue('--limi-time-move');
    const timer = setTimeout(() => setPlaying(undefined), durationMs(duration));
    return () => clearTimeout(timer);
  }, [playing]);

  return <div className="icon-guide">
    <div className="icon-filters">
      {searching ? <div className="icon-matches">
        <span role="status">{siteText(`找到 ${visible.length} 个图标`, `${visible.length} ${visible.length === 1 ? 'icon' : 'icons'} found`)}</span>
        <Button size="sm" variant="ghost" onClick={() => { setQuery(''); search.current?.focus(); }}>{siteText("清空搜索", "Clear search")}</Button>
      </div> : <SegmentedControl label={siteText("图标分类", "Icon categories")} value={group} options={options} onChange={setGroup} />}
      <SearchField ref={search} placeholder={siteText("搜索全部图标", "Search all icons")} aria-label={siteText("搜索全部图标", "Search all icons")} value={query}
        onChange={e => setQuery(e.target.value)} onKeyDown={e => {
          if (e.key === 'Escape' && !e.nativeEvent.isComposing) setQuery('');
        }} />
    </div>
    {name ? <>
      <div className="icon-workbench">
        <div ref={samples} className="icon-samples limi-nav-track" role="group" aria-label={siteText("选择图标", "Select an icon")}>
          {visible.map(key => <button key={key} type="button" className="squircle"
            aria-label={usage[key][0] + ' ' + key} title={usage[key][0]} aria-pressed={key === name}
            data-limi-play={playing === key || undefined}
            onClick={() => {
              select(key);
              if (animated && !matchMedia('(hover: hover) and (pointer: fine)').matches) setPlaying(key);
            }}>
            <Icon name={key} size={24} animated={animated} className={key.startsWith('file-') ? undefined : 'icon-line'} />
            <code>{key.startsWith('file-') ? key.slice(5).toUpperCase() : key}</code>
          </button>)}
        </div>
        <div className="icon-inspector squircle">
          <IconPreview name={name} size={Number(size)} animated={animated} />
          <SegmentedControl label={siteText("图标尺寸", "Icon size")} value={size} onChange={resize}
            options={['16','18','20','24'].map(value => ({ value, label: value }))} />
          <div className="icon-setting">
            <Switch label={siteText("悬停动效", "Hover motion")} checked={animated} onChange={e => setAnimated(e.target.checked)} />
            <span>{animated ? siteText("动效 SVG", "Animated SVG") : siteText("静态 SVG", "Static SVG")}</span>
          </div>
        </div>
      </div>
      <details className="spec-notes icon-usage">
        <summary>{siteText(`在 React 中使用 ${name}`, `Use ${name} in React`)}</summary>
        <Code key={name + size + animated} text={`import 'limiui/styles.css';
import { Icon } from 'limiui/icons';

export function Example() {
  return (
    <button type="button" aria-label="${usage[name][0]}">
      <Icon name="${name}" size={${size}}${animated ? ' animated' : ''} />
    </button>
  );
}`} />
      </details>
    </> : <div className="icon-empty squircle">{siteText("未找到图标。试试中文“下载”或英文“download”。", "No icons found. Try “download” or “pdf”.")}</div>}
    {name?.startsWith('file-') && <details className="spec-notes icon-usage">
      <summary>{siteText("根据文件名自动匹配图标", "Match icons by filename")}</summary>
      <p>{siteText("优先匹配扩展名，缺失或无法识别时再按 MIME 类型匹配。附件列表和文件卡片已内置这条规则。", "File extensions take priority over MIME types. Attachments and FileCard use this matching logic.")}</p>
      <Code text={`import 'limiui/styles.css';
import { FileIcon } from 'limiui/icons';

export function Attachment({ file }: { file: File }) {
  return <span><FileIcon fileName={file.name} mimeType={file.type} /> {file.name}</span>;
}`} />
    </details>}
    <p>{siteText("图标使用 24 × 24 网格。线性图标跟随文字颜色，文档图标按格式配色。按钮内搭配 16px，附件列表用 22px，文件卡片用 24px。纯图标按钮需提供", "Icons use a 24 × 24 grid. Lines inherit text color and file formats have distinct colors. Use 16px for buttons, 22px for attachments and 24px for file cards. Label icon-only buttons with")} <code>aria-label</code>{siteText('。', '.')}</p>
    <a className="motion-link" href="#illustrations">{siteText("查看场景插画与微动效 →", "Explore illustrations and motion →")}</a>
  </div>;
}
