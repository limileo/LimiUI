import type { CSSProperties, ReactNode } from 'react';
import { getFileIconName, type FileIconName } from './file-types';

export { fileIconNames, getFileIconName, type FileIconName } from './file-types';

// 运动坐标和路径共用 24 × 24 画布。静态模式直接输出路径，避免额外的分组和样式。
type Part = (to: string, shape: ReactNode, origin?: string) => ReactNode;
const still: Part = (_, shape) => shape;
const motion: Part = (to, shape, origin = '12px 12px') => (
  <g style={{ '--limi-icon-to': to, transformOrigin: origin } as CSSProperties}>{shape}</g>
);

// 固定纸张和折角，只让内部符号响应悬停。字母也用路径，避免小尺寸下受系统字体影响。
function page(color: string, mark: ReactNode) {
  return (move: Part) => <>
    <path stroke="none" fill={`var(--limi-file-${color}, #64748b)`}
      d="M6 1h7.2a2 2 0 0 1 1.42.59l5.79 5.79A2 2 0 0 1 21 8.8V20a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3Z" />
    <path stroke="none" fill="#000" fillOpacity=".1" d="M14.5 7.5 21 14V8h-5Z" />
    <path stroke="none" fill="#fff" fillOpacity=".52" d="M14 1.17V6a2 2 0 0 0 2 2h4.83a2 2 0 0 0-.42-.62l-5.79-5.79a2 2 0 0 0-.62-.42Z" />
    {move('translateY(-1px)', mark)}
  </>;
}

const documentGlyphs = () => ({
  'file-pdf': page('red', <path stroke="#fff" strokeWidth="1.35" d="M5.9 17.6v-5.2h1.5a1.6 1.6 0 0 1 0 3.2H6m5-3.2v5.2h1.1c3 0 3-5.2 0-5.2Zm5 5.2v-5.2h2.4M16 15h1.9" />),
  'file-doc': page('blue', <path stroke="#fff" strokeWidth="2" d="m7 11 2.3 7 2.7-6.6 2.7 6.6 2.3-7" />),
  'file-xls': page('green', <path stroke="#fff" strokeWidth="2.2" d="m9 11 6 7m0-7-6 7" />),
  'file-ppt': page('orange', <path stroke="#fff" strokeWidth="2.1" d="M9.8 18.4v-8h3a2.45 2.45 0 1 1 0 4.9h-3" />),
  'file-txt': page('slate', <path stroke="#fff" d="M7.5 10.7h9m-9 3.6h9m-9 3.6H13" />),
  'file-md': page('ink', <path stroke="#fff" strokeWidth="1.55" d="M6.2 17.4v-5.8l2.7 3.5 2.7-3.5v5.8m4.6-5.8v5.8m-2.2-2.2 2.2 2.2 2.2-2.2" />),
  'file-csv': page('teal', <path stroke="#fff" strokeWidth="1.4" d="M7 10.5h10v8H7Zm0 4h10m-6-4v8" />),
  'file-json': page('amber', <path stroke="#fff" d="M10 10.3c-2.8 0-.6 4.2-3.5 4.2 2.9 0 .7 4.2 3.5 4.2m4-8.4c2.8 0 .6 4.2 3.5 4.2-2.9 0-.7 4.2-3.5 4.2" />),
  'file-code': page('indigo', <path stroke="#fff" strokeWidth="1.5" d="m8.4 12-2.6 2.6 2.6 2.6m7.2-5.2 2.6 2.6-2.6 2.6M13 10.8l-2 7.6" />),
  'file-zip': page('amber', <path stroke="#fff" strokeWidth="1.6" d="M9 4h1.7m0 2.5h1.7M9 9h1.7m0 2.5h1.7M9 14.5h3.4v2.8a1.7 1.7 0 0 1-3.4 0Z" />),
  'file-img': page('teal', <><circle cx="9" cy="10" r="1.5" fill="#fff" stroke="none" /><path stroke="#fff" d="m6.6 17 3.2-3.2 2.1 2.1 3.3-4.1 2.3 2.9M7 18.6h10" /></>),
  'file-audio': page('pink', <path stroke="#fff" d="M7 13.5v2m2.5-4v6m2.5-8v10m2.5-7v4m2.5-5v6" />),
  'file-video': page('purple', <path fill="#fff" stroke="#fff" strokeWidth="1.5" d="M9.5 10.8 16 14.5l-6.5 3.7Z" />),
  'file-art': page('pink', <path stroke="#fff" strokeWidth="1.45" d="m7.1 19.1 2.1-7.2 4.4-1.1 2.8 2.8-1.1 4.4-8.2 1.1Zm0 0 4.6-4.4M14.9 9.5l2.8 2.8" />),
  'file-other': page('slate', <path stroke="#fff" d="M9.5 12a2.5 2.2 0 1 1 4 1.8c-1 .7-1.5.9-1.5 2M12 19h.01" />),
} satisfies Record<FileIconName, (move: Part) => ReactNode>);

const glyphs = /* @__PURE__ */ Object.assign({
  // AI 对话
  chat: m => <>
    <path d="M7 20l-4 2V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H7Z" />
    {m('scaleX(.68)', <path d="M8 10h8" />, '8px 10px')}
    {m('scaleX(1.6)', <path d="M8 14h5" />, '8px 14px')}
  </>,
  note: m => <>
    <path d="M3 8q0-5 5-5h8q5 0 5 5v5.5c0 1-.35 1.85-1.05 2.55l-3.9 3.9A3.55 3.55 0 0 1 13.5 21H8q-5 0-5-5ZM14 21v-3q0-4 4-4h3" />
    {m('scaleX(.72)', <path d="M7.5 8.5h9" />, '7.5px 8.5px')}
    {m('scaleX(1.36)', <path d="M7.5 12.5h4" />, '7.5px 12.5px')}
  </>,
  bot: m => <>
    <rect x="2.5" y="5" width="19" height="15" rx="6" />
    {m('translate(1.15px,-.4px)', <path fill="currentColor" stroke="none" fillRule="evenodd"
      d="M9 8h6a3.5 3.5 0 0 1 3.5 3.5v2A3.5 3.5 0 0 1 15 17H9a3.5 3.5 0 0 1-3.5-3.5v-2A3.5 3.5 0 0 1 9 8Zm.2 3.5v2a.8.8 0 0 0 1.6 0v-2a.8.8 0 0 0-1.6 0Zm4 0v2a.8.8 0 0 0 1.6 0v-2a.8.8 0 0 0-1.6 0Z" />)}
  </>,
  send: m => m('translate(1.25px,-1.25px) rotate(-5deg)', <path d="m3 10 17-7-6 18-3-8-8-3Zm8 3 9-10" />),
  mic: m => <>
    {m('translateY(-1.2px)', <rect x="9" y="3.5" width="6" height="11" rx="3" />)}
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3m-3 0h6" />
  </>,
  voice: m => <>
    {m('scaleY(2.3)', <path d="M3 10v4m18-4v4" />)}
    {m('scaleY(.48)', <path d="M7.5 5v14m9-13v12" />)}
    {m('scaleY(2)', <path d="M12 7.5v9" />)}
  </>,
  attach: m => m('rotate(-15deg)', <path d="m20.5 11-8.7 8.7a5.6 5.6 0 0 1-8-8L13 2.9a3.8 3.8 0 0 1 5.4 5.4l-9 9a2 2 0 0 1-2.8-2.8L15 6" />),
  stop: m => <><circle cx="12" cy="12" r="9.25" />{m('scale(.72)', <rect x="8.3" y="8.3" width="7.4" height="7.4" rx="1.3" fill="currentColor" stroke="none" />)}</>,
  retry: m => m('rotate(65deg)', <path d="M20 5v5h-5M4 19v-5h5m10.5-4.5a8 8 0 0 0-14.5-2M4.5 14.5a8 8 0 0 0 14.5 2" />),
  branch: m => <>
    <path d="M6 7v10" /><circle cx="6" cy="4.5" r="2.5" /><circle cx="6" cy="19.5" r="2.5" />
    {m('rotate(-12deg)', <><path d="M6 15c7 0 11-1 11-6" /><circle cx="17" cy="6.5" r="2.5" /></>, '6px 15px')}
  </>,
  quote: m => <>
    {m('translateY(-2px)', <path d="M4 17c4-1 6-4 6-8V6H3v7h4" />)}
    {m('translateY(1px)', <path d="M15 17c4-1 6-4 6-8V6h-7v7h4" />)}
  </>,
  like: m => m('rotate(-11deg) translateY(-1px)', <path d="M7 10H3v10h4zm0 0 4-7c3 0 3.5 2.5 2.6 6H19a2 2 0 0 1 2 2.4l-1.6 7A2 2 0 0 1 17.5 20H7" />),
  dislike: m => m('rotate(11deg) translateY(1px)', <path d="M7 14H3V4h4zm0 0 4 7c3 0 3.5-2.5 2.6-6H19a2 2 0 0 0 2-2.4l-1.6-7A2 2 0 0 0 17.5 4H7" />),
  globe: m => <>
    <circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19" />
    {m('scaleX(1.35)', <ellipse cx="12" cy="12" rx="4" ry="9.5" />)}
  </>,
  model: m => <>
    <path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10" />
    {m('translateY(2px)', <path d="m7 12 2 1m6 0 2-1" />)}
  </>,

  // 文件与媒体
  picture: m => <>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    {m('translate(-2px,-1px)', <circle cx="15.5" cy="8.5" r="1.6" />)}
    <path d="m3 16 4.5-5 7 8m-1.5-2 4-3.5 4 3.5" />
  </>,
  book: m => <>
    <path d="M12 6c-2.5-2-6-2.5-10-2v15c4-.5 7.5 0 10 2V6Z" />
    {m('scaleX(.68) skewY(-8deg)', <path d="M12 6c2.5-2 6-2.5 10-2v15c-4-.5-7.5 0-10 2" />, '12px 12px')}
  </>,
  download: m => <>
    {m('translateY(2.5px)', <path d="M12 3v12m-5-5 5 5 5-5" />)}
    <path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
  </>,
  upload: m => <>
    {m('translateY(-2px)', <path d="M12 16V5m-5 5 5-5 5 5" />)}
    <path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
  </>,
  file: m => <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 12h8" />
    {m('scaleX(1.8)', <path d="M8 16h4" />, '8px 16px')}
  </>,
  folder: m => <>
    <path d="M3 18V6a2 2 0 0 1 2-2h4l2.5 3H19a2 2 0 0 1 2 2" />
    {m('scaleY(.78) skewX(-5deg)', <path d="M3 20 2 10h20l-1 10H3Z" />, '12px 20px')}
  </>,
  link: m => <>
    {m('translate(-1px,1px)', <path d="m8 10-3 3a4.25 4.25 0 0 0 6 6l3-3" />)}
    {m('translate(1px,-1px)', <path d="m16 14 3-3a4.25 4.25 0 0 0-6-6l-3 3" />)}
    <path d="m9 15 6-6" />
  </>,
  code: m => <>
    {m('translateX(-1px)', <path d="m8 7-5 5 5 5" />)}
    {m('translateX(1px)', <path d="m16 7 5 5-5 5" />)}
    {m('rotate(12deg)', <path d="M14 4l-4 16" />)}
  </>,
  table: m => <>
    <rect x="2.5" y="4" width="19" height="16" rx="3" /><path d="M3 10h18" />
    {m('translateX(3px)', <path d="M9 10v10" />)}
  </>,
  video: m => <>
    <rect x="2" y="5" width="13" height="14" rx="3.5" />
    {m('scaleX(.72)', <path d="m15 10 7-4v12l-7-4" />, '15px 12px')}
  </>,
  play: m => m('translateX(1.5px) scale(1.08)', <path d="M6 4.9a1 1 0 0 1 1.5-.86L20 11.15a1 1 0 0 1 0 1.7L7.5 20A1 1 0 0 1 6 19.1Z" />),
  pause: m => <>
    {m('translateX(-1.5px)', <rect x="5.5" y="4" width="4" height="16" rx="1" />)}
    {m('translateX(1.5px)', <rect x="14.5" y="4" width="4" height="16" rx="1" />)}
  </>,
  camera: m => <>
    <path d="M8 6.5 9.5 4h5L16 6.5h3A2.5 2.5 0 0 1 21.5 9v8a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 17V9A2.5 2.5 0 0 1 5 6.5h3Z" />
    {m('scale(.65)', <circle cx="12" cy="13" r="4" />, '12px 13px')}
  </>,
  volume: m => <>
    <path d="M3 9h4l5-4v14l-5-4H3Z" />
    {m('translateX(1px) scaleY(1.2)', <path d="M15.5 9a4.5 4.5 0 0 1 0 6m3-9a8.5 8.5 0 0 1 0 12" />)}
  </>,
  archive: m => <>
    <path d="M4 8v11a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V8M10 12h4" />
    {m('translateY(-1.6px) rotate(-3deg)', <rect x="2.5" y="3.5" width="19" height="4.5" rx="1" />, '12px 6px')}
  </>,

  // 编辑与操作
  search: m => <>
    {m('scale(1.18)', <circle cx="10.5" cy="10.5" r="7.5" />, '10.5px 10.5px')}
    {m('translate(1px,1px)', <path d="m16 16 5 5" />)}
  </>,
  reset: m => m('rotate(-52deg)', <path d="M4 10a8.5 8.5 0 1 1 1.4 7M4 5v5h5" />),
  copy: m => <>
    {m('translate(1px,1px)', <rect x="8" y="8" width="13" height="13" rx="2.5" />)}
    {m('translate(-1px,-1px)', <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1" />)}
  </>,
  plus: m => m('rotate(90deg) scale(1.16)', <path d="M4 12h16M12 4v16" />),
  edit: m => <>
    {m('translate(1.5px,-1px) rotate(-5deg)', <path d="m5 14 10-10a2.8 2.8 0 0 1 4 4L9 18l-5 1 1-5Zm8-8 4 4" />)}
    <path d="M13 20h8" />
  </>,
  trash: m => <>
    <path d="m5 7 1 13a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 20l1-13M10 10v7m4-7v7" />
    {m('rotate(9deg) translateY(-1px)', <path d="M3 6h18M9 6V3h6v3" />, '12px 6px')}
  </>,
  share: m => <>
    <path d="M7 6H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
    {m('translate(1.5px,-1.5px)', <path d="M14 5h6v6m0-6L9 16" />)}
  </>,
  pin: m => m('rotate(-22deg)', <path d="m13 3 8 8m-7-7-5 5-4 1 9 9 1-4 5-5M9.5 14.5 4 20" />),
  star: m => m('rotate(12deg) scale(1.08)', <path d="m12 3 2.85 5.85 6.45.9-4.65 4.52 1.1 6.4-5.75-3-5.75 3 1.1-6.4L2.7 9.75l6.45-.9L12 3Z" />),
  bookmark: m => m('translateY(-1.7px)', <path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z" />),
  filter: m => <>
    <path d="M3 6h18" />
    {m('translateY(1px) scaleX(.69)', <path d="M6 12h12" />)}
    {m('translateY(2px) scaleX(.5)', <path d="M9 18h6" />)}
  </>,
  sliders: m => <>
    <path d="M3 5.5h18M3 12h18M3 18.5h18" />
    {m('translateX(6px)', <path d="M7 3v5m2 8v5" />)}
    {m('translateX(-7px)', <path d="M16 9.5v5" />)}
  </>,
  eye: m => <>
    <path d="M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12Z" />
    {m('translateX(2px)', <circle cx="12" cy="12" r="3" />)}
  </>,
  lock: m => <>
    <rect x="4.5" y="10" width="15" height="11" rx="2.75" />
    <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" />
    {m('rotate(45deg)', <path d="M12 14v3" />, '12px 15.5px')}
  </>,
  more: m => <>
    {m('translateX(-1.8px)', <circle cx="5.5" cy="12" r="1" />)}
    <circle cx="12" cy="12" r="1" />
    {m('translateX(1.8px)', <circle cx="18.5" cy="12" r="1" />)}
  </>,

  // 导航与状态
  home: m => <>
    <path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    {m('scaleY(1.32)', <path d="M9.5 21v-7h5v7" />, '12px 21px')}
  </>,
  grid: m => <>
    {m('translate(-1px,-1px)', <rect x="3" y="3" width="7" height="7" rx="1.5" />)}
    {m('translate(1px,-1px)', <rect x="14" y="3" width="7" height="7" rx="1.5" />)}
    {m('translate(-1px,1px)', <rect x="3" y="14" width="7" height="7" rx="1.5" />)}
    {m('translate(1px,1px)', <rect x="14" y="14" width="7" height="7" rx="1.5" />)}
  </>,
  shapes: m => <>
    {m('translateY(-1px)', <path d="M11.15 3a1 1 0 0 1 1.7 0l3.5 5.5a1 1 0 0 1-.85 1.5h-7a1 1 0 0 1-.85-1.5Z" />)}
    {m('translate(-.75px,.5px)', <rect x="2.5" y="13.5" width="7.5" height="7.5" rx="1.5" />)}
    {m('translate(.75px,.5px)', <circle cx="17.5" cy="17.25" r="4" />)}
  </>,
  list: m => <>
    <path d="M3 5h.5M3 12h.5M3 19h.5M8 5h13" />
    {m('scaleX(.8)', <path d="M8 12h13" />, '8px 12px')}
    {m('scaleX(.56)', <path d="M8 19h13" />, '8px 19px')}
  </>,
  layers: m => <>
    {m('translateY(-1px)', <path d="m12 2 10 5.5L12 13 2 7.5 12 2Z" />)}
    <path d="m2 12 10 5.5L22 12" />
    {m('translateY(1px)', <path d="M2 16.5 12 22l10-5.5" />)}
  </>,
  motion: m => <>
    <circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" />
    {m('rotate(-10deg)', <path d="M5 16V4M3.5 4h3" />, '5px 16px')}
    <path d="M5 16C5 6 12 6 17 6" />
  </>,
  palette: m => <>
    <path d="M20 14c-2 2-5-1-6 2-.7 2.3 2.6 6-2 6a10 10 0 1 1 10-10c0 .8-.7 1.5-2 2Z" />
    {m('rotate(22deg)', <path strokeWidth="3" d="M7 10h.1M10 6.7h.1M15 7h.1M18 10h.1M7 15h.1" />)}
  </>,
  down: m => m('translateY(2px)', <path d="m6 9 6 6 6-6" />),
  arrow: m => m('translateX(2px)', <path d="M4 12h16m-7-7 7 7-7 7" />),
  right: m => m('translateX(2px)', <path d="m9 6 6 6-6 6" />),
  moon: m => m('rotate(-18deg)', <path d="M20.7 13.1A9 9 0 0 1 10.9 3.3 9 9 0 1 0 20.7 13.1Z" />),
  sun: m => <>
    <circle cx="12" cy="12" r="4" />
    {m('rotate(45deg)', <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />)}
  </>,
  check: m => m('scale(1.18) rotate(-6deg)', <path d="m5 12 4 4 10-10" />),
  close: m => m('rotate(90deg) scale(.9)', <path d="m6 6 12 12M6 18 18 6" />),
  clock: m => <>
    <circle cx="12" cy="12" r="9.4" />
    <path d="m12 12 4 2" />
    {m('rotate(60deg)', <path d="M12 12V6" />)}
  </>,
  bell: m => <>
    {m('rotate(-11deg)', <path d="M5.5 10a6.5 6.5 0 1 1 13 0c0 4 2 5 2 7H3.5c0-2 2-3 2-7ZM12 3V2" />, '12px 4px')}
    <path d="M10 20a2.5 2.5 0 0 0 4 0" />
  </>,
  // 数据分析
  dashboard: m => <>
    <rect x="3" y="3" width="7" height="10" rx="2"/><rect x="14" y="11" width="7" height="10" rx="2"/>
    {m('translateY(1px)',<rect x="14" y="3" width="7" height="5" rx="2"/>)}
    {m('translateY(-1px)',<rect x="3" y="16" width="7" height="5" rx="2"/>)}
  </>,
  trend: m => <><path d="m3 17 6-6 4 4 8-9"/>{m('translate(1px,-1px)',<path d="M15 6h6v6"/>)}</>,
  bars: m => <><path d="M3 21h18M6 17v-5m12 5V8"/>{m('scaleY(.65)',<path d="M12 17V3"/>, '12px 17px')}</>,
  pie: m => <><path d="M10 3a9 9 0 1 0 11 11H10Z"/>{m('translate(1px,-1px)',<path d="M14 2.5V10h7.5A8.5 8.5 0 0 0 14 2.5Z"/>)}</>,
  pulse: m => <><path d="M2 12h4m12 0h4"/>{m('scaleY(.68)',<path d="m6 12 3-9 5 18 2-9h2"/>)}</>,
  users: m => <><circle cx="9" cy="8" r="4"/><path d="M2 20a7 6 0 0 1 14 0"/>{m('translateX(1.5px)',<path d="M16 4a4 4 0 0 1 0 8m1 2a6 6 0 0 1 5 6"/>)}</>,
  wallet: m => <><path d="M20 10V6H5a2 2 0 0 1 0-4h12M3 4v14a2 2 0 0 0 2 2h15v-4"/>{m('translateX(-2px)',<path d="M22 10h-5a3 3 0 0 0 0 6h5ZM17 13h.1"/>)}</>,
  coins: m => <><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 4 16 4 16 0V6"/>{m('translateY(-1px)',<path d="M4 12c0 4 16 4 16 0"/>)}</>,
  target: m => <><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/>{m('scale(1.6)',<circle cx="12" cy="12" r="1.4" fill="currentColor"/>)}</>,
  gauge: m => <><path d="M4 19a10 10 0 1 1 16 0ZM5 12h1m6-7v1m6 6h1"/>{m('rotate(24deg)',<path d="m11 16 5-7"/>, '11px 16px')}</>,
  funnel: m => <><path d="M3 4h18l-3 4H6Z"/>{m('translateY(1px)',<path d="M8 11h8l-2.5 4h-3Z"/>)}
    <path d="M12 18v3"/></>,
  scatter: m => <><path d="M3 3v18h18"/><circle cx="8" cy="15" r="1.5"/><circle cx="13" cy="10" r="1.5"/>
    {m('translate(1px,-1px)', <circle cx="18" cy="5" r="1.5"/>)}</>,
  calendar: m => <><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4m8-4v4M3 10h18"/>{m('translateX(3px)',<path d="M8 15h3"/>)}</>,
  compare: m => <>{m('translateX(2px)',<path d="M3 8h16l-4-4"/>)}{m('translateX(-2px)',<path d="M21 16H5l4 4"/>)}</>,
  receipt: m => <><path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21Z"/><path d="M9 8h6"/>{m('scaleX(1.5)',<path d="M9 13h4"/>, '9px 13px')}</>,
} satisfies Record<string, (move: Part) => ReactNode>, /* @__PURE__ */ documentGlyphs());

type GlyphName = keyof typeof glyphs;
// 兼容旧版调用。图标目录和 SVG 导出只使用新名称。
export type IconName = GlyphName | 'sparkles';
export const iconNames: readonly GlyphName[] = /* @__PURE__ */ Object.keys(glyphs) as GlyphName[];
export type IconProps = {
  name: IconName;
  size?: number;
  animated?: boolean;
  label?: string;
  className?: string;
};

export type FileIconProps = Omit<IconProps, 'name'> & { fileName: string; mimeType?: string };

export function FileIcon({ fileName, mimeType, size = 22, ...props }: FileIconProps) {
  return <Icon {...props} name={getFileIconName(fileName, mimeType)} size={size} />;
}

export function Icon({ name, size = 18, animated = false, label, className }: IconProps) {
  const glyph = name === 'sparkles' ? 'note' : name;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined} aria-label={label} className={className}
      data-limi-icon={animated ? glyph : undefined} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {glyphs[glyph](animated ? motion : still)}
    </svg>
  );
}
