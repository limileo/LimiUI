import { siteText } from './language';
const modal = [
  ['open', 'boolean', siteText("由外部管理打开与关闭。", "Visibility controlled by the parent.")],
  ['onClose', '() => void', siteText("点击关闭按钮、遮罩或按 Esc 时触发，请在回调中关闭。", "Close the panel when the user clicks the close button or backdrop or presses Escape.")],
  ['title / description', 'ReactNode', siteText("必填标题和可选的说明。", "Required title and optional description.")],
  ['children', 'ReactNode', siteText("主体内容，例如表单或确认操作。", "Main content such as a form or confirmation.")],
  ['closeLabel', 'string', siteText("关闭按钮的无障碍名称，默认「关闭」。", "Accessible name of the close button.")],
] as const;

const input = [
  ['value / defaultValue', 'string', siteText("受控值或初始值，二选一。", "Provide either a controlled value or an initial value.")],
  ['onChange', 'ChangeEventHandler', siteText("读取 event.currentTarget.value 获取输入内容。", "Read event.currentTarget.value to get the input.")],
  ['error', 'boolean', siteText("设置无效状态。默认关闭。", "Marks the field invalid. Off by default.")],
] as const;
const check = [
  ['label', 'ReactNode', siteText("可点击的标签。省略时请提供 aria-label 或外层 label。", "Clickable label. If omitted, provide aria-label or a wrapping label.")],
  ['checked / defaultChecked', 'boolean', siteText("受控状态或初始选中状态。", "Controlled or initial checked state.")],
  ['onChange', 'ChangeEventHandler', siteText("读取 event.currentTarget.checked 获取新状态。", "Read event.currentTarget.checked for the new state.")],
  ['disabled', 'boolean', siteText("禁用操作。禁用时不会提交表单值。", "Prevents interaction and excludes the value from form submission.")],
] as const;
const options = ['options', '{ value: T; label: ReactNode; disabled?: boolean }[]', siteText("每一项都有唯一的字符串值和显示内容。", "Each option needs a unique string value and display label.")] as const;
const size = ['size', "'sm' | 'md' | 'lg' | 'hero'", siteText("对应 32、36、40、48px。默认 md，同排按钮继承工具栏高度。", "32, 36, 40 or 48px. Defaults to md. Buttons inherit toolbar height.")] as const;

export const coreDocs = {
  button: { name: 'Button', title: '按钮', description: '触发操作或提交表单。点击示例按钮可体验加载状态。', props: [
    ['variant', "'primary' | 'secondary' | 'soft' | 'ghost' | 'danger'", siteText("默认为 primary。不可撤销的操作使用 danger。", "Defaults to primary. Use danger for irreversible actions.")],
    size,
    ['type', "'button' | 'submit' | 'reset'", siteText("默认 button，避免意外提交表单。", "Defaults to button to prevent unintended form submissions.")],
    ['loading', 'boolean', siteText("保留按钮文字，显示加载图标并阻止重复提交。", "Keeps the label, shows a spinner and blocks duplicate submissions.")],
    ['disabled', 'boolean', siteText("禁用按钮，默认关闭。", "Disables the button. Off by default.")],
  ] },
  toolbar: { name: 'Toolbar', title: '工具栏', description: '组合搜索、筛选和操作按钮。保持同一行的控件等高，空间不足时自动换行。', props: [
    size, ['children', 'ReactNode', siteText("并列的表单控件和操作。", "Adjacent form controls and actions.")],
  ] },
  'sidebar-layout': { name: 'SidebarLayout', title: '侧栏布局', description: '在左侧栏顶部收起和展开导航，右侧内容随可用空间调整。示例采用嵌入模式。全页布局在 800px 及以下切换为左侧抽屉。', props: [
    ['sidebar', 'ReactNode', siteText("侧栏内容。手机端点击其中的链接自动收起。", "Sidebar content. Following a link on mobile closes the sidebar.")],
    ['children', 'ReactNode', siteText("右侧主内容。", "Main content beside the sidebar.")],
    ['header', 'ReactNode', siteText("可选的顶部工具栏内容。", "Optional top toolbar.")],
    ['width', 'string', siteText("侧栏 CSS 宽度，默认 16rem，最多占 45%。", "CSS width, 16rem by default. Limited to 45%.")],
    ['label', 'string', siteText("导航区域和移动端按钮的名称，默认「导航」。", "Accessible name for the navigation and mobile trigger.")],
    ['collapsible', 'boolean', siteText("默认关闭。开启后，按钮固定在侧栏顶部，收起时保留 52px 窄栏，展开后保留原来的选择和滚动位置。", "Places the toggle inside the sidebar and keeps a 52px rail when collapsed. Off by default.")],
    ['embedded', 'boolean', siteText("嵌入父容器时按内容撑开，并始终显示两栏。", "Fit the parent and keep both columns visible.")],
  ] },
  'segmented-control': { name: 'SegmentedControl', title: '分段控件', description: '在同一组互斥的视图或筛选条件中快速切换。', props: [
    ['label', 'string', siteText("控件组的无障碍名称。", "Accessible name of the control group.")], options,
    ['value', 'T', siteText("当前选中项的值。", "Value of the current selection.")], ['onChange', '(value: T) => void', siteText("仅在切换到其他可用项时触发。", "Runs when a different enabled option is chosen.")],
  ] },
  input: { name: 'Input', title: '输入框', description: '收集单行文本，支持原生 input 属性与 ref。', props: [
    ['type', 'string', siteText("默认 text，可使用 email、number、date 等原生输入类型。", "Native input type, such as email, number or date. Defaults to text.")], ...input,
  ] },
  'input-group': { name: 'InputGroup', title: '带标签输入框', description: '自动关联输入框、标签和校验提示。清空示例可查看错误状态。', props: [
    ['label', 'string', siteText("必填，显示在输入框上方。", "Required label above the input.")],
    ['error', 'string', siteText("错误提示文本。存在时设置 aria-invalid 并关联提示。", "Error message. Sets aria-invalid and associates the message with the field.")],
    ['groupClassName', 'string', siteText("容器样式。其余属性传给 Input。", "Container styles. Other props pass through to Input.")],
  ] },
  textarea: { name: 'Textarea', title: '多行文本框', description: '收集描述、备注等较长的内容，支持原生 textarea 属性和 ref。', props: [
    ...input, ['rows / maxLength', 'number', siteText("初始可见行数与允许输入的最大长度。", "Initial visible rows and maximum input length.")],
  ] },
  'search-field': { name: 'SearchField', title: '搜索框', description: '带搜索图标的原生搜索输入框，可与筛选项和列表组合。', props: [
    ...input.slice(0, 2), ['placeholder', 'string', siteText("没有显式标签和 id 时也用作无障碍名称。", "Also supplies the accessible name if no label or ID is set.")],
    ['inputClassName', 'string', siteText("内部输入框样式。className 传给外层容器。", "Styles the input itself. className applies to the wrapper.")],
  ] },
  select: { name: 'Select', title: '选择器', description: '从列表中选择一项。对勾标出当前值，方向键移动高亮，回车确认，Esc 取消。', props: [
    ['children', 'ReactNode', siteText("使用 option 或 optgroup 定义选项和分组。禁用项不可选，隐藏项不展示。", "Define options with option or optgroup. Disabled choices cannot be selected.")],
    input[0], ['onChange', 'ChangeEventHandler<HTMLSelectElement>', siteText("确认新选项后触发，event.currentTarget.value 是选中的值。", "Fires on confirmation. Read event.currentTarget.value.")],
    ['id / aria-label', 'string', siteText("通过 id 关联 label，或提供无障碍名称。", "Associate a label by ID or provide an accessible name.")],
    ['name / required', 'string / boolean', siteText("表单字段名和必填校验，支持提交与重置。", "Field name and required validation. Supports submit and reset.")],
    ['disabled', 'boolean', siteText("禁用整个选择器。没有可选项时也无法展开。", "Prevents opening. The list also stays closed when no options are available.")],
    ['className / style', 'string / CSSProperties', siteText("设置外层容器的样式和宽度。", "Style and size the wrapper.")],
  ] },
  'date-picker': { name: 'DatePicker', title: '日期选择器', description: '从日历中选择一天。点击年月标题切换月份和年份，也可以直接选择今天或明天。', props: [
    ['value / defaultValue', 'string', siteText("受控日期或初始日期，格式为 YYYY-MM-DD。空字符串代表未选择。", "Controlled or initial date in YYYY-MM-DD format. An empty string means no selection.")],
    ['onChange', '(date: string) => void', siteText("确认新日期后返回日期字符串。清空返回空字符串。翻页、浏览和取消不触发。", "Receives the confirmed date or an empty string when cleared. Browsing and canceling do not fire this callback.")],
    ['min / max', 'string', siteText("可选范围，包含两端。例如 2028-02-25 至 2028-03-05。超出范围的日期和快捷操作会禁用。", "Inclusive range, for example 2028-02-25 through 2028-03-05.")],
    ['placeholder', 'string', siteText("为空时的提示，默认「选择日期」。", "Prompt shown when no date is selected.")],
    ['id / aria-label', 'string', siteText("用 id 关联可见标签，或给触发按钮提供无障碍名称。", "Connect a visible label by ID or name the trigger for assistive technology.")],
    ['name / form / required', 'string / string / boolean', siteText("设置表单字段名、所属表单和必填校验。非受控时重置表单可恢复初始值。", "Field name, form owner and required validation. An uncontrolled picker restores its initial value on reset.")],
    ['disabled', 'boolean', siteText("禁用后无法展开，提交表单时跳过该字段。", "Blocks opening and excludes the field from form submission.")],
    ['className / style', 'string / CSSProperties', siteText("设置外层容器的样式和宽度。", "Style and size the wrapper.")],
    ['ref', 'Ref<HTMLButtonElement>', siteText("指向打开日历的按钮，可用于恢复焦点。", "Ref to the calendar trigger for restoring focus.")],
  ] },
  checkbox: { name: 'Checkbox', title: '复选框', description: '可同时选择多项。试着勾选图像或音频，观察「全部格式」如何在空框、短横和对勾之间切换。', props: [
    ...check,
    ['ref', 'Ref<HTMLInputElement>', siteText("部分选中时将 input.indeterminate 设为 true。仅在可用项全部选中时将 checked 设为 true。", "Sets input.indeterminate for partial selection.")],
    ['name / value', 'string', siteText("同组使用相同的 name 和不同的 value。提交表单时读取已勾选且可用的项。", "Use the same name and distinct values for grouped choices.")],
  ] },
  switch: { name: 'Switch', title: '开关', description: '切换立即生效的设置，支持键盘空格键操作。', props: check },
  'radio-group': { name: 'RadioGroup', title: '单选组', description: '一组只选一项。点击文字或圆点切换输出质量，也可以按 Tab 聚焦后用方向键切换，自动跳过禁用项。', props: [
    ['label', 'string', siteText("单选组的无障碍名称。", "Accessible name of the radio group.")], options,
    ['name', 'string', siteText("表单字段名称，省略时自动生成。", "Form field name. Generated if omitted.")],
    ['value / defaultValue', 'T', siteText("受控值或默认值。", "Controlled or default value.")], ['onChange', '(value: T) => void', siteText("返回选中项的值。", "Receives the selected value.")],
    ['disabled / required', 'boolean', siteText("禁用整组或在提交前要求选择一项。", "Disable all options or require a selection before submit.")],
  ] },
  slider: { name: 'Slider', title: '滑动输入条', description: '点击轨道或拖动滑块调整数值。方向键微调，Page Up 和 Page Down 大步调整，Home 和 End 到达两端。', props: [
    ['variant', "'default' | 'timeline' | 'steps'", siteText("普通滑块用圆点标记中心。timeline 显示时间刻度和渐隐指示线。steps 使用胶囊轨道和分档圆点，松手吸附至最近档位，适合 2–21 个等距值。", "Standard sliders use a center dot. The timeline variant adds time ticks.")],
    ['aria-label / aria-labelledby', 'string', siteText("提供无障碍名称或引用可见标签的 ID。", "Provide an accessible name or reference the ID of a visible label.")],
    ['min / max', 'number', siteText("范围上下限，默认 0 到 100。", "Range limits. Defaults to 0 and 100.")], ['step', 'number | "any"', siteText("步长默认为 1，以 min 为起点。any 允许连续拖动。", "Step size from min. Defaults to 1. Use any for continuous dragging.")],
    ['value / defaultValue', 'number', siteText("受控值或初始值，默认取范围中点。", "Controlled or initial value. Defaults to the midpoint.")],
    ['onValueChange', '(value: number) => void', siteText("点击、拖动或按键改变数值时触发。", "Runs when a click, drag or key changes the value.")],
    ['formatValue', '(value: number) => string', siteText("设置浮层和读屏文本，例如为数值添加单位。", "Format the tooltip and screen reader value, including units.")],
    ['showTooltip', 'boolean', siteText("默认在拖动或键盘聚焦时显示。已有固定读数时可关闭。", "Shown while dragging or using the keyboard. Hide when a persistent readout is present.")],
    ['fillContent', 'ReactNode', siteText("填充区域内的装饰，例如推理强度的波纹。轨道对读屏隐藏，只放置无交互、不可聚焦的图形。", "Decorative fill content only. The track is hidden from screen readers.")],
    ['name / form', 'string', siteText("表单字段名和关联表单的 ID。", "Field name and associated form ID.")],
    ['disabled / readOnly', 'boolean', siteText("禁用和只读都锁定数值。只读时仍参与表单提交。", "Both prevent changes. Read-only values are submitted.")],
    ['onChange / onInput', siteText('React 事件', 'React event'), siteText("兼容旧版回调，可读取 event.currentTarget.valueAsNumber。", "Legacy handler. Read event.currentTarget.value.")],
    ['ref', 'Ref<HTMLSpanElement>', siteText("指向可聚焦的滑条，可调用 focus()。", "Ref to the focusable slider. Supports focus().")],
  ] },
  'password-input': { name: 'PasswordInput', title: '密码输入框', description: '默认隐藏输入内容，点击眼睛图标切换可见性。', props: [
    ...input, ['showLabel / hideLabel', 'string', siteText("可见性按钮的无障碍名称，默认为「显示密码」和「隐藏密码」。", "Accessible names for the show and hide password controls.")],
  ] },
  'tag-input': { name: 'TagInput', title: '标签输入框', description: '使用回车或逗号添加标签。输入为空时，按退格键移除最后一项。', props: [
    ['label', 'string', siteText("输入框的无障碍名称。", "Accessible name of the input.")], ['value', 'readonly string[]', siteText("当前标签，标签名称必须唯一。", "Current tags. Names must be unique.")],
    ['onChange', '(next: string[]) => void', siteText("添加或删除时返回新的完整数组。", "Receives the full updated list after an addition or removal.")],
    ['name', 'string', siteText("为每个标签写入同名表单字段，可用 FormData.getAll 读取。", "Creates a form field per tag. Read values with FormData.getAll.")],
    ['removeLabel', '(tag: string) => string', siteText("生成移除按钮的无障碍名称。", "Builds the accessible name of each remove button.")],
  ] },
  card: { name: 'Card', title: '卡片', description: '将相关的标题、描述、状态和操作放在同一个容器中。', props: [
    ['as', "'div' | 'article' | 'section'", siteText("外层元素，默认 div。", "Outer element. Defaults to div.")],
    ['variant', "'default' | 'muted' | 'outline' | 'panel' | 'promo'", siteText("默认实色表面。promo 使用浅青色渐变。", "Solid surface by default. The promo variant adds a pale cyan gradient.")],
    ['children', 'ReactNode', siteText("卡片内容。", "Card content.")],
  ] },
  badge: { name: 'Badge', title: '状态标签', description: '用颜色和简短文字说明对象的状态。', props: [
    ['tone', "'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'recommended'", siteText("默认 neutral。recommended 用橙底和白字突出推荐项。", "Defaults to neutral. The recommended variant uses white text on orange.")],
    ['children', 'ReactNode', siteText("状态文字或带文字的图标。", "Status text, optionally paired with an icon.")],
  ] },
  metric: { name: 'Metric', title: '数据指标', description: '突出一个关键数值和名称。示例使用分段控件切换时间范围，用 SVG 绘制趋势。', props: [
    ['value', 'ReactNode', siteText("已格式化的指标值。", "Formatted metric value.")], ['label', 'ReactNode', siteText("指标名称或单位。", "Metric name or unit.")],
  ] },
  table: { name: 'Table', title: '表格', description: '默认使用 12px 基础圆角、细边框和无投影样式。内容过宽时可横向滚动。请使用 caption 或 aria-label 描述表格。', props: [
    ['children', 'ReactNode', siteText("原生表格内容，如 thead、tbody、tfoot。", "Native table children such as thead, tbody and tfoot.")],
    ['wrapperClassName', 'string', siteText("作用于滚动容器，可覆盖 --limi-radius-table。其余属性传给 table。", "Styles the scroll container. Override --limi-radius-table here.")],
  ] },
  dialog: { name: 'Dialog', title: '对话框', description: '模态显示需要用户处理的任务。打开时隔离背景，关闭后恢复焦点。', props: modal },
  drawer: { name: 'Drawer', title: '抽屉', description: '从页面一侧打开辅助内容或设置面板，保留当前页面上下文。', props: [
    ['side', "'left' | 'right'", siteText("默认从右侧打开。", "Opens from the right by default.")], ...modal,
  ] },
} as const;
