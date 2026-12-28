import { readFileSync } from 'node:fs';

// 站点、离线文档和模板都从同一份 SVG 取形，避免各处重复维护路径。
const svg = readFileSync(new URL('./LimiUIlogo.svg', import.meta.url), 'utf8');
const path = svg.match(/<path\b[^>]*\sd="([^"]+)"/)?.[1];
if (!path || !svg.includes('viewBox="0 0 60 60"') || !svg.includes('fill-rule="evenodd"')) {
  throw new Error('LimiUIlogo.svg 需要 60 × 60 画布和带镂空的单条路径');
}
export const brandDefines = { UI_LOGO_PATH: JSON.stringify(path) };
const icon = svg.replace('</svg>', '<style>@media (prefers-color-scheme: dark){path{fill:white}}</style></svg>');
export const favicon = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + encodeURIComponent(icon) + '">';
