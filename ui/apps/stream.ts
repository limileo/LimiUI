import { isEnglish, siteText } from '../language';
import { useEffect, useState } from 'react';
import { localEvents, type RequestData, type ResultEvent } from './engine';

// 仅用于消息、会话和版本的界面标识。服务端授权凭据独立签发。
let sequence = 0;
export const makeId = () => globalThis.crypto?.randomUUID?.() ?? 'local-' + Date.now() + '-' + (++sequence);

export type Service = 'detecting' | 'offline' | 'local' | 'live' | 'unavailable';
export function useService(showcase = false): Service {
  const [mode, setMode] = useState<Service>(showcase ? 'offline' : 'detecting');
  useEffect(() => {
    if (showcase) return;
    if (location.protocol === 'file:' || !['127.0.0.1', 'localhost'].includes(location.hostname)) {
      setMode('offline');
      return;
    }
    const controller = new AbortController();
    fetch('/api/config', { signal: controller.signal, cache: 'no-store' }).then(async res => {
      if (!res.ok || !res.headers.get('Content-Type')?.includes('application/json')) {
        setMode('offline');
        return;
      }
      const config = await res.json();
      // The sample server has Chinese fixtures. English previews use the same local engine in the browser.
      setMode(config.connected ? 'live' : isEnglish ? 'offline' : 'local');
    }).catch(() => { if (!controller.signal.aborted) setMode('unavailable'); });
    return () => controller.abort();
  }, [showcase]);
  return mode;
}
export const serviceLabel = { detecting: siteText("连接中", "Connecting"), offline: siteText("离线演示", "Offline demo"), local: siteText("本地演示", "Local demo"), live: siteText("外部模型", "External model"), unavailable: siteText("服务未连接", "Disconnected") };

export async function* stream(input: RequestData, service: Service, signal: AbortSignal): AsyncGenerator<ResultEvent> {
  if (service === 'offline') {
    yield* localEvents(input, signal);
    return;
  }
  if (service !== 'live' && service !== 'local') throw Error(siteText("服务尚未就绪，请检查连接。", "Service unavailable. Check the connection."));
  async function send(path: string, payload: unknown) {
    const res = await fetch('/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal, redirect: 'error' });
    if (res.status === 403) throw Error(siteText("确认已失效，请重新授权。", "Approval expired. Allow access again."));
    if (res.status === 413) throw Error(siteText("资料过长，请缩短后重试。", "Shorten the content and retry."));
    if (!res.ok) throw Error(siteText("服务暂时不可用，请稍后重试。", "Service unavailable. Try again later."));
    return res;
  }
  let ticket: string | undefined;
  if (input.mode === 'research') {
    const grant = await send('approve', { question: input.question, mode: 'research', approved: true,
      docs: input.docs.map(({ id, title }) => ({ id, title })) });
    ticket = (await grant.json()).ticket;
  }
  const res = await send('chat', { ...input, ticket });
  if (!res.body) throw Error(siteText("服务没有返回内容。", "Empty response."));
  const reader = res.body.getReader();
  let buffer = '';
  const utf8 = new TextDecoder();
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) throw Error(siteText("连接已断开，已保留收到的回答。", "Connection lost. Your partial response was saved."));
      buffer += utf8.decode(part.value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line) continue;
        const event = JSON.parse(line) as ResultEvent;
        if (event.type === 'error') throw Error(event.value === '生成中断，请检查服务后重试。'
          ? siteText(event.value, 'Response interrupted. Check the service and try again.') : event.value);
        yield event;
        if (event.type === 'done') return;
      }
    }
  } finally { await reader.cancel().catch(() => undefined); }
}

export function exportText(filename: string, value: string, type = 'text/markdown') {
  const url = URL.createObjectURL(new Blob([value], { type: type + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function stored<T>(name: string, fallback: T, accepts: (value: T) => boolean): T {
  try {
    const value = JSON.parse(localStorage.getItem('limiui:' + name) || 'null');
    if (value != null && accepts(value)) return value;
  } catch { /* 损坏记录或浏览器禁用本地存储时使用初始数据。 */ }
  return fallback;
}
export function persist(name: string, value: unknown) {
  try { localStorage.setItem('limiui:' + name, JSON.stringify(value)); return true; }
  catch { return false; }
}
