import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Citation, CodeBlock, Markdown, Sources, StreamingText } from '../../build/ui/package/index.js';

const item = { id: 'motion', title: '动效规范', description: '时长与曲线', href: 'https://example.org/ui' };

test('流式回答保留已收到的文本和换行，只有生成时显示光标', () => {
  const text = '开始\n<script>1</script>';
  const active = render(h(StreamingText, { text, streaming: true }));
  assert.ok(active.includes('开始\n&lt;script&gt;1&lt;/script&gt;'));
  assert.match(active, /aria-busy="true"/);
  assert.match(active, /limi-stream-caret/);
  assert.doesNotMatch(render(h(StreamingText, { text })), /limi-stream-caret/);
});

test('Markdown 解析标题、列表、引用、行内样式和链接，保留未完成的围栏代码', () => {
  const text = ['## 总结', '- **结论** 和 *建议*', '- `示例`', '3. 下一步', '> [详情](/help)',
    '~~~ts', '  const x = "<img>";', '  alert(x)'].join('\r\n');
  const html = render(h(Markdown, { streaming: true }, text));
  assert.match(html, /aria-busy="true"/);
  assert.ok(html.includes('<h2>总结</h2><ul><li><strong>结论</strong> 和 <em>建议</em></li><li><code>示例</code></li></ul>'));
  assert.ok(html.includes('<ol start="3"><li>下一步</li></ol>'));
  assert.ok(html.includes('<blockquote><a href="/help"'));
  assert.ok(html.includes('<code>  const x = &quot;&lt;img&gt;&quot;;\n  alert(x)</code>'));
  assert.ok(render(h(Markdown, null, text + '\n~~~\n完成')).endsWith('<p>完成</p></div>'));
});

test('代码和原始 HTML 按文字显示，空代码禁用复制', () => {
  const code = '<img src=x onerror=alert(1)><svg onload=alert(2)>';
  for (const html of [render(h(Markdown, null, code)), render(h(CodeBlock, { code }))]) {
    assert.ok(html.includes('&lt;img'));
    assert.doesNotMatch(html, /<img|<svg onload/);
  }
  assert.match(render(h(CodeBlock, { code: '' })), /<button[^>]*disabled=""/);
});

test('引用、来源和 Markdown 共用链接规则，拒绝危险协议与含凭据的地址', () => {
  function outputs(href) {
    return [
      render(h(Citation, { ...item, href, index: 1 })),
      render(h(Sources, { items: [{ ...item, href }] })),
      render(h(Markdown, null, '[动效规范](' + href + ')')),
    ];
  }
  for (const href of ['javascript:alert(1)', 'JaVaScript:1', 'data:text/html,x', 'file:///tmp',
    'https://a:b@example.org', '//example.org', '/\\example.org', 'java\nscript:1', 'https://']) {
    for (const html of outputs(href)) {
      assert.doesNotMatch(html, /href=/, href);
      assert.ok(html.includes('动效规范'));
    }
  }
  for (const html of outputs(item.href)) {
    assert.ok(html.includes('href="' + item.href + '"'));
    assert.match(html, /target="_blank" rel="noopener noreferrer"/);
  }
  for (const html of outputs('#motion')) assert.ok(html.includes('href="#motion"'));
});

test('来源与引用折叠时移出键盘顺序，外部选择回调优先于链接', () => {
  assert.equal(render(h(Sources, { items: [] })), '');
  const list = render(h(Sources, { items: [item], defaultOpen: false, onSelect() {} }));
  const citation = render(h(Citation, { ...item, index: 2, onSelect() {} }));
  assert.ok(citation.includes('aria-label="来源 2 · 动效规范"'));
  for (const html of [list, citation]) {
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /tabindex="-1"/i);
    assert.doesNotMatch(html, /href=/);
    assert.ok(html.includes('时长与曲线'));
  }
});
