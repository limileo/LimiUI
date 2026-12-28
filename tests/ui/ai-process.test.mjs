import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Thinking, ThoughtChain, ToolCall, ToolApproval } from '../../build/ui/package/index.js';

function checkReadout(html, digits) {
  const cells = html.match(/class="limi-ai-time-value" dir="ltr">(.+?)<\/span> 秒<\/span>/)?.[1];
  assert.ok(cells);
  assert.equal(cells.replace(/<[^>]+>/g, ''), digits);
  assert.equal(cells.match(/<span\b/g)?.length, Math.max(5, digits.length));
  return cells;
}

test('思考中只在运行时显示动态标记，无摘要时不生成多余按钮', () => {
  const running = render(h(Thinking));
  assert.match(running, /role="status"[^>]*>思考中/);
  assert.match(running, /limi-ai-spark/);
  assert.doesNotMatch(running, /<button|aria-expanded/);
  for (const [status, text] of Object.entries({ pending: '等待中', success: '已完成思考', error: '思考失败', stopped: '已停止' })) {
    const html = render(h(Thinking, { status, duration: 0 }));
    assert.ok(html.includes(text));
    checkReadout(html, '0.0');
    assert.doesNotMatch(html, /limi-ai-spark/);
  }
});

test('思考计时从 0.0 秒开始，读数变化不改变按钮名称或进入状态播报', () => {
  const html = render(h(Thinking, null, '摘要'));
  assert.match(html, /<button[^>]*aria-label="思考中"[^>]*><\/button>.*role="timer"/);
  assert.match(html, /role="status"[^>]*>思考中<\/span>.*role="timer" aria-live="off" aria-label="0\.0 秒".*limi-ai-chevron/);
  checkReadout(html, '0.0');
  assert.doesNotMatch(html, /data-from=/);
  for (const status of ['pending', 'success', 'stopped', 'error']) {
    assert.doesNotMatch(render(h(Thinking, { status })), /role="timer"|秒/);
  }
});

test('外部耗时优先于自动计时，整秒保留小数位，已有小数精度不丢失', () => {
  for (const [duration, expected] of [[0, '0.0'], [0.1, '0.1'], [9.9, '9.9'], [10, '10.0'], [12.36, '12.36'], [1234.56, '1234.56']]) {
    const html = render(h(Thinking, { duration }));
    checkReadout(html, expected);
    assert.doesNotMatch(html, /role="timer"/);
  }
});

test('受控读秒和停止后的耗时共用等宽数值区，单位保留正文字体', () => {
  for (const status of ['running', 'stopped', 'success', 'error']) {
    for (const duration of [1.1, 1.7, 1.8, 9.9, 10, 99.9, 100]) {
      const digits = duration.toFixed(1);
      const html = render(h(Thinking, { status, duration }, '摘要'));
      const cells = checkReadout(html, digits);
      assert.match(cells, /^(?:<span>\d?<\/span>){3}<span class="limi-ai-time-point">\.<\/span><span>\d<\/span>$/);
      assert.ok(html.includes(` ${digits} 秒"`));
    }
  }
});

test('关闭计时或传入无效耗时时，不显示读数', () => {
  for (const props of [{ showDuration: false }, { duration: 3.2, showDuration: false },
    { duration: -1 }, { duration: NaN }, { duration: Infinity }]) {
    assert.doesNotMatch(render(h(Thinking, props)), /role="timer"|秒/);
  }
});

test('思考、链路和工具调用共用四点聚合的运行图标，只有运行中的步骤播放', () => {
  const chain = render(h(ThoughtChain, { items: [
    { id: 'a', status: 'success', title: '检索' },
    { id: 'b', status: 'running', title: '分析' },
    { id: 'c', status: 'pending', title: '撰写' },
  ] }));
  for (const html of [render(h(Thinking)), chain, render(h(ToolCall, { name: '检索', status: 'running' }))]) {
    assert.equal(html.match(/class="limi-ai-spark"/g)?.length, 1);
    const mark = html.match(/<svg[^>]*class="limi-ai-mark"[^>]*><g class="limi-ai-spark".*?<\/svg>/)?.[0];
    assert.ok(mark);
    assert.match(mark, /aria-hidden="true"/);
    const grid = Number(mark.match(/width="(\d+)"/)[1]) / Number(mark.match(/viewBox="0 0 (\d+)/)[1]);
    const dots = [...mark.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)];
    assert.equal(dots.length, 4);
    for (const dot of dots) {
      const [x, y, r] = dot.slice(1).map(Number);
      assert.equal(2 * r * grid, 5);
      for (const center of [x, y]) {
        assert.equal((center - r) * grid, 3);
        assert.equal((center + r) * grid, 8);
      }
    }
    assert.deepEqual([...mark.matchAll(/rotate\((\d+) 12 12\)/g)].map(m => Number(m[1])), [0, 90, 180, 270]);
  }
});

test('思考摘要控件关联面板，受控状态优先于默认展开状态', () => {
  const html = render(h(Thinking, { label: '整理中', duration: 3.2, defaultOpen: true, open: false }, '进度摘要'));
  assert.match(html, /整理中/);
  assert.match(html, /3\.2 秒/);
  assert.match(html, /type="button"[^>]*aria-expanded="false"/);
  assert.match(html, /aria-label="整理中 3.2 秒"/);
  assert.match(render(h(Thinking, null, '摘要')), /aria-label="思考中"/);
  const id = html.match(/aria-controls="([^"]+)"/)[1];
  assert.ok(html.includes('id="' + id + '"'));
  assert.match(html, /aria-hidden="true".*进度摘要/);
});

test('思考链路保留独立节点与展开状态，仅可重试失败的步骤', () => {
  const items = [
    { id: 'a', title: '查找', status: 'success', content: '找到三份' },
    { id: 'b', title: '读取', status: 'error', content: '连接超时', description: '稍后再试' },
    { id: 'c', title: '汇总', status: 'pending' },
  ];
  const html = render(h(ThoughtChain, { items, defaultOpenIds: ['a'], openIds: ['b'], onRetry() {} }));
  assert.match(html, /aria-label="思考链路"/);
  assert.deepEqual([...html.matchAll(/aria-expanded="(\w+)"/g)].map(m => m[1]), ['false', 'true']);
  assert.equal(new Set([...html.matchAll(/aria-controls="([^"]+)"/g)].map(m => m[1])).size, 2);
  assert.match(html, /稍后再试/);
  assert.deepEqual(html.match(/aria-label="重试 [^"]+"/g), ['aria-label="重试 读取"']);
  const noRetry = render(h(ThoughtChain, { items, defaultOpenIds: ['a', 'b'] }));
  assert.doesNotMatch(noRetry, /重试/);
  assert.equal(noRetry.match(/aria-expanded="true"/g).length, 2);
});

test('工具输入输出仅显示文本，缺少详情时无需折叠', () => {
  const call = props => render(h(ToolCall, { name: 'search', status: 'success', ...props }));
  const html = call({ input: '<img>', output: '<script>1</script>', defaultOpen: true, onRetry() {} });
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /&lt;img&gt;/);
  assert.match(html, /&lt;script&gt;1&lt;\/script&gt;/);
  assert.doesNotMatch(html, /重试/);
  assert.doesNotMatch(call({}), /<button/);
  assert.match(call({ status: 'error', onRetry() {} }), /aria-label="重试 search"/);
});

test('工具授权仅在等待时显示操作，嵌入表单不会触发提交', () => {
  const approval = status => render(h(ToolApproval, { title: '读取记录', status, onApprove() {}, onReject() {} }));
  const pending = approval();
  assert.equal(pending.match(/type="button"/g).length, 2);
  assert.match(pending, /拒绝.*允许一次/);
  for (const [state, text] of [['approved', '已允许本次调用'], ['rejected', '已拒绝本次调用']]) {
    assert.ok(approval(state).includes(text));
    assert.doesNotMatch(approval(state), /<button/);
  }
});
