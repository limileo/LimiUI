// This entry runs only in the opaque-origin sandbox. No application state is shared.
import * as React from 'react';
import * as JSXRuntime from 'react/jsx-runtime';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { transform } from 'sucrase';
import * as ui from '@/components/ui';
import * as icons from '@/components/ui/icons';
import * as blocks from '@/components/ui/blocks';

declare const UI_AVATAR_PHOTO: string;
const modules: Record<string, unknown> = {
  react: React, 'react/jsx-runtime': JSXRuntime, limiui: ui,
  'limiui/icons': icons, 'limiui/blocks': blocks,
  'limiui/styles.css': {}, 'limiui/blocks.css': {}, 'limiui/tokens.css': {},
};

type Request = { id: number; code: string; locale: ui.LimiLocale; dark: boolean };
const container = document.getElementById('example')!;

function start(port: MessagePort) {
  let root: ReturnType<typeof createRoot> | undefined;
  let active = 0;
  function report(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    port.postMessage({ id: active, error: message.slice(0, 1200) || 'Error' });
  }
  window.addEventListener('error', event => {
    event.preventDefault();
    report(event.error ?? event.message);
  });
  window.addEventListener('unhandledrejection', event => {
    event.preventDefault();
    report(event.reason);
  });

  port.onmessage = ({ data }: MessageEvent<Request>) => {
    const { code, id, locale, dark } = data;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.lang = locale;
    if (id === active) return;
    active = id;
    const en = locale === 'en-US';
    try {
      const load = (name: string) => {
        if (Object.hasOwn(modules, name)) return modules[name];
        throw Error((en ? 'Unsupported import · ' : '暂不支持导入 · ') + name);
      };
      const result = transform(code.replaceAll('/images/users/limi-avatar.png', UI_AVATAR_PHOTO), {
        transforms: ['typescript', 'jsx', 'imports'], jsxRuntime: 'automatic',
        production: true, filePath: 'App.tsx',
      });
      const exports: { default?: React.ComponentType } = {};
      const run = new Function('require', 'exports', 'module', result.code + '\n//# sourceURL=App.tsx');
      run(load, exports, { exports });
      const Demo = exports.default;
      if (!Demo) throw Error(en ? 'Export a default React component.' : '请用 export default 导出 React 组件。');
      root?.unmount();
      container.replaceChildren();
      let failed = false;
      root = createRoot(container, { onUncaughtError(error) { failed = true; report(error); } });
      flushSync(() => root!.render(<ui.LimiProvider locale={locale}><Demo /></ui.LimiProvider>));
      if (!failed) port.postMessage({ id, error: '' });
    } catch (error) {
      report(error);
    }
  };
  port.postMessage({ ready: true });
}

// Only the embedding page may connect, once. Never evaluate a URL or persisted draft.
if (window.parent !== window && window.origin === 'null') {
  window.addEventListener('message', function connect(event) {
    if (event.source !== window.parent || event.data !== 'limi:connect' || !event.ports[0]) return;
    window.removeEventListener('message', connect);
    start(event.ports[0]);
  });
}
