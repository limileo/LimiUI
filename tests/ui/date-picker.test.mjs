import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DatePicker } from '../../build/ui/package/index.js';

await build({
  entryPoints: ['src/components/ui/inputs/calendar.ts'],
  outfile: 'build/ui/types/test-calendar.mjs', format: 'esm',
});
const { calendar, parseDay, localDay, shiftMonths, shiftDays } = await import('../../build/ui/types/test-calendar.mjs');
const render = props => renderToStaticMarkup(createElement(DatePicker, props));

test('日期选择器只展示自绘触发器，表单值保留日期格式和前导零', () => {
  const html = render({ id: 'launch', name: 'date', 'aria-label': '上线日期', defaultValue: '2028-02-09', required: true });
  const id = html.match(/aria-controls="([^"]+)"/)[1];
  assert.ok(html.includes('id="' + id + '" role="dialog"'));
  assert.match(html, /aria-haspopup="dialog".*aria-expanded="false"/);
  assert.match(html, /aria-label="上线日期 2028 年 2 月 9 日"/);
  assert.match(render({ 'aria-label': '发布日期', placeholder: '选择发布日期' }), /aria-label="选择发布日期"/);
  const labelled = render({ 'aria-labelledby': 'date-title', 'aria-describedby': 'date-help' });
  const valueId = labelled.match(/aria-controls="([^"]+)"/)[1] + '-value';
  assert.ok(labelled.includes('aria-labelledby="date-title ' + valueId + '"'));
  assert.ok(labelled.includes('aria-describedby="date-help"'));
  const field = html.match(/<input[^>]*>/)[0];
  assert.match(field, /name="date"/);
  assert.match(field, /required=""/);
  assert.match(field, /value="2028-02-09"/);
  assert.doesNotMatch(html, /type="date"|<select/);
  assert.match(render({ value: '', placeholder: '安排访谈', disabled: true }), /<button[^>]*disabled="".*安排访谈.*<input[^>]*disabled=""/);
});

test('无效日期和越界日期不提交，最早和最晚日期都可选', () => {
  const limits = { min: '2028-02-29', max: '2028-03-02' };
  for (const value of [limits.min, '2028-03-01', limits.max]) {
    assert.ok(render({ ...limits, value }).includes('value="' + value + '"'));
  }
  for (const value of ['2028-02-28', '2028-03-03', '2028-02-30', '2028-2-29', '2028-03-01T00:00:00Z']) {
    assert.match(render({ ...limits, value }), /选择日期.*value=""/);
  }
  assert.match(render({ min: limits.max, max: limits.min }), /<button[^>]*disabled=""/);
  assert.equal(parseDay('0000-01-01'), undefined);
  assert.equal(parseDay('1900-02-29'), undefined);
  assert.equal(parseDay('2028-13-01'), undefined);
});

test('以本机日历为准，跨月和跨年的结果落在目标月有效日期内', () => {
  assert.deepEqual(localDay(new Date(2026, 0, 1, 0, 5)), parseDay('2026-01-01'));
  assert.deepEqual(localDay(new Date(2026, 11, 31, 23, 55)), parseDay('2026-12-31'));
  assert.deepEqual(shiftDays(parseDay('2026-12-31'), 1), parseDay('2027-01-01'));
  assert.deepEqual(shiftMonths(parseDay('2028-01-31'), 1), parseDay('2028-02-29'));
  assert.deepEqual(shiftMonths(parseDay('2028-02-29'), -12), parseDay('2027-02-28'));
  assert.deepEqual(shiftMonths(parseDay('0100-01-31'), -1), parseDay('0099-12-31'));
});

test('日历固定六周，周一开始，翻月、切换年月和边界定位一致', () => {
  const leap = parseDay('2028-02-29');
  const days = calendar(leap, 'day');
  assert.equal(days.cells.length, 42);
  assert.deepEqual(days.cells[0].date, parseDay('2028-01-31'));
  assert.equal(days.cells.filter(c => !c.adjacent).length, 29);
  assert.deepEqual(days.move(1), parseDay('2028-03-01'));
  assert.deepEqual(days.page(-1), parseDay('2028-01-29'));
  const months = calendar(leap, 'month');
  assert.equal(months.cells.length, 12);
  assert.deepEqual(months.page(1), parseDay('2029-02-28'));
  const years = calendar(leap, 'year');
  assert.equal(years.cells.length, 12);
  assert.equal(years.period(years.page(1)), years.period(leap) + 1);
  assert.equal(years.cells.filter(c => years.unit(c.date) === years.unit(leap)).length, 1);
});
