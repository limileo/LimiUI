import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import * as ui from '../../build/ui/package/index.js';

const file = name => readFileSync(new URL('../../build/ui/' + name, import.meta.url));
const read = name => file(name).toString();

test('公共入口包含 89 个组件、语言配置与链接样式函数，打包后仅引用 React', () => {
  const names = [
    'Button', 'Toolbar', 'Separator', 'SidebarLayout', 'Breadcrumb', 'Tabs',
    'SegmentedControl', 'Steps', 'Pagination', 'Input', 'InputGroup', 'Textarea',
    'SearchField', 'PasswordInput', 'TagInput', 'Select', 'DatePicker', 'Checkbox', 'RadioGroup',
    'Switch', 'Slider', 'Avatar', 'Badge', 'Card', 'Metric', 'Table', 'Accordion',
    'Tooltip', 'Empty', 'Illustration', 'Alert', 'Dialog', 'Drawer', 'Progress', 'Skeleton', 'Spinner',
    'LineChart', 'AreaChart', 'BarChart', 'DonutChart', 'RankChart', 'FunnelChart', 'Heatmap', 'ActivityCalendar', 'RadarChart', 'ScatterChart', 'Sparkline',
    'DotGlobe', 'ParticleWave', 'OrbitCore', 'BeamFlow',
    'Toast', 'Bubble', 'Sender', 'Prompts', 'Conversations', 'Attachments', 'ComposerAttachments', 'ComposerWorkspace',
    'Thinking', 'ThoughtChain', 'ToolCall', 'ToolApproval', 'StreamingText', 'Markdown',
    'CodeBlock', 'Sources', 'Citation', 'Artifact', 'Welcome', 'MessageList',
    'MessageQuote', 'MessageActions', 'Feedback', 'MessageBranch', 'Suggestion',
    'ModelPicker', 'PermissionPicker', 'ReasoningPicker', 'ContextUsage', 'FileCard', 'AgentPlan', 'InlineEdit', 'DiffView', 'VoiceInput', 'InsightCard', 'MemoryChips', 'QuotaBanner', 'SuggestionBanner', 'buttonClassName', 'LimiProvider', 'useLimiLocale',
  ];
  assert.deepEqual(Object.keys(ui).sort(), names.sort());
  const imports = [...read('package/index.js').matchAll(/from ["']([^"']+)["']/g)].map(m => m[1]);
  assert.deepEqual([...new Set(imports)].sort(), ['react', 'react/jsx-runtime']);
  assert.doesNotMatch(read('package/index.d.ts'), /@\//);
});

test('每个组件都有独立示例、目录入口和使用说明，示例可仅用打包后的组件渲染', async () => {
  await build({
    entryPoints: ['ui/catalog.ts'],
    outfile: 'build/ui/types/test-catalog.mjs',
    alias: {
      '@/components/ui/icons': './build/ui/package/icons.js',
      '@/components/ui/blocks': './build/ui/package/blocks.js',
      '@/components/ui': './build/ui/package/index.js',
    },
    format: 'esm', bundle: true, jsx: 'automatic', external: ['react'],
  });
  const { entries, recipes } = await import('../../build/ui/types/test-catalog.mjs');
  const names = Object.keys(ui).filter(key => !['buttonClassName', 'LimiProvider', 'useLimiLocale'].includes(key));
  assert.deepEqual(entries.map(item => item.name).sort(), names.sort());
  const examples = [...entries, ...recipes];
  assert.equal(new Set(examples.map(item => item.id)).size, examples.length);
  const guide = read('package/README.md');
  for (const { name, props } of entries) {
    assert.ok(guide.includes('`' + name + '`'), name);
    assert.ok(props.length && props.every(row => row.length === 3), name);
  }
  for (const { id, Demo } of examples) {
    const demo = readFileSync(new URL('../../ui/examples/' + id + '.tsx', import.meta.url), 'utf8');
    assert.ok(demo.includes("from '@/components/ui'"), id);
    assert.ok(render(h(Demo)).length, id);
  }
});

test('侧栏布局保留头部和导航语义，抽屉复用原生对话框', () => {
  const html = render(h(ui.SidebarLayout, { header: '站点', sidebar: '项目', label: '项目导航', width: '15rem' }, '内容'));
  assert.match(html, /--limi-sidebar-width:15rem/);
  assert.match(html, /站点.*<aside aria-label="项目导航".*项目.*内容/);
  assert.doesNotMatch(html, /limi-rail-toggle/);
  assert.match(render(h(ui.Drawer, { side: 'left', title: '菜单', open: false, onClose() {} }, '选项')),
    /<dialog[^>]*limi-drawer-left[^>]*>.*菜单.*选项/);
});

test('折叠开关在侧栏内，收起后仍关联同一栏的内容', () => {
  const expanded = render(h(ui.SidebarLayout, { collapsible: true, sidebar: '项目', label: '目录', header: '顶栏' }, '正文'));
  const folded = render(h(ui.SidebarLayout.Rail, {
    label: '目录', heading: '项目导航', collapsed: true, onCollapsedChange() {},
  }, '项目'));
  for (const [html, open] of [[expanded, true], [folded, false]]) {
    const rail = html.match(/<aside\b[^>]*>.*?<\/aside>/s)?.[0];
    assert.ok(rail);
    assert.equal(html.match(/limi-rail-toggle/g)?.length, 1);
    const toggle = rail.match(/<button[^>]*limi-rail-toggle[^>]*>/)?.[0];
    assert.ok(toggle?.includes('aria-label="' + (open ? '收起目录' : '展开目录') + '"'));
    assert.ok(toggle.includes('aria-expanded="' + open + '"'));
    const id = toggle.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(id && rail.includes('id="' + id + '" aria-hidden="' + !open + '">项目'));
  }
});

test('单选组与标签能作为原生表单字段提交，密码默认隐藏', () => {
  const group = render(h(ui.RadioGroup, {
    label: '质量', name: 'quality', defaultValue: 'a',
    options: [{ value: 'a', label: '标准' }, { value: 'b', label: '高清', disabled: true }],
  }));
  assert.equal((group.match(/name="quality"/g) ?? []).length, 2);
  assert.equal((group.match(/checked=""/g) ?? []).length, 1);
  assert.match(group, /disabled=""/);
  const tags = render(h(ui.TagInput, { label: '分类', name: 'tags', value: ['蓝', '绿'], onChange() {} }));
  assert.equal((tags.match(/type="hidden" name="tags"/g) ?? []).length, 2);
  assert.match(render(h(ui.PasswordInput)), /type="password"/);
  assert.match(render(h(ui.PasswordInput)), /class="limi-password-slash" data-visible="false" pathLength="1"/);
});

test('复选勾线与半选横线共用一个输入，单选保持原生分组，开关不带勾线', () => {
  const box = render(h(ui.Checkbox, {
    label: '文本', name: 'formats', value: 'text', defaultChecked: true, checkboxClassName: 'format-mark',
  }));
  assert.match(box, /^<label[^>]*><input [^>]*type="checkbox"[^>]*\/><span aria-hidden="true"/);
  assert.match(box, /name="formats"/);
  assert.match(box, /checked=""/);
  assert.match(box, /value="text"/);
  assert.match(box, /limi-choice-mark format-mark/);
  assert.match(box, /limi-check-tick" pathLength="1"/);
  assert.match(box, /limi-check-dash/);
  assert.equal((box.match(/<input /g) ?? []).length, 1);
  assert.doesNotMatch(render(h(ui.Switch, { label: '通知' })), /limi-choice-mark|<svg/);

  const radios = render(h(ui.RadioGroup, {
    label: '质量', name: 'quality', required: true,
    options: [{ value: 'draft', label: '草稿' }, { value: 'hd', label: '高清' }],
  }));
  assert.equal((radios.match(/type="radio"/g) ?? []).length, 2);
  assert.equal((radios.match(/limi-radio-mark/g) ?? []).length, 2);
  assert.equal((radios.match(/required=""/g) ?? []).length, 2);
  assert.doesNotMatch(radios, /checked=""|limi-check-dash/);
});

test('复选与单选使用独立图层，半选填充仅匹配复选输入', () => {
  const styles = read('package/styles.css');
  assert.doesNotMatch(styles, /accent-color:|\.limi-radio-group input::before/);
  assert.match(styles, /\.limi-check > input\s*\{[^}]*opacity: 0/);
  assert.match(styles, /input:is\(:checked, \[type="checkbox"\]:indeterminate\) \+ \.limi-choice-mark::before/);
  assert.match(styles, /input:checked:not\(:indeterminate\)[^{]*\.limi-check-tick\s*\{[^}]*stroke-dashoffset: 0/);
  assert.match(styles, /input:checked \+ \.limi-radio-mark::after\s*\{[^}]*transform var\(--limi-motion-release\)/);
  assert.match(styles, /--limi-motion-release: var\(--limi-time-move\) var\(--limi-ease-spring\)/);
  assert.match(styles, /\[data-motion="reduced"\][^{]*\.limi-choice-mark\s*\{[^}]*transform: none/);
  assert.match(styles, /\.limi-choice-mark\s*\{[^}]*forced-color-adjust: none;[^}]*HighlightText/);
});

test('滑条自绘轨道与滑块，时间轴增加刻度和格式化读数', () => {
  const plain = render(h(ui.Slider, { min: 0, max: 10, showTooltip: false }));
  const timeline = render(h(ui.Slider, {
    variant: 'timeline', 'aria-label': '预览进度', value: 42, formatValue: value => value + '%',
  }));
  for (const html of [plain, timeline]) {
    assert.doesNotMatch(html, /type="range"/);
    assert.match(html, /role="slider"/);
    assert.match(html, /tabindex="0"/i);
    for (const part of ['track', 'fill', 'thumb']) assert.ok(html.includes('limi-slider-' + part));
  }
  assert.match(plain, /aria-valuenow="5"/);
  assert.doesNotMatch(plain, /limi-slider-(ticks|tip)/);
  assert.match(timeline, /data-variant="timeline"/);
  assert.match(timeline, /aria-valuetext="42%"/);
  assert.match(timeline, /--limi-slider-position:42%/);
  assert.match(timeline, /limi-slider-ticks.*limi-slider-tip">42%/);
});

test('滑块松手后隐藏指针焦点环和浮层，键盘操作仍有焦点提示', () => {
  const styles = read('package/styles.css');
  const slider = styles.slice(styles.indexOf('.limi-slider {'), styles.indexOf('.limi-password {'));
  assert.match(slider, /:focus-visible:not\(\[data-dragging\], \[data-pointer-focus\]\) \.limi-slider-thumb\s*\{\s*outline: 2px solid/);
  assert.match(slider, /:is\(\[data-dragging\], :focus-visible:not\(\[data-pointer-focus\]\)\) \.limi-slider-tip\s*\{[^}]*opacity: 1/);
  for (const variant of ['default', 'timeline']) {
    const html = render(h(ui.Slider, { variant, 'aria-label': '进度' }));
    assert.doesNotMatch(html, /data-pointer-focus|data-dragging/);
    assert.match(html, /tabindex="0"/i);
  }
});

test('时间轴指示线缩至 32px，跟随进度末端并保留 44px 操作区', () => {
  const css = read('package/styles.css');
  const rule = selector => css.split('\n  ' + selector + ' {')[1]?.split('\n  }')[0] ?? '';
  const timeline = '.limi-slider[data-variant="timeline"]';
  const size = rule(timeline);
  assert.match(size, /min-height: 44px;/);
  assert.match(size, /--slider-grip: 12px;/);
  assert.match(rule('.limi-slider'), /align-items: center;/);
  const thumb = rule('.limi-slider-thumb');
  assert.match(thumb, /top: 50%;[^}]*translate: -50% -50%;/);
  assert.match(thumb, /width: var\(--slider-grip\);\s*height: var\(--slider-grip\);/);
  assert.match(thumb, /border-radius: 50%;/);
  assert.match(thumb, /place-content: center;/);
  assert.doesNotMatch(rule(timeline + ' .limi-slider-thumb'), /border-radius|corner-shape|width:|height:/);
  assert.equal(rule(timeline + ' .limi-slider-thumb::after'), '');
  const line = rule(timeline + ' .limi-slider-fill::after');
  assert.match(line, /inset-inline-end: -0?\.5px;[^}]*width: 1px;/);
  assert.match(line, /top: 50%;\s*translate: 0 -50%;/);
  assert.match(line, /height: 32px;/);
  assert.match(line, /linear-gradient\(to bottom, transparent, currentColor 32% 68%, transparent\)/);
  const html = render(h(ui.Slider, { variant: 'timeline', 'aria-label': '预览进度' }));
  assert.match(html, /limi-slider-fill.*limi-slider-thumb/);
  assert.match(rule('.limi-slider-ticks'), /position: absolute;[^}]*var\(--slider-grip\) \/ 2/);
  for (const part of ['.limi-slider-track', '.limi-slider-thumb']) {
    assert.doesNotMatch(rule(part) + rule(timeline + ' ' + part), /\bmargin(?:-top|-bottom|-block)?\s*:/);
  }
});

test('交互高亮在浅色主题使用纯黑，在深色主题反白，滑条不继承品牌蓝', () => {
  const styles = read('package/styles.css');
  assert.match(styles, /:root\s*\{[^}]*--limi-highlight: #000;/);
  assert.match(styles, /\[data-theme="dark"\]\s*\{[^}]*--limi-highlight: #f5f5f5;/);
  const slider = styles.slice(styles.indexOf('.limi-slider {'), styles.indexOf('.limi-password {'));
  assert.match(slider, /--slider-ink: var\(--limi-highlight\)/);
  assert.match(slider, /\.limi-slider-fill\s*\{[^}]*background: var\(--slider-ink\)/);
  assert.doesNotMatch(slider, /--limi-link|--limi-brand|#689aff|#558dff/i);
  assert.match(styles, /input:checked \+ \.limi-check-mark\s*\{[^}]*background: var\(--limi-highlight\)/);
  assert.match(styles, /button\[aria-selected="true"\]\s*\{[^}]*color: var\(--limi-highlight\)/);
});

test('滑条处理范围、步长和浮点误差，表单与无障碍读数一致', () => {
  for (const [props, expected] of [
    [{ min: 10, defaultValue: -20 }, 10],
    [{ max: 90, value: 101 }, 90],
    [{ min: -0.2, step: 0.1, value: 0.1 + 0.2 }, 0.3],
    [{ min: 1, step: 3, max: 9, value: 9 }, 7],
    [{ step: 'any', value: 42.75 }, 42.75],
  ]) {
    const html = render(h(ui.Slider, { ...props, name: 'amount' }));
    assert.ok(html.includes(`aria-valuenow="${expected}"`));
    assert.match(html, /<input[^>]*type="number"[^>]*hidden=""[^>]*name="amount"/);
    assert.ok(html.includes(`value="${expected}"`));
  }
  const disabled = render(h(ui.Slider, { name: 'amount', disabled: true }));
  assert.match(disabled, /aria-disabled="true"/);
  assert.match(disabled, /tabindex="-1"/i);
  assert.match(disabled, /<input[^>]*disabled=""/);
});

test('普通按钮不会意外提交表单，加载时禁用并保留按钮名', () => {
  const markup = render(h(ui.Button, { loading: true }, '保存'));
  assert.match(markup, /type="button"/);
  assert.match(markup, /disabled=""/);
  assert.match(markup, /aria-busy="true"/);
  assert.match(markup, /class="limi-button-loader" data-visible="true"/);
  assert.match(render(h(ui.Button, { loading: false }, '保存')), /class="limi-button-loader" data-visible="false"/);
  assert.doesNotMatch(render(h(ui.Button, null, '保存')), /limi-button-loader/);
  assert.match(markup, /保存/);
  assert.match(render(h(ui.Button, { type: 'submit' })), /type="submit"/);
  assert.equal(ui.buttonClassName({ size: 'hero', variant: 'soft' }), 'limi-button limi-button-soft limi-size-hero');
});

test('输入错误、标签、搜索名称和原生复选语义可在服务端渲染', () => {
  const markup = render(h(ui.InputGroup, { label: '名称', error: '不能为空', 'aria-describedby': 'hint' }));
  const id = markup.match(/for="([^"]+)"/)[1];
  assert.ok(markup.includes(`id="${id}"`));
  assert.ok(markup.includes(`aria-describedby="hint ${id}-error"`));
  assert.ok(markup.includes(`id="${id}-error"`));
  assert.match(markup, /aria-invalid="true"/);
  assert.match(render(h(ui.SearchField, { placeholder: '搜索模型' })), /aria-label="搜索模型"/);
  assert.match(render(h(ui.Switch, { label: '开启', defaultChecked: true })), /role="switch"/);
  assert.doesNotMatch(render(h(ui.Checkbox)), /<label/);
});

test('分段控件仅选中当前项，禁用选项仍有明确状态', () => {
  const html = render(h(ui.SegmentedControl, {
    label: '展示范围', value: 'all', onChange() {},
    options: [{ value: 'all', label: '全部' }, { value: 'other', label: '其他', disabled: true }],
  }));
  assert.match(html, /role="group" aria-label="展示范围"/);
  assert.equal(html.match(/aria-pressed="true"/g).length, 1);
  assert.match(html, /disabled=""[^>]*aria-pressed="false"/);
});

test('独立样式可直接加载，包含双主题与圆角回退，不携带业务样式', () => {
  const styles = read('package/styles.css');
  assert.doesNotMatch(styles, /@(?:import|apply|tailwind|utility)\b|data-account-shell/);
  for (const rule of ['--limi-page: #151719', '.limi-size-hero', '.limi-card-promo', '.filter-control', 'prefers-reduced-motion']) {
    assert.ok(styles.includes(rule), rule);
  }
  const theme = read('package/tokens.css');
  assert.ok(theme.includes('corner-shape: squircle'));
  assert.ok(theme.includes('border-radius: var(--squircle-radius,'));
  assert.doesNotMatch(theme, /\.limi-button/);
});

test('结构分隔线、容器描边和交互描边逐级加深，细线限高像素密度且常规对比度', () => {
  const tokens = read('package/tokens.css');
  const styles = read('package/styles.css');
  const levels = ['divider', 'surface', 'control', 'hover'];
  const light = tokens.match(/:root\s*\{([^}]+)\}/)[1];
  const dark = tokens.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)[1];
  for (const theme of [light, dark]) {
    const values = levels.map(level => {
      const name = '--limi-border-' + level;
      assert.ok(styles.includes('var(' + name + ')'));
      const hex = theme.match(new RegExp(name + ': #([0-9a-f]{6});'))[1];
      return hex.match(/../g).map(channel => parseInt(channel, 16));
    });
    for (let i = 1; i < values.length; i++) {
      const prev = values[i - 1];
      assert.ok(values[i].every((value, c) => theme === light ? value < prev[c] : value > prev[c]));
    }
  }
  assert.ok(light.includes('--limi-control-border-width: 1px;'));
  assert.match(tokens, /@media \(min-resolution: 2dppx\) and \(forced-colors: none\) and \(prefers-contrast: no-preference\)[^}]*--limi-control-border-width: 0\.5px;/);
  const field = styles.match(/^  \.filter-control \{([\s\S]*?)\n  \}/m)[1];
  assert.ok(field.includes('border-width: var(--limi-control-border-width)'));
  assert.match(styles, /tr:not\(:last-child\)\) \{\s*border-bottom: 1px solid var\(--limi-border-divider\)/);
});

test('输入框、选择器和消息输入共用连续圆角内描边，高对比度保留实线', () => {
  const styles = read('package/styles.css');
  assert.match(styles, /--limi-squircle-scale: 1\.84;/);
  for (const selector of ['.filter-control', '.limi-tags', '.limi-sender']) {
    const start = styles.indexOf('\n  ' + selector + ' {');
    assert.notEqual(start, -1, selector);
    const rule = styles.slice(start, styles.indexOf('\n  }', start));
    assert.match(rule, /border-radius: var\(--squircle-radius,/);
    assert.match(rule, /border-radius: calc\([^;]*var\(--limi-squircle-scale\)/);
    assert.match(rule, /corner-shape: squircle;/);
  }
  assert.doesNotMatch(styles, /\.(?:filter-field|filter-control|limi-select-trigger|limi-tags|limi-sender)\b[^{}]*\{[^{}]*corner-shape: round;/);
  const stroke = styles.split('.filter-field, .limi-select-trigger, .limi-tags, .limi-sender {')[1].split('\n  }')[0];
  assert.doesNotMatch(stroke, /border-shape|--limi-curve-|outline:/);
  assert.match(styles, /--limi-field-stroke-width: 1px;/);
  assert.match(styles, /--limi-field-stroke-mix: 62%;/);
  assert.match(stroke, /border: var\(--limi-field-border-width\) solid var\(--limi-field-line\);/);
  assert.match(stroke, /--limi-field-border-width: var\(--limi-control-border-width\);/);
  assert.match(stroke, /@media \(forced-colors: none\) and \(prefers-contrast: no-preference\) \{\s*--limi-field-border-width: 0px;/);
  assert.match(stroke, /box-shadow: inset 0 0 0 var\(--limi-field-stroke-width\) color-mix\(in srgb, var\(--limi-field-line\) var\(--limi-field-stroke-mix\), var\(--limi-surface\)\);/);
  assert.match(stroke, /--limi-field-gap: calc\(var\(--limi-control-border-width\) - var\(--limi-field-border-width\)\);/);
  assert.match(styles, /padding: calc\(var\(--limi-space-3\) \+ 1px - var\(--limi-field-border-width\)\);/);
  assert.match(styles, /padding-block: calc\(var\(--limi-space-2\) \+ 1px - var\(--limi-field-border-width\)\);/);
  assert.match(styles, /padding-inline-start: calc\(2\.25rem \+ var\(--limi-field-gap\)\);/);
});

test('文本输入聚焦时只改变内描边颜色，标签与消息输入框不叠加外圈', () => {
  const styles = read('package/styles.css');
  for (const selector of ['.filter-field:where(:focus)', '.limi-tags:focus-within', '.limi-sender:focus-within']) {
    const start = styles.indexOf(selector + ' {');
    assert.notEqual(start, -1, selector);
    const rule = styles.slice(start, styles.indexOf('}', start));
    assert.match(rule, /(?:--filter-line|--limi-field-line): var\(--limi-highlight\)/);
    assert.doesNotMatch(rule, /box-shadow:|outline: (?!none)|corner-shape:|border-radius:|border-width:/);
  }
  assert.match(styles, /\.filter-field:where\(\[aria-invalid="true"\]:focus\) \{\s*--filter-line: var\(--limi-error-600\)/);
});

test('表格使用独立的 12px 圆角，保留横向滚动且默认无投影', () => {
  const styles = read('package/styles.css');
  assert.match(styles, /--limi-radius-table: 12px;/);
  assert.match(styles, /--limi-radius-card: 18px;/);
  const rule = styles.match(/^  \.limi-table-wrap \{([^}]+)\}/m)?.[1];
  assert.ok(rule);
  assert.match(rule, /--squircle-radius: var\(--limi-radius-table\)/);
  assert.match(rule, /box-shadow: var\(--limi-shadow-none\)/);
  assert.match(rule, /overflow-x: auto/);
  const html = render(h(ui.Table, { 'aria-label': '列表', wrapperClassName: 'compact' }));
  assert.match(html, /class="limi-table-wrap compact"><table aria-label="列表"/);
});

test('五档投影可独立引用，深色主题覆盖四档外投影，组件和规范共用变量', () => {
  const tokens = read('package/tokens.css');
  const styles = read('package/styles.css');
  const guide = read('package/README.md');
  const light = tokens.match(/:root\s*\{([^}]+)\}/)?.[1];
  const dark = tokens.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1];
  assert.ok(light && dark);
  for (const level of ['none', 'control', 'raised', 'floating', 'modal']) {
    const name = '--limi-shadow-' + level;
    assert.ok(light.includes(name + ': '), name);
    if (level !== 'none') assert.ok(dark.includes(name + ': '), name);
    assert.ok(guide.includes(name) && styles.includes('var(' + name + ')'), name);
  }
  assert.match(light, /--limi-shadow-none: none;/);
  assert.match(styles, /\.limi-toast \{[^}]*box-shadow: var\(--limi-shadow-floating\)/);
  assert.match(styles, /\.limi-dialog \{[^}]*box-shadow: var\(--limi-shadow-modal\)/);
  assert.ok(read('index.html').includes('tokens/shadows'));
});

test('思考步骤使用小于回复正文的辅助字阶，保留原有点击高度', () => {
  const css = read('package/styles.css');
  const tokens = read('package/tokens.css');
  const size = role => Number(tokens.match(new RegExp('--limi-text-' + role + ': ([0-9.]+)rem'))?.[1]);
  assert.ok(size('caption') < size('body'));
  assert.match(css, /\.limi-stream,[^{}]*\{[^{}]*font: 400 var\(--limi-text-body\)/);
  assert.match(css, /\.limi-thought-chain\s*\{[^{}]*font: var\(--limi-font-caption\)/);
  assert.match(css, /\.limi-thought-chain > li > \.limi-ai-head > \.limi-ai-title\s*\{[^{}]*font-weight: inherit/);
  assert.match(css, /\.limi-ai-head\s*\{[^{}]*min-height: var\(--limi-height-sm\)/);
});

test('图文行在常态预留两侧空间，文件打开按钮不会被公共样式清空内边距', () => {
  const css = read('package/styles.css');
  const tokens = read('package/tokens.css');
  assert.match(tokens, /--limi-row-inset: var\(--limi-space-3\)/);
  assert.match(tokens, /--limi-row-inset-sm: var\(--limi-space-2\)/);
  assert.match(css, /\.limi-file-main\s*\{[^{}]*padding: var\(--limi-space-2\) var\(--limi-row-inset\);/);
  assert.doesNotMatch(css, /\.limi-file-main\s*(?:,[^{}]*)?\{[^{}]*\bpadding(?:-inline)?: 0\s*;/);
  assert.match(css, /\.limi-file-card:has\(> button\.limi-file-main\):hover\s*\{[^{}]*box-shadow: var\(--limi-shadow-raised\)/);
  assert.doesNotMatch(css, /button\.limi-file-main:hover\s*\{[^{}]*background/);
  assert.match(css, /\.limi-ai-head\s*\{[^{}]*padding: [^;]*var\(--limi-row-inset-sm\);/);
  assert.match(css, /inset-inline-start: calc\(var\(--limi-row-inset-sm\) \+ var\(--ai-mark-size\) \/ 2\)/);
  for (const [, selector, declarations] of css.matchAll(/([^{}]*:hover\b[^{}]*)\{([^{}]*)\}/g)) {
    assert.doesNotMatch(declarations, /\b(?:padding|margin|gap)(?:-[\w-]+)?\s*:/, selector.trim());
  }
});

test('离线示例包含同一份可安装包，没有远程脚本和样式依赖', () => {
  const html = read('index.html');
  const { name, displayName, version, description } = JSON.parse(read('package/package.json'));
  assert.equal(displayName, 'LimiUI');
  assert.equal(name, 'limiui');
  assert.ok(html.includes(`<title>${displayName} — ${description}</title>`));
  const filename = `${name}-${version}.tgz`;
  const guide = read('package/README.md');
  assert.ok(guide.includes(`npm install ./${filename}`));
  assert.ok(guide.includes(`from '${name}'`));
  const archive = file(filename);
  assert.ok(html.includes(archive.toString('base64')));
  assert.doesNotMatch(html, /<script\s+src=|<link\s+rel="stylesheet"/);
  assert.ok(html.includes(read('package/styles.css')));
});
