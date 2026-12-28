import { useEffect, useRef, useState } from 'react';
import { isEnglish, tagline } from './language';

const brandTopic = isEnglish ? 'modern products' : '现代数字产品';
const topics = isEnglish ? ['AI apps', 'productivity', 'dashboards', 'teamwork', 'creative tools', brandTopic] : ['AI 产品', '效率工具', '数据看板', '高效办公', '创意应用', brandTopic];

export function HomeHeadline() {
  const slot = useRef<HTMLSpanElement>(null);
  const [turn, setTurn] = useState<number | null>(0);
  const rolling = turn !== null && turn > 0;

  useEffect(() => {
    const node = slot.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let inView = true;
    let timer: number | undefined;

    // 按实际字宽排版。以 em 记录宽度，变更字号时两侧文字仍能对齐。
    const size = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (!width) return;
      // 长词先让出空间，短词等旧字移出后再收拢两边。
      node.toggleAttribute('data-narrowing', width < node.getBoundingClientRect().width);
      node.style.inlineSize = width / parseFloat(getComputedStyle(entry.target).fontSize) + 'em';
    });
    const sync = () => {
      window.clearInterval(timer);
      if (motion.matches || node.closest('[data-motion="reduced"]')) {
        setTurn(null);
        return;
      }
      setTurn(n => n ?? 0);
      if (inView && !document.hidden) timer = window.setInterval(() => setTurn(n => (n ?? 0) + 1), 3000);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    const settings = new MutationObserver(sync);
    for (let el: HTMLElement | null = node; el; el = el.parentElement) {
      settings.observe(el, { attributes: true, attributeFilter: ['data-motion'] });
    }
    visibility.observe(node);
    size.observe(node.firstElementChild!);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      window.clearInterval(timer);
      visibility.disconnect();
      settings.disconnect();
      size.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return <h1 aria-label={tagline}>
    {isEnglish && <span className="hero-line" aria-hidden="true">Minimal React UI</span>}
    <span className="hero-line" aria-hidden="true">
      {isEnglish ? 'for' : '为'}<span className="hero-highlight squircle">
        <span className="hero-topic" ref={slot}>
          <span className="hero-current">
            <span key={turn} className={rolling ? 'hero-enter' : undefined}>{turn === null ? brandTopic : topics[turn % topics.length]}</span>
          </span>
          {rolling && <span key={turn - 1} className="hero-leave">{topics[(turn - 1) % topics.length]}</span>}
        </span>
      </span>{!isEnglish && '打造的'}
    </span>
    {!isEnglish && <span className="hero-line" aria-hidden="true">极简 <b>React</b> 组件库</span>}
  </h1>;
}
