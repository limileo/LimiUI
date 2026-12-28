import { useId, type ComponentType } from 'react';

export const ink = '#202023';
export const paper = 'var(--limi-art-paper, #ffffff)';
export const silver = 'var(--limi-art-silver, #e9eaed)';
export const shade = 'var(--limi-art-shade, #c5c7cd)';
export const gray = '#83858c';
export const mark = 'var(--limi-art-mark, #333438)';
export const graphite = 'var(--limi-art-graphite, #202023)';

export type SceneProps = { id: string };
export const ceramic = (id: string) => `url(#${id}-ceramic)`;
export const glass = (id: string) => `url(#${id}-glass)`;

// 渐变只在当前插画内共享，避免同页多个实例、隐藏的弹窗或服务端渲染串色。
export function Scene({ name, drawing: Drawing }: { name: string; drawing: ComponentType<SceneProps> }) {
  const id = `limi-${name}-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <>
      <defs>
        <linearGradient id={id + '-ceramic'} x1=".55" x2=".4" y2="1">
          <stop stopColor="#fff" /><stop offset=".5" stopColor="#f7f7f8" />
          <stop offset=".85" stopColor="#dedfe3" /><stop offset="1" stopColor="#c5c7cd" />
        </linearGradient>
        <linearGradient id={id + '-screen'} x1="0" x2=".4" y2="1">
          <stop stopColor="#4a4a50" /><stop offset=".48" stopColor={ink} /><stop offset="1" stopColor="#101012" />
        </linearGradient>
        <linearGradient id={id + '-glint'}>
          <stop stopColor="#a2a3a8" stopOpacity=".15" /><stop offset=".32" stopColor="#fff" stopOpacity=".48" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + '-glass'} x1=".13" x2=".9" y1=".07" y2=".97">
          <stop stopColor="#d7d9df" /><stop offset=".52" stopColor="#f5f5f6" /><stop offset="1" stopColor="#eeeef0" />
        </linearGradient>
        <radialGradient id={id + '-floor'}>
          <stop stopColor={mark} stopOpacity=".16" /><stop offset=".55" stopColor={mark} stopOpacity=".064" />
          <stop offset="1" stopColor={mark} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="112" cy="137" rx="59" ry="7" fill={`url(#${id}-floor)`} stroke="none" />
      <Drawing id={id} />
    </>
  );
}

type AssistantProps = SceneProps & {
  x?: number;
  y?: number;
  scale?: number;
  angle?: number;
  facing?: 'left' | 'right';
  motion?: 'tilt' | 'hover' | 'peek' | 'meet' | 'wave' | 'jump';
  eyes?: 'open' | 'rest' | 'smile' | 'low';
};

// 机身 113 × 80，屏幕与双眼的比例固定。定位、姿态、视线各用独立的变换层。
export function Assistant({
  id, x = 112, y = 74, scale = 1, angle = -5, facing = 'right', motion = 'hover', eyes = 'open',
}: AssistantProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="none">
      <g data-part={motion}>
        <g transform={`rotate(${angle}) scale(${facing === 'left' ? -1 : 1} 1)`}>
          <path d="M-57 0C-57-29-47-40-10-40H12C46-40 56-31 56 0S45 40 12 40H-10C-46 40-57 29-57 0Z"
            fill={ceramic(id)} stroke="#babcc1" strokeWidth="1.2" />
          <path d="M-54-10Q-50-36-18-36H11Q45-36 51-19" stroke="#fff" strokeWidth="2" opacity=".88" />
          <path d="M-43 1C-43-22-33-29-8-29H16C42-29 50-22 50 1S40 31 16 31H-8C-34 31-43 24-43 1Z"
            fill="#c5c6ca" stroke="#fff" strokeWidth="1.3" />
          <path d="M-42 0C-42-22-32-28-7-28H16C41-28 49-21 49 0S39 29 16 29H-7C-32 29-42 23-42 0Z"
            fill={`url(#${id}-screen)`} stroke="#111216" strokeWidth="1.4" />
          <path d="M-38-5Q-37-24-15-24H9" stroke={`url(#${id}-glint)`} strokeWidth="1.7" />
          <g transform={eyes === 'low' ? 'translate(7 5)' : 'translate(7 1)'}>
            {eyes === 'rest' ? <path d="M-19 2h11M8 2h11" stroke="#fff" strokeWidth="5.5" /> :
              eyes === 'smile' ? <path data-eyes="smile" d="M-20 3q6-13 12 0M8 3q6-13 12 0" stroke="#fff" strokeWidth="5.5" /> :
                <g data-part="look">
                  <g data-part="blink" fill="#fff">
                    <rect x="-17" y="-10" width="8" height="20" rx="4" />
                    <rect x="9" y="-10" width="8" height="20" rx="4" />
                  </g>
                </g>}
          </g>
        </g>
      </g>
    </g>
  );
}

export function Signal({ d }: { d: string }) {
  return <path data-part="signal" d={d} stroke={mark} strokeWidth="3" />;
}
