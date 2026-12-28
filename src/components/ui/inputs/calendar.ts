// 从设备取得当地的年月日。日历运算统一在 UTC 零点进行，避免夏令时和时区改变日期。
export function dateAt(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

export function localDay(now = new Date()) {
  return dateAt(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseDay(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return;
  const date = new Date(value + 'T00:00:00Z');
  if (Number.isFinite(+date) && date.toISOString().startsWith(value)) return date;
}

export function dayLabel(date: Date, english = false) {
  if (english) return date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  return date.getUTCFullYear() + ' 年 ' + (date.getUTCMonth() + 1) + ' 月 ' + date.getUTCDate() + ' 日';
}

export function shiftDays(date: Date, days: number) {
  return dateAt(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
}

export function shiftMonths(date: Date, months: number) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const last = dateAt(year, month + 1, 0).getUTCDate();
  return dateAt(year, month, Math.min(date.getUTCDate(), last));
}

export type View = 'day' | 'month' | 'year';
export const weekdays = ['一', '二', '三', '四', '五', '六', '日'];

export function calendar(cursor: Date, view: View, english = false) {
  const year = cursor.getUTCFullYear();
  const month = cursor.getUTCMonth();
  const first = dateAt(year, month, 1);
  const weekStart = shiftDays(first, -((first.getUTCDay() + 6) % 7));
  const startYear = year - (year - 1) % 12;
  const days = view === 'day';
  const months = view === 'month';
  const columns = days ? 7 : 4;
  const title = days ? (english ? cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : year + ' 年 ' + (month + 1) + ' 月')
    : months ? String(year) + (english ? '' : ' 年') : startYear + ' – ' + Math.min(startYear + 11, 9999);

  function unit(date: Date) {
    if (days) return +date;
    return months ? date.getUTCFullYear() * 12 + date.getUTCMonth() : date.getUTCFullYear();
  }

  function page(step: number) {
    return shiftMonths(cursor, step * (days ? 1 : months ? 12 : 144));
  }

  function period(date: Date) {
    const y = date.getUTCFullYear();
    if (days) return y * 12 + date.getUTCMonth();
    return months ? y : Math.floor((y - 1) / 12);
  }

  function move(step: number) {
    return days ? shiftDays(cursor, step) : shiftMonths(cursor, months ? step : step * 12);
  }

  const cells = Array.from({ length: days ? 42 : 12 }, (_, i) => {
    const date = days ? shiftDays(weekStart, i) : move(months ? i - month : startYear + i - year);
    const label = days ? date.getUTCDate() : months ? (english ? date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) : (i + 1) + ' 月') : date.getUTCFullYear();
    return { date, label, adjacent: days && date.getUTCMonth() !== month };
  });
  return { title, columns, cells, unit, page, period, move };
}
