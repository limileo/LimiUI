import { useEffect, useLayoutEffect, useRef } from 'react';

const useMeasure = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 只在选中项变化时移动。字体加载、容器缩放和换行都直接校准位置。 */
export function useSlidingIndicator<T extends HTMLElement = HTMLDivElement>() {
  const group = useRef<T>(null);
  const previous = useRef<HTMLElement | null>(null);

  useMeasure(() => {
    const root = group.current;
    if (!root) return;
    const selected = root.querySelector<HTMLElement>(
      ':scope > button:is([aria-pressed="true"], [aria-selected="true"], [aria-current="true"], [aria-current="page"]), :scope > a[aria-current="page"], :scope > .limi-conv-row > button[aria-current="true"]'
    );
    const from = previous.current;
    previous.current = selected;

    function align(slide: boolean) {
      if (!root) return;
      if (!selected || !selected.offsetWidth) {
        delete root.dataset.indicator;
        return;
      }
      // 使用局部坐标，弹窗或祖先节点的缩放不会叠加到指示器上。
      const position = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
      const width = selected.offsetWidth + 'px';
      const height = selected.offsetHeight + 'px';
      const { style } = root;
      if (root.dataset.indicator && style.getPropertyValue('--limi-indicator-position') === position &&
        style.getPropertyValue('--limi-indicator-width') === width &&
        style.getPropertyValue('--limi-indicator-height') === height) return;
      root.dataset.indicator = slide && root.dataset.indicator ? 'slide' : 'still';
      style.setProperty('--limi-indicator-position', position);
      style.setProperty('--limi-indicator-width', width);
      style.setProperty('--limi-indicator-height', height);
    }

    align(selected !== from && root.contains(from));
    if (!selected || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => align(false));
    observer.observe(root);
    for (const child of root.children) observer.observe(child);
    return () => observer.disconnect();
  });

  return group;
}
