import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';
import { Icon, iconNames, FileIcon, fileIconNames, getFileIconName } from '../../build/ui/package/icons.js';
import { Attachments, FileCard, SuggestionBanner } from '../../build/ui/package/index.js';
import { FileQueue } from '../../build/ui/package/blocks.js';
import { findIcons, iconGroups, iconSource } from '../../build/ui/types/public.mjs';

const render = (name, props) => renderToStaticMarkup(createElement(Icon, { name, ...props }));

test('建议使用折角便签，采纳后改用对勾，旧名不再出现在图标目录里', () => {
  assert.deepEqual(findIcons('建议便签', 'chat'), ['note']);
  assert.ok(!iconNames.includes('sparkles'));
  assert.equal(render('sparkles', { animated: true }), render('note', { animated: true }));
  for (const [applied, name] of [[false, 'note'], [true, 'check']]) {
    const html = renderToStaticMarkup(createElement(SuggestionBanner, {
      title: '将这行笔记转为待办', applied, onApply() {}, onUndo() {}, onDismiss() {},
    }));
    assert.ok(html.includes(render(name, { size: 17, className: 'limi-hint-mark' })));
  }
});

test('图标分类覆盖全部 91 枚图标，保留已有名称，支持跨组中英文搜索', () => {
  const groups = Object.values(iconGroups);
  assert.deepEqual(groups.map(([, names]) => names.length), [15, 15, 15, 16, 15, 15]);
  assert.deepEqual(groups.flatMap(([, names]) => names), iconNames);
  assert.equal(new Set(iconNames).size, 91);
  assert.deepEqual(findIcons('图标库', 'chat'), ['shapes']);
  for (const name of ['picture', 'chat', 'motion', 'search', 'grid', 'list', 'layers', 'book', 'palette', 'down',
    'arrow', 'right', 'reset', 'moon', 'sun', 'download', 'code', 'copy', 'check', 'close']) {
    assert.ok(iconNames.includes(name), name);
  }
  assert.deepEqual(findIcons('下载', 'chat'), ['download']);
  assert.deepEqual(findIcons(' SEND  ', 'files'), ['send']);
  assert.deepEqual(findIcons('  ', 'layout'), iconGroups.layout[1]);
  assert.deepEqual(findIcons('找不到这个图标', 'edit'), []);
  assert.deepEqual(findIcons(' .DOCX ', 'chat'), ['file-doc']);
  assert.deepEqual(findIcons('xlsx', 'chat'), ['file-xls']);
  assert.deepEqual(findIcons('压缩包', 'layout'), ['file-zip']);
});

test('文件图标按扩展名、MIME 和通用图标依次匹配，支持多段后缀和无后缀文件', () => {
  const samples = ['说明.V2.PDF', '简报.docx', '统计.xlsx', '发布.key', '内容.txt', '帮助.md',
    '条目.csv', '记录.jsonl', '输入.tsx', '资料.tar.gz', '照片.webp', '录音.m4a', '片段.mov', '海报.psd', '产品.unknown'];
  assert.deepEqual(samples.map(name => getFileIconName(name)), fileIconNames);
  assert.equal(getFileIconName('照片.PNG', 'application/pdf'), 'file-img');
  assert.equal(getFileIconName('照片', 'IMAGE/JPEG'), 'file-img');
  assert.equal(getFileIconName('稿件.bin', ' application/pdf; charset=utf-8'), 'file-pdf');
  assert.equal(getFileIconName('unknown', 'application/octet-stream'), 'file-other');
  assert.equal(getFileIconName('folder.pdf/.txt'), 'file-other');
  assert.equal(getFileIconName('file.constructor'), 'file-other');
  assert.equal(getFileIconName('数据', 'text/csv'), 'file-csv');
  assert.equal(getFileIconName('设计', 'image/vnd.adobe.photoshop'), 'file-art');
});

test('附件、文件卡片和队列使用同一格式图标，装饰图标不重复朗读文件名', () => {
  const entry = { name: '访谈', type: 'audio/mpeg', size: 256 };
  const view = (component, props) => renderToStaticMarkup(createElement(component, props));
  assert.equal(view(FileIcon, { fileName: entry.name, mimeType: entry.type }), render('file-audio', {size: 22}));
  assert.ok(view(Attachments, { items: [entry] }).includes(render('file-audio', {size: 22})));
  assert.ok(view(FileCard, { name: entry.name, mimeType: entry.type }).includes(render('file-audio', {size: 24})));
  for (const state of ['waiting', 'uploading', 'error', 'ready']) {
    const queue = view(FileQueue, { items: [{ ...entry, id: 'a', state }] });
    assert.ok(queue.includes(render('file-audio', {size: 24})));
  }
});

test('每一枚图标都有可动部件，静止时与静态稿路径相同，尺寸和读屏语义独立可调', () => {
  const shapes = new Set();
  for (const name of iconNames) {
    const still = render(name);
    const moving = render(name, { animated: true });
    assert.match(still, /aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"/);
    assert.match(still, /stroke="currentColor" stroke-width="1.7"/);
    assert.match(still, /<(?:path|rect|circle|ellipse) /);
    assert.doesNotMatch(still, /<g |<style|data-limi-icon|--limi-icon-to/);
    assert.ok(moving.includes('data-limi-icon="' + name + '"'));
    assert.match(moving, /<g style="--limi-icon-to:(?:translate|rotate|scale)/);
    assert.equal(moving.replace(/ data-limi-icon="[^"]+"|<g [^>]+>|<\/g>/g, ''), still, name);
    shapes.add(still);
  }
  assert.equal(shapes.size, iconNames.length);
  const standalone = render('bot', { label: '智能助手', size: 24 });
  assert.match(standalone, /role="img" aria-label="智能助手"/);
  assert.match(standalone, /width="24" height="24"/);
  assert.doesNotMatch(standalone, /aria-hidden/);
});

test('文档图标压缩包与组件包内的静态、动效 SVG 一致且独立保留纸张色', () => {
  const read = path => readFileSync(new URL('../../build/ui/' + path, import.meta.url));
  const { version, light } = JSON.parse(read('package/tokens.json'));
  const archive = unzipSync(read('limiui-file-icons-' + version + '.zip'));
  assert.equal(Object.keys(archive).filter(file => file.endsWith('.svg')).length, 30);
  for (const name of fileIconNames) {
    for (const animated of [true, false]) {
      const file = name + (animated ? '.motion.svg' : '.svg');
      const svg = strFromU8(archive[file]);
      assert.equal(svg, read('package/file-icons/' + file).toString());
      assert.equal(svg, iconSource(render(name, { size: 24, animated }), token => light[token]));
      assert.match(svg, /fill="#[0-9a-f]{6}"/);
      assert.doesNotMatch(svg, /--limi-file-|<script|@import/);
      assert.equal(svg.includes('<style>'), animated);
    }
  }
});

test('复制的动效 SVG 保留局部变换和无障碍规则，隔离宿主主题，静态稿不附加样式', () => {
  const still = render('download');
  assert.equal(iconSource(still), still);
  const svg = iconSource(render('download', { animated: true }));
  assert.match(svg, /data-limi-export="download"/);
  assert.match(svg, /--limi-icon-to:translateY\(2.5px\)[^>]*><path[^>]*><\/path><\/g><path/);
  assert.match(svg, /<style>.*svg\[data-limi-export\]/);
  for (const rule of ['prefers-reduced-motion:no-preference', ':hover', ':focus-visible', ':disabled', 'data-motion', 'cubic-bezier']) {
    assert.ok(svg.includes(rule), rule);
  }
  assert.doesNotMatch(svg, /data-limi-icon|--limi-time-|--limi-ease-|<script|@import/);
});
