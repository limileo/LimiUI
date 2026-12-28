/** 预览下载与 npm 包使用相同的 SVG。静态稿可直接交给不识别 CSS 变量的矢量编辑器。
 * @param {string} svg
 * @param {string} [css]
 */
export function exportArtwork(svg, css) {
  if (css) return svg.replace('</svg>', '<style>' + css + '</style></svg>');
  return svg.replace(/ (?:class|data-[a-z-]+)="[^"]*"/g, '');
}
