import { siteText } from './language';
import { useState } from 'react';
import {
  Attachments, Button, DatePicker, InputGroup, Select, Sender, SegmentedControl, ToolApproval, type ControlSize, type ButtonStyle,
} from '@/components/ui';
import { Code, Icon } from './shared';
import { version } from './package.json';

const labs = {
  button: { label: siteText("按钮外观", "Button style"), modes: [siteText("创建项目", "Create project"), siteText("取消", "Cancel"), siteText("文字操作", "Text action"), siteText("柔和", "Soft"), siteText("危险操作", "Destructive")], links: ['toolbar','dialog'],
    keyboard: siteText("Tab 定位，空格或回车执行。加载时阻止重复提交，保留动作名称。", "Tab to focus. Press Space or Enter to activate. Loading prevents duplicate submission and keeps the label visible."),
    advice: siteText("一个操作区只保留一个主要按钮。不可逆操作写明对象，删除前再确认。", "Use one primary action per group. Name the target of destructive actions and confirm deletion.") },
  input: { label: siteText("输入状态", "Input state"), modes: [siteText("编辑", "Editing"), siteText("重名", "Duplicate"), siteText("锁定", "Locked")], links: ['input-group','search-field'],
    keyboard: siteText("Tab 进入后只改变单条描边。错误信息用 aria-describedby 关联，修改后重新校验。", "Tab to focus. Connect errors with aria-describedby and revalidate after edits."),
    advice: siteText("标签始终保留。示例中「设计系统」是已用名称，修改即可清除错误。", "Keep labels visible. “Design system” is taken in this example. Edit it to clear the error.") },
  select: { label: siteText("选择状态", "Select state"), modes: [siteText("默认", "Default"),siteText("选项禁用", "Disabled option"),siteText("只读", "Read only")], links: ['model-picker','radio-group'],
    keyboard: siteText("用方向键移动，回车确认，Esc 关闭并返回触发器。输入文字可以定位选项。", "Use arrows to move, Enter to select or Escape to close. Type to jump to an option."),
    advice: siteText("简短互斥选项使用单选组。选项较多时显示当前值和勾选标记。", "Use radios for short lists. Mark the current value with a check in longer lists.") },
  'date-picker': { label: siteText("日期状态", "Date state"), modes: [siteText("已选日期", "Selected"), siteText("限制范围", "Limited range"), siteText("禁用", "Disabled")], links: ['select', 'input-group'],
    keyboard: siteText("方向键移动，Home / End 跳至行首或行尾。Page Up / Down 翻月，配合 Shift 翻年。回车确认，Esc 取消。", "Use arrows to move and Home or End for row boundaries. Page Up or Down changes the month. Hold Shift to change the year. Enter confirms and Escape cancels."),
    advice: siteText("选中日期以实色标记，今天下方有小圆点。切到「限制范围」可试选 2028 年 2 月 25 日至 3 月 5 日之间的日期。", "The selected date has a solid fill. A dot marks today. Try the range from February 25 to March 5, 2028.") },
  sender: { label: siteText("消息状态", "Message state"), modes: [siteText("编辑", "Editing"), siteText("生成中", "Generating"), siteText("禁用", "Disabled")], links: ['composer-workspace','model-picker','composer-attachments','attachments'],
    keyboard: siteText("Enter 发送，Shift + Enter 换行。中文输入法选词期间不会误发。", "Enter sends a message. Shift + Enter adds a line. Selecting an IME candidate does not send."),
    advice: siteText("生成中可准备下一条消息。停止操作交给业务层，同时取消请求并忽略过期片段。", "Users can draft their next message during generation. On stop, cancel the request and ignore late chunks.") },
  attachments: { label: siteText("附件状态", "Attachment state"), modes: [siteText("单个文件", "One file"),siteText("多个文件", "Multiple files"),siteText("锁定", "Locked")], links: ['file-card','composer-attachments','sender'],
    keyboard: siteText("Tab 切换添加与移除。移除后要让相邻操作仍可通过键盘找到。", "Use Tab to reach add and remove actions. Keep adjacent actions reachable after removal."),
    advice: siteText("图标根据文件名和 MIME 类型匹配，无需读取文件内容。上传状态、逐项重试和移除见文件队列模块。", "Icons use file extensions and MIME types. Use FileCard for progress and retries.") },
  'tool-approval': { label: siteText("授权状态", "Approval state"), modes: [siteText("待确认", "Pending"),siteText("已允许", "Allowed"),siteText("已拒绝", "Denied")], links: ['tool-call','thought-chain'],
    keyboard: siteText("Tab 选择拒绝或允许一次。状态改变后向辅助技术播报结果。", "Tab to Deny or Allow once. Announce the resulting state to assistive technology."),
    advice: siteText("明确资料范围、用途和有效期。由服务端验证操作权限，拒绝后不执行工具。", "Explain scope, purpose and duration. Verify access on the server. Do not run the tool after denial.") },
};

type Kind = keyof typeof labs;
const variants: NonNullable<ButtonStyle['variant']>[] = ['primary','secondary','ghost','soft','danger'];
const sizes = ['sm','md','lg','hero'] as const;

function example(kind: Kind, i: number, size: ControlSize, state: number) {
  let code = '';
  if (kind === 'button') {
    code = '<Button size="' + size + '" variant="' + variants[i] + '"' + ['', ' loading', ' disabled'][state] + '>' +
      [siteText("创建项目", "Create project"),siteText("取消", "Cancel"),siteText("查看详情", "View details"),siteText("稍后提醒", "Remind me later"),siteText("删除项目", "Delete project")][i] + '</Button>';
  } else if (kind === 'input') {
    code = siteText("<InputGroup label=\"项目名称\" defaultValue=\"", "<InputGroup label=\"Project name\" defaultValue=\"") + (i === 1 ? siteText("设计系统", "Design system") : siteText("工作台", "Workspace")) + '"' +
      ['', siteText(" error=\"项目名称已存在\"", " error=\"Project name is taken\""), ' disabled'][i] + ' />';
  } else if (kind === 'select') {
    code = siteText('<Select aria-label="选择类型"', '<Select aria-label="Choose type"') + (i === 2 ? ' disabled' : '') + siteText(">\n    <option>文本模型</option>\n    <option", ">\n    <option>Text model</option>\n    <option") +
      (i === 1 ? ' disabled' : '') + siteText(">图像模型</option>\n  </Select>", ">Image model</option>\n  </Select>");
  } else if (kind === 'date-picker') {
    code = siteText("<DatePicker aria-label=\"交付日期\" defaultValue=\"2028-02-29\"", "<DatePicker aria-label=\"Delivery date\" defaultValue=\"2028-02-29\"") +
      ['', ' min="2028-02-25" max="2028-03-05"', ' disabled'][i] + ' />';
  } else if (kind === 'sender') {
    code = '<Sender onSubmit={text => console.log(text)}' + ['', siteText(" loading onCancel={() => console.log(\"停止请求\")}", " loading onCancel={() => console.log(\"Stop request\")}"), ' disabled'][i] + ' />';
  } else if (kind === 'attachments') {
    code = '<Attachments items={[' + (i === 1 ? siteText("{name: \"摘要.txt\", size: 1536}, ", "{name: \"Summary.txt\", size: 1536}, ") : '') +
      siteText("{name: \"访谈.md\", size: 2048}]}", "{name: \"Interview.md\", size: 2048}]}") + (i === 2 ? ' disabled' : '') + ' />';
  } else {
    code = siteText("<ToolApproval title=\"允许读取 8 份访谈吗？\"\n    description=\"仅限本次检索。\"", "<ToolApproval title=\"Allow access to 8 interviews?\"\n    description=\"For this search only.\"") +
      ['', ' status="approved"', ' status="rejected"'][i] + siteText("\n    onApprove={() => console.log(\"允许\")} onReject={() => console.log(\"拒绝\")} />", "\n    onApprove={() => console.log(\"Allow\")} onReject={() => console.log(\"Deny\")} />");
  }
  const name = code.slice(1, code.indexOf(' '));
  return "'use client';\nimport 'limiui/styles.css';\nimport { " + name + " } from 'limiui';\n\nexport default function Demo() {\n  return " + code + ";\n}";
}

function sampleFiles(mode: number): Pick<File, 'size' | 'name'>[] {
  return [...(mode === 1 ? [{ name: siteText("摘要.txt", "Summary.txt"), size: 1536 }] : []), { name: siteText("访谈.md", "Interview.md"), size: 2048 }];
}

export function Lab({ id }: { id: string }) {
  const [i, choose] = useState(0);
  const [size, change] = useState<ControlSize>('md');
  const [state, select] = useState(0);
  const [value, update] = useState(siteText("工作台", "Workspace"));
  const [model, setModel] = useState(siteText("文本模型", "Text model"));
  const [date, setDate] = useState('2028-02-29');
  const [files, setFiles] = useState(() => sampleFiles(0));
  const [status, setStatus] = useState('');
  if (!Object.hasOwn(labs, id)) return null;
  const kind = id as Kind;
  const record = labs[kind];

  // 同一控件保留 DOM 和焦点，只重置示例数据。组件上的操作也同步到上方选择器。
  function setMode(mode: number, message = '') {
    choose(mode);
    setStatus(message);
    if (kind === 'input') update(mode === 1 ? siteText("设计系统", "Design system") : siteText("工作台", "Workspace"));
    if (kind === 'select') setModel(siteText("文本模型", "Text model"));
    if (kind === 'date-picker') setDate('2028-02-29');
    if (kind === 'attachments') setFiles(sampleFiles(mode));
  }
  const preview = <div className="lab-result">
    {kind === 'button' && <Button size={size} variant={variants[i]} loading={state === 1} disabled={state === 2}
      onClick={() => setStatus(siteText("已触发示例操作，未更改数据。", "Demo action triggered. Data is unchanged."))}>{[siteText("创建项目", "Create project"),siteText("取消", "Cancel"),siteText("查看详情", "View details"),siteText("稍后提醒", "Remind me later"),siteText("删除项目", "Delete project")][i]}</Button>}
    {kind === 'input' && <InputGroup label={siteText("项目名称", "Project name")} value={value} disabled={i === 2} onChange={e => update(e.target.value)}
      error={value === siteText("设计系统", "Design system") ? siteText("项目名称已存在", "Project name is taken") : !value.trim() ? siteText("请输入项目名称", "Enter a project name") : undefined} />}
    {kind === 'select' && <Select aria-label={siteText("选择类型", "Choose type")} disabled={i === 2} value={model} onChange={e => setModel(e.target.value)}>
      <option>{siteText("文本模型", "Text model")}</option><option disabled={i === 1}>{siteText("图像模型", "Image model")}</option>
    </Select>}
    {kind === 'date-picker' && <DatePicker aria-label={siteText("交付日期", "Delivery date")} value={date} onChange={setDate} disabled={i === 2}
      min={i === 1 ? '2028-02-25' : undefined} max={i === 1 ? '2028-03-05' : undefined} />}
    {kind === 'sender' && <Sender loading={i === 1} disabled={i === 2} onCancel={() => setMode(0, siteText("已停止", "Stopped"))}
      onSubmit={text => setMode(1, siteText("已发送示例消息 · ", "Sample sent · ") + text)} />}
    {kind === 'attachments' && <Attachments items={files} disabled={i === 2}
      onAdd={more => setFiles([...files, ...more])} onRemove={index => setFiles(files.filter((_,j) => index !== j))} />}
    {kind === 'tool-approval' && <ToolApproval title={siteText("允许读取 8 份访谈吗？", "Allow access to 8 interviews?")} description={siteText("仅限本次检索。", "For this search only.")}
      status={i === 0 ? 'pending' : i === 1 ? 'approved' : 'rejected'}
      onApprove={() => setMode(1, siteText("已收到一次授权。", "One-time access granted."))} onReject={() => setMode(2, siteText("未读取资料。", "No files were read."))} />}
    {['sender', 'button', 'tool-approval'].includes(kind) && <small role="status">
      {status && <span key={status}>{status}</span>}
    </small>}
  </div>;
  return <>
    <h2>{siteText("状态与用法", "States and usage")}</h2>
    <div className="lab squircle">
      <div className="lab-controls">
        <label>{record.label}<Select value={i} onChange={e => setMode(Number(e.target.value))}>
          {record.modes.map((value, n) => <option key={n} value={n}>{value}</option>)}</Select></label>
        {kind === 'button' && <>
          <label>{siteText("尺寸", "Size")}<Select value={size} onChange={e => { change(e.target.value as ControlSize); setStatus(''); }}>
            {sizes.map((value,n) => <option key={value} value={value}>{[32,36,40,48][n]} px</option>)}</Select></label>
          <SegmentedControl label={siteText("按钮状态", "Button state")} value={String(state)} onChange={v => { select(Number(v)); setStatus(''); }}
            options={[siteText("常态", "Default"),siteText("加载", "Loading"),siteText("禁用", "Disabled")].map((label, n) => ({ label, value: String(n) }))} />
        </>}
      </div>
      <div className="preview-canvas squircle">{preview}</div>
      <Code text={example(kind,i,size,state)} />
    </div>
    <div className="lab-notes"><p><b>{siteText("设计建议", "Design advice")}</b>{record.advice}</p><p><b>{siteText("键盘与焦点", "Keyboard and focus")}</b>{record.keyboard}</p></div>
    <div className="related">{record.links.map(link => <a className="market-text" key={link} href={'#'+link}>{link}<Icon name="arrow" size={14} /></a>)}</div>
  </>;
}

export function Changes() {
  return <div className="stack">
    <article className="document lab squircle"><h2>v{version}　{siteText("首个正式版", "First stable version")}</h2>
      <p>{siteText("从首页直接进入应用模板库，预览工作台、数据看板和产品主页。从 0.21 升级时，组件导入路径和默认语言保持不变。", "Open the template gallery from the homepage to preview workspaces, dashboards and product sites. Imports and the default language are unchanged from 0.21.")}</p>
      <a className="market-text" href="#templates">{siteText("探索应用模板", "Explore templates")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>v0.21.0　{siteText("开发指南与示例工程", "Developer guides and sample apps")}</h2>
      <p>{siteText("从 Vite 或 Next.js 示例开始，试用中英文切换、深色模式和本地预览。接入指南补充了组件选型、模型服务与升级说明。", "Try language switching, dark mode and a local preview in the Vite and Next.js examples. The guides cover component choices, model integration and upgrades.")}</p>
      <a className="market-text" href="#guide">{siteText("查看接入步骤", "Start building")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>v0.20.0　{siteText("按需加载与键盘操作", "On-demand loading and keyboard controls")}</h2>
      <p>{siteText("官网在打开代码时加载示例，离线版保留全部源码。选择框与日历支持用 Esc 退出，焦点回到触发按钮。", "The site loads examples when you open Code. Offline previews include all sources. Press Escape to close a picker and return focus to its trigger.")}</p>
      <a className="market-text" href="#date-picker">{siteText("试用日期选择器", "Try the date picker")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>v0.19.0　{siteText("LimiUI 中英文支持", "LimiUI localization")}</h2>
      <p>{siteText("使用 LimiProvider 设置组件语言和默认文案。文档站顶部可以切换中英文。", "Set built-in labels and date formats with LimiProvider. Switch the documentation language from the top bar.")}</p>
      <a className="market-text" href="#guide">{siteText("快速接入", "Quick start")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.17.3　组合模块目录", "v0.17.3 · Block catalog")}</h2>
      <p>{siteText("对话助手、筛选表格、表单校验和偏好设置已并入组合模块。原有链接仍可打开对应的预览和源码。", "Chat, filters, validation and preferences moved to Blocks. Existing links still open the preview and code.")}</p>
      <a className="market-text" href="#blocks">{siteText("查看组合模块", "Browse blocks")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.17.2　推理强度粒子动效", "v0.17.2 · Reasoning particles")}</h2>
      <p>{siteText("拖动滑块，已选轨道与粒子从青绿逐渐转为紫罗兰、琥珀橙。强度越高，粒子越密。开启减少动态效果后保留各档颜色和静态粒子。", "Drag the slider to change color and particle density. Reduced motion preserves each level’s color and static particles.")}</p>
      <a className="market-text" href="#reasoning-picker">{siteText("试用推理强度", "Try reasoning effort")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.17.0　工作区栏", "v0.17.0 · Workspace bar")}</h2>
      <p>{siteText("ComposerWorkspace 将设备、项目目录和上下文用量放到输入框上方。AIComposer 可通过 workspace 开启这一布局，切换位置时保留草稿和附件。", "ComposerWorkspace moves the device, project and context above the input. Changing workspaces in AIComposer keeps the draft and attachments.")}</p>
      <a className="market-text" href="#blocks/composer">{siteText("试用智能输入面板", "Try AIComposer")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.16.1　推理强度滑块", "v0.16.1 · Reasoning slider")}</h2>
      <p>{siteText("点击闪电按钮调节推理强度。滑块按模型可用档位吸附，支持键盘逐档调整和一键重置。", "The lightning button opens a slider with keyboard support and stops for the available levels.")}</p>
      <a className="market-text" href="#reasoning-picker">{siteText("试用推理滑块", "Try the slider")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.16.0　智能输入栏", "v0.16.0 · Composer controls")}</h2>
      <p>{siteText("新增会话权限、推理强度选择器和图标式录音按钮。智能输入面板支持按模型切换推理档位，语音校对后可追加到草稿。", "New controls for permissions, reasoning effort and recording in the AI composer.")}</p>
      <a className="market-text" href="#blocks/composer">{siteText("试用智能输入面板", "Try AIComposer")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.15.0　输入框附件", "v0.15.0 · Composer attachments")}</h2>
      <p>{siteText("新增 ComposerAttachments 和 Sender 内嵌附件条。AIComposer 默认展示图片和文件图块，使用", "ComposerAttachments and Sender support inline file previews. Use ")} <code>{'attachmentLayout="list"'}</code> {siteText("可恢复原来的文件列表。", " to restore the file list.")}</p>
      <a className="market-text" href="#composer-attachments">{siteText("试用输入框附件", "Try attachments")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.14.0　产品主页与着陆页", "v0.14.0 · Product sites and landing pages")}</h2>
      <p>{siteText("新增 AI 网关、会议纪要两套产品主页，以及企业私有部署、开发者日两套着陆页。可整页预览并下载独立 React 工程。", "Added the gateway, meeting notes, private AI and developer event templates.")}</p>
      <a className="market-text" href="#templates">{siteText("浏览模板", "Browse templates")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.13.2　组件分类顺序", "v0.13.2 · Category order")}</h2>
      <p>{siteText("数据可视化和科技动效移至 AI 对话之后，组件总览、侧栏和移动端分类保持同一顺序。", "Charts and visual effects follow AI chat in the gallery and sidebar.")}</p>
      <a className="market-text" href="#components">{siteText("查看组件总览", "View components")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.13.1　组件页插画", "v0.13.1 · Gallery artwork")}</h2>
      <p>{siteText("组件总览与分类页的层叠插画改用黑白灰。深色主题下翻转顶层和标志的明暗，保留银灰夹层和柔和投影。", "Layered artwork now uses a monochrome palette with dark theme support.")}</p>
      <a className="market-text" href="#components">{siteText("查看组件总览", "View components")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.13.0　科技动效", "v0.13.0 · Visual effects")}</h2>
      <p>{siteText("新增点阵地球、粒子波浪、轨道核心和数据汇流。支持指针跟随、调速与暂停，系统或容器开启减少动态效果时保留静态画面。", "Added dot globe, particle wave, orbit core and data streams with interactive controls.")}</p>
      <a className="market-text" href="#components/scenes">{siteText("体验四款动效", "Try all four effects")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.12.0　文档图标", "v0.12.0 · File icons")}</h2>
      <p>{siteText("新增 15 枚折角文档图标。附件列表、文件卡片和上传队列自动识别常用格式。可在图标库中搜索扩展名并复制 SVG。", "Added 15 folded document icons for attachments, file cards and upload queues.")}</p>
      <a className="market-text" href="#attachments">{siteText("查看附件列表", "View attachments")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.13　推荐标签", "v0.11.13 · Featured badge")}</h2>
      <p>{siteText("推荐标签在深浅主题下都使用白字，保留原有橙色背景。模型选择器同步更新。", "Featured badges use white text on orange in both themes.")}</p>
      <a className="market-text" href="#badge">{siteText("查看状态标签", "View badges")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.12　加载指示", "v0.11.12 · Spinner")}</h2>
      <p>{siteText("独立加载环沿用思考状态的中性灰。按钮内的加载环跟随文字颜色。", "Standalone spinners use a neutral gray. Spinners inside buttons inherit the text color.")}</p>
      <a className="market-text" href="#spinner">{siteText("查看加载指示", "View spinner")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.11　思考链路", "v0.11.11 · Thought chain")}</h2>
      <p>{siteText("主步骤与并行子步骤的四点展开范围、星形最大尺寸和完成图标统一为 12px，切换状态时保持居中。", "Aligned the dot, star and completion icons for parent and nested steps.")}</p>
      <a className="market-text" href="#thought-chain">{siteText("查看思考链路", "View thought chain")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.10　文件卡片", "v0.11.10 · File card")}</h2>
      <p>{siteText("点击卡片即可预览文件，悬停时整卡轻微浮起。右侧移除按钮独立操作，上传与重试时位置保持不变。", "Select a file to preview it. The entire card lifts on hover. Remove remains a separate action.")}</p>
      <a className="market-text" href="#file-card">{siteText("查看文件卡片", "View file card")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.9　提示对齐", "v0.11.9 · Alert alignment")}</h2>
      <p>{siteText("行内提示的图标、正文和重试按钮垂直居中。空间不足时重试按钮换行，图标与首行文字保持对齐。", "Inline icons, text and retry actions align vertically. Retry wraps in narrow containers.")}</p>
      <a className="market-text" href="#alert">{siteText("查看警告提示", "View alerts")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.8　上下文用量", "v0.11.8 · Context usage")}</h2>
      <p>{siteText("用量明细沿用对话气泡的细线箭头。箭头与读数居中对齐，随明细展开向下转动，收起时转回右侧。", "The thin chevron lines up with the readout and rotates as details expand.")}</p>
      <a className="market-text" href="#context-usage">{siteText("查看上下文用量", "View context usage")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.7　推荐标签", "v0.11.7 · Featured models")}</h2>
      <p>{siteText("分段按钮和模型列表共用橙底白字的推荐标签。切换模型后，推荐标记仍保留在原选项上。", "Segments and model lists share the orange badge.")}</p>
      <a className="market-text" href="#model-picker">{siteText("查看模型选择", "View model picker")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.6　气泡摘要", "v0.11.6 · Bubble summaries")}</h2>
      <p>{siteText("点击摘要展开或收起正文。细线箭头随内容高度同步转动，连续切换时可随时反向。", "Toggle a summary to expand or collapse the body. The chevron rotates in sync with the transition.")}</p>
      <a className="market-text" href="#bubble">{siteText("查看对话气泡", "View bubbles")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.5　按钮式语音输入", "v0.11.5 · Voice button")}</h2>
      <p>{siteText("点击胶囊按钮开始录音，声波和时长随录音更新。再次点击结束，再试听和确认文字。", "Tap to record and watch the waveform and elapsed time. Tap again to stop.")}</p>
      <a className="market-text" href="#voice-input">{siteText("试用语音输入", "Try voice input")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.4　提示文字", "v0.11.4 · Alert text")}</h2>
      <p>{siteText("提示标题、正文和重试操作沿用图标的状态色。标题对比度更高，深色主题下同步调整。", "Titles, body text and retry actions match the status icon. Titles use stronger contrast.")}</p>
      <a className="market-text" href="#alert">{siteText("查看警告提示", "View alerts")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.3　助手记忆", "v0.11.3 · Assistant memory")}</h2>
      <p>{siteText("整行悬停，点击编辑。向左滑动或拖动可展开「确认删除」，右滑或按 Esc 收起。", "Select a row to edit. Swipe left to reveal the delete confirmation.")}</p>
      <a className="market-text" href="#memory-chips">{siteText("试用记忆偏好", "Try memory settings")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.2　柱状图", "v0.11.2 · Bar chart")}</h2>
      <p>{siteText("堆叠柱只保留顶部圆角。读数自动避开当前柱组，窄屏空间不足时显示在图下。", "Only the top of a stack is rounded. The readout stays clear of the active bar.")}</p>
      <a className="market-text" href="#bar-chart">{siteText("查看柱状图", "View bar chart")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.1　建议与工具图标", "v0.11.1 · Suggestion icons")}</h2>
      <p>{siteText("助手建议使用折角便签，采纳后显示对勾。写作、提示词库和数据分析各用对应的操作图标。", "Suggestions use a note icon that changes to a checkmark on acceptance.")}</p>
      <a className="market-text" href="#suggestion-banner">{siteText("查看助手建议", "View suggestions")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.11.0　AI 工作流", "v0.11.0 · AI workflows")}</h2>
      <p>{siteText("新增 8 个组件，增强 12 个组件与模块。试用选区改写、计划审批和指标追溯，或下载三页独立工程。", "Added eight components and improved twelve components and blocks, including selection rewrites.")}</p>
      <a className="market-text" href="#templates">{siteText("查看应用模板", "View templates")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.10.1　对话欢迎", "v0.10.1 · Welcome")}</h2>
      <p>{siteText("新对话由 Limi 助手打招呼。欢迎区可以组合开场选项，也可以替换形象和设置标题层级。", "New conversations now greet users and offer starter prompts.")}</p>
      <a className="market-text" href="#welcome">{siteText("试试开场白", "Try starter prompts")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.10.0　数据看板与图表", "v0.10.0 · Dashboards and charts")}</h2>
      <p>{siteText("新增模型用量、增长转化与订阅收入三套看板，支持按日查看和导出明细。组件库增加 10 个图表、15 个图标和 6 组深浅主题辅助色。", "Added usage, growth and subscription dashboards with daily detail and exports.")}</p>
      <a className="market-text" href="#templates">{siteText("体验数据看板", "Explore dashboards")} <Icon name="arrow" /></a>
      <a className="market-text" href="#components/charts">{siteText("查看数据可视化组件", "View charts")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.19　图片头像", "v0.9.19 · Photo avatars")}</h2>
      <p>{siteText("头像示例并排展示照片、英文首字、中文首字和访客图标。离线打开文档也能看到照片。", "Added a photo alongside initials and a guest icon. The photo also works offline.")}</p>
      <a className="market-text" href="#avatar">{siteText("查看头像示例", "View avatars")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.16　应用模板工作区", "v0.9.16 · Workspaces")}</h2>
      <p>{siteText("对话助手支持多会话、提示词和文稿编辑。资料研究工作台增加报告库、访谈图表、来源筛选和研究笔记。", "The chat template supports multiple conversations, prompts and drafts, with an expanded research desk.")}</p>
      <Code language="Shell" text="npm install ./limiui-0.9.16.tgz" />
      <a className="market-text" href="#templates">{siteText("打开应用模板", "Open templates")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.15　对话滚动区", "v0.9.15 · Chat scroll area")}</h2>
      <p>{siteText("滚动条移到对话容器边缘，消息和输入框居中对齐。在消息两侧的空白处也可以滚动查看历史记录。", "The scrollbar sits at the edge of the conversation while messages and the input remain centered.")}</p>
      <a className="market-text" href="#blocks/chat">{siteText("查看对话示例", "View chat")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.14　思考链路排版", "v0.9.14 · Thought chain layout")}</h2>
      <p>{siteText("步骤文字从 14px 调整为 12px，完成标记缩小并改为灰色。步骤间距收紧，每行仍保留 32px 的点击高度。", "Adjusted step labels to 12px and reduced the completion mark.")}</p>
      <a className="market-text" href="#blocks/chat">{siteText("查看对话示例", "View chat")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.13　预览区底色", "v0.9.13 · Preview background")}</h2>
      <p>{siteText("预览区使用浅灰底色，方便看清白色控件的边缘和投影。切换到深色主题时，底色随之调整。", "A subtle surface makes white controls and shadows easier to see.")}</p>
      <a className="market-text" href="#input">{siteText("查看输入框", "View input")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.12　滑块焦点反馈", "v0.9.12 · Slider focus")}</h2>
      <p>{siteText("普通滑块和时间轴松手后不再残留黑色描边。用 Tab 聚焦或用方向键调整数值时，焦点环重新出现。", "Release clears the pointer outline. Tab navigation retains a visible focus indicator.")}</p>
      <a className="market-text" href="#slider">{siteText("试用滑块", "Try slider")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.11　时间轴指示线长度", "v0.9.11 · Timeline guide length")}</h2>
      <p>{siteText("指示线缩短至 32px，圆点上下各露出 10px 并渐隐。拖动区域仍为 44px 高。", "The guide is 32px tall with 10px fading above and below the thumb.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.10　时间轴播放头尺寸", "v0.9.10 · Timeline thumb size")}</h2>
      <p>{siteText("圆点直径缩至 12px，背后的指示线收细至 1px。上下两端保持渐隐，拖动区域仍为 44px 高。", "The thumb is 12px across and the guide is 1px wide.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.9　时间轴指示线", "v0.9.9 · Timeline guide")}</h2>
      <p>{siteText("指示线从实心圆点背后向上下延伸，两端渐隐。拖动时与进度线末端对齐，按压时只有圆点缩放。", "The vertical guide fades at both ends and follows the playhead.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.8　时间轴播放头", "v0.9.8 · Timeline playhead")}</h2>
      <p>{siteText("时间轴改用直径 16px 的圆形播放头，保留 44px 高的操作区。", "Added a circular 16px thumb with a 44px hit area.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.7　思考图标清晰度", "v0.9.7 · Thinking indicator")}</h2>
      <p>{siteText("思考中、思考链路和工具调用的四个圆点保持 5px 直径，直接移动圆心。展开时边界对齐像素，聚拢时保留圆角星动效。", "All four dots stay 5px across in thinking, thought chain and tool states.")}</p>
      <a className="market-text" href="#thinking">{siteText("查看思考动效", "Preview thinking")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.6　思考计时对齐", "v0.9.6 · Timer alignment")}</h2>
      <p>{siteText("计时数字改用等宽字体，中文单位保留原字体。数字切换或进到十秒、百秒时，小数点、单位和展开箭头保持原位。", "Tabular numbers keep the elapsed time aligned as digits change.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.5　思考计时精确到 0.1 秒", "v0.9.5 · Timer precision")}</h2>
      <p>{siteText("计时从 0.0 秒开始，每 0.1 秒原位更新一次，整秒保留小数位。", "Elapsed time updates in place every tenth of a second.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.4　思考计时", "v0.9.4 · Thinking timer")}</h2>
      <p>{siteText("「思考中」右侧实时显示秒数。完成或停止后保留本次耗时，重播时归零。", "Show elapsed time during generation and retain it on completion or stop.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.3　思考动效", "v0.9.3 · Thinking motion")}</h2>
      <p>{siteText("思考中、思考链路和工具调用的运行状态改用柔和的灰色。四个点沿弧线聚成圆角星，再轻轻散开。状态文字保持静止。", "Thinking, thought chains and tool calls share a softer gray running indicator.")}</p>
      <a className="market-text" href="#thinking">{siteText("查看思考动效", "Preview thinking")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.2　Limi Motion 交互过渡", "v0.9.2 · Limi Motion transitions")}</h2>
      <p>{siteText("悬停、移出、按下、松开、选中、展开与收起共用七组动效变量。分页和会话列表的高亮会跟随连续选择，步骤和下拉选项的对勾沿路径绘制与收回。", "Seven motion tokens cover hover, exit, press, release, selection, expand and collapse.")}</p>
      <div className="motion-actions">
        <a className="market-text" href="#motion">{siteText("试用交互过渡", "Try transitions")} <Icon name="arrow" /></a>
        <a className="market-text" href="#conversations">{siteText("切换会话", "Switch conversations")} <Icon name="arrow" /></a>
      </div>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.1　复选框与单选组", "v0.9.1 · Checkbox and radio")}</h2>
      <p>{siteText("复选框逐笔画出对勾，部分选中时显示短横。单选圆心轻弹到位。两种控件都能在快速切换时从当前位置回退。", "Checks draw in, mixed state uses a dash and radio marks settle with a soft bounce.")}</p>
      <div className="motion-actions">
        <a className="market-text" href="#checkbox">{siteText("试用复选框", "Try checkbox")} <Icon name="arrow" /></a>
        <a className="market-text" href="#radio-group">{siteText("试用单选组", "Try radio group")} <Icon name="arrow" /></a>
      </div>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.9.0　图标库", "v0.9.0 · Icon library")}</h2>
      <p>{siteText("新增 40 个图标。全部 60 个图标都可以预览悬停动效、按名称查找，并通过 limiui/icons 单独引入。", "Added 40 icons. All 60 icons support hover previews.")}</p>
      <a className="market-text" href="#icons">{siteText("浏览图标", "Browse icons")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.8.1　连续圆角内描边", "v0.8.1 · Inset borders")}</h2>
      <p>{siteText("文本框、选择器和消息输入统一改为单层内描边。保留原有高度、内文位置与圆角，聚焦不增加外圈。", "Text fields, selects and message inputs share a continuous inset stroke.")}</p>
      <a className="market-text" href="#tokens/borders">{siteText("查看描边规范", "View border guidelines")} <Icon name="arrow" /></a>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.8.0　AI 工作台", "v0.8.0 · AI workspaces")}</h2>
      <p>{siteText("新增 10 个可独立引用的组合模块、免费聊天起步项目与研究工作台预览。核心导出保持不变。", "Added ten importable blocks, a chat starter and a research workspace.")}</p>
      <p>{siteText("文档代码默认选择独立安装。已有项目升级时替换本地压缩包，重新执行安装，原有组件与样式路径无需修改。", "Examples default to standalone installation. Replace the local archive when upgrading.")}</p>
      <p>{siteText("仅使用组合模块时需要额外导入 limiui/blocks.css。新增的语义变量兼容原有站点变量。", "Import limiui/blocks.css when using blocks.")}</p>
    </article>
    <article className="document lab squircle"><h2>{siteText("v0.7.1　悬浮助手", "v0.7.1 · Floating assistant")}</h2>
      <p>{siteText("统一空状态的助手形象、20 种场景、静态与动效 SVG。", "Unified the assistant and 20 empty state scenes with static and animated SVGs.")}</p>
      <a className="market-text" href="#illustrations">{siteText("进入插画库", "Open illustrations")} <Icon name="arrow" /></a>
    </article>
  </div>;
}
