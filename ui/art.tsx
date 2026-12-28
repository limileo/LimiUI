import { useEffect, useRef } from 'react';
import { Mark } from './apps/mark';

const satellites = [
  { id: 'left', x: 128, y: 83, size: .26 },
  { id: 'right', x: 383, y: 59, size: .26 },
  { id: 'front', x: 352, y: 136, size: .17 },
];

export function useFloatingArt() {
  const art = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const node = art.current;
    if (!node) return;
    let inView = false;
    const sync = () => node.toggleAttribute('data-floating', inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return art;
}

export function Layers() {
  const art = useFloatingArt();
  return (
    <svg ref={art} className="art" viewBox="0 0 480 192" aria-hidden fill="none">
      <defs>
        <pattern id="grid" patternUnits="userSpaceOnUse" width="64" height="32">
          <path d="M0 0 64 32M64 0 0 32" stroke="currentColor" strokeWidth=".65" opacity=".24" />
        </pattern>
        <radialGradient id="fade"><stop stopColor="white" /><stop offset="1" stopColor="white" stopOpacity="0" /></radialGradient>
        <mask id="faded"><ellipse cx="250" cy="101" rx="260" ry="105" fill="url(#fade)" /></mask>
        <linearGradient id="top" x2=".92" y2=".7">
          <stop stopColor="var(--limi-layer-sheen)" /><stop offset=".4" stopColor="var(--limi-layer-face)" /><stop offset="1" stopColor="var(--limi-layer-ink)" />
        </linearGradient>
        <linearGradient id="side">
          <stop stopColor="var(--limi-layer-side)" /><stop offset=".47" stopColor="var(--limi-layer-ink)" />
          <stop offset=".58" stopColor="var(--limi-highlight)" /><stop offset="1" stopColor="var(--limi-layer-side)" />
        </linearGradient>
        <linearGradient id="glass" x2=".7" y2="1">
          <stop stopColor="var(--limi-layer-pearl)" /><stop offset=".66" stopColor="var(--limi-layer-silver)" /><stop offset="1" stopColor="var(--limi-layer-pearl)" />
        </linearGradient>
        <path id="plate" d="M-70-5-11-35Q0-40 11-35L70-5Q80 0 70 5L11 35Q0 40-11 35L-70 5Q-80 0-70-5Z" />
        <path id="edge" d="M-75 0v10q0 3 5 5l59 30q11 5 22 0l59-30q5-2 5-5V0Z" />
        <filter id="blur" x="-40%" y="-90%" width="180%" height="280%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <g id="block">
          <use href="#edge" fill="url(#side)" />
          <use href="#plate" fill="url(#top)" stroke="var(--limi-layer-silver)" />
        </g>
      </defs>
      <g mask="url(#faded)">
        <rect width="480" height="192" fill="url(#grid)" />
        <path d="m32 48 256 128 160-80M128 144l224-112m-32 16 96 48m-320 16 160-80"
          stroke="currentColor" strokeDasharray="4 5" strokeOpacity=".64" />
      </g>
      {/* 阴影留在承影面上，明暗随上一层的高度变化。 */}
      <g transform="translate(256 121)">
        <g className="art-shadow art-base">
          <use href="#plate" fill="black" opacity=".18" filter="url(#blur)" y="13" />
        </g>
        <g className="art-float art-base">
          <use href="#edge" fill="url(#glass)" opacity=".68" />
          <use href="#plate" stroke="var(--limi-layer-silver)" fill="var(--limi-on-highlight)" fillOpacity=".9" />
          <g className="art-shadow art-middle">
            <use href="#plate" fill="black" opacity=".14" filter="url(#blur)" y="-8" />
          </g>
        </g>
        <g className="art-float art-middle">
          <g transform="translate(0 -26)">
            <use href="#edge" fill="url(#glass)" opacity=".85" />
            <use href="#plate" fill="url(#glass)" stroke="var(--limi-on-highlight)" />
            <g className="art-shadow art-cap">
              <use href="#plate" fill="black" opacity=".31" filter="url(#blur)" y="-5" />
            </g>
          </g>
        </g>
        <g className="art-float art-cap">
          <use href="#block" y="-54" />
          <g transform="matrix(.7 .35 -.7 .35 0 -75)" fill="var(--limi-on-highlight)"><Mark /></g>
        </g>
      </g>
      {satellites.map(({id, x, y, size}) => (
        <g key={id} className={'art-node-' + id} transform={'translate(' + x + ' ' + y + ')'}>
          <g className="art-shadow">
            <use href="#plate" transform={'scale(' + size + ')'} y="67" fill="black" opacity=".18" filter="url(#blur)" />
          </g>
          <g className="art-float">
            <g transform={'scale(' + size + ')'}>
              <use href="#edge" transform="scale(1 2)" fill={id === 'left' ? 'url(#glass)' : 'url(#side)'} />
              <use href="#plate" fill={id === 'left' ? 'var(--limi-layer-pearl)' : 'url(#top)'} stroke="var(--limi-layer-silver)" strokeWidth="2" />
            </g>
          </g>
        </g>
      ))}
      <g stroke="currentColor" opacity=".66" strokeWidth="1.2"><path d="M153 130h10m-5-5v10M357 32h8m-4-4v8M86 68h8m-4-4v8" /></g>
    </svg>
  );
}
