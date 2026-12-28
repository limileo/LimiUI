import { siteText } from './language';
import { useEffect, useId, type ReactNode } from 'react';
import { Mark } from './apps/mark';
import { useFloatingArt } from './art';

// 仅键帽起伏。投影、底盘和点击范围都固定在网格上。
const face = 'M-81-9 -16-47Q0-56 16-47L81-9Q97 0 81 9L16 47Q0 56-16 47L-81 9Q-97 0-81-9Z';
const wall = (height: number) => 'M-89 0v' + height + 'q0 5 8 9l65 38q16 9 32 0l65-38q8-4 8-9V0Z';
const rim = 'M-89 0q0 5 8 9l65 38q16 9 32 0l65-38q8-4 8-9';

function Materials({ id }: { id: string }) {
  return <defs>
    <linearGradient id={id+'ink'} x2=".65" y2="1">
      <stop stopColor="#636469"/><stop offset=".4" stopColor="#313236"/><stop offset="1" stopColor="#16171a"/>
    </linearGradient>
    <linearGradient id={id+'paper'} x2=".6" y2="1">
      <stop stopColor="#f1f1f3"/><stop offset=".55" stopColor="#fff"/><stop offset="1" stopColor="#f9f9fa"/>
    </linearGradient>
    <linearGradient id={id+'graphite'}>
      <stop stopColor="#151519"/><stop offset=".035" stopColor="#393a3d"/><stop offset=".43" stopColor="#27282a"/>
      <stop offset=".485" stopColor="#38393b"/><stop offset=".54" stopColor="#0c0c0e"/>
      <stop offset=".95" stopColor="#141416"/><stop offset="1" stopColor="#393b3f"/>
    </linearGradient>
    <linearGradient id={id+'silver'}>
      <stop stopColor="#b5b6ba"/><stop offset=".04" stopColor="#f1f1f3"/>
      <stop offset=".4" stopColor="#e1e2e5"/><stop offset=".47" stopColor="#f9f9fa"/>
      <stop offset=".55" stopColor="#c7c8cd"/><stop offset=".95" stopColor="#d8d9db"/><stop offset="1" stopColor="#a7a8ad"/>
    </linearGradient>
    <linearGradient id={id+'lip'} x2="0" y2="1">
      <stop stopColor="#fff" stopOpacity=".68"/><stop offset=".7" stopColor="#fff" stopOpacity=".07"/><stop offset="1" stopColor="#fff" stopOpacity=".44"/>
    </linearGradient>
    <filter id={id+'shadow'} x="-50%" y="-75%" width="200%" height="250%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation="10"/>
    </filter>
    <pattern id={id+'grid'} patternUnits="userSpaceOnUse" width="96" height="56">
      <path d="M0 0 96 56 M0 56 96 0" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth=".7"/>
      <circle cx="48" cy="28" r="1.55" fill="currentColor" opacity=".22"/>
    </pattern>
    <radialGradient id={id+'falloff'}><stop offset=".25" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
    <mask id={id+'fade'}><ellipse cx="225" cy="216" rx="227" ry="216" fill={'url(#'+id+'falloff)'}/></mask>
  </defs>;
}

function Board({ id, right }: { id: string; right: boolean }) {
  return <g aria-hidden="true" transform={right ? 'translate(464 0) scale(-1 1)' : undefined} pointerEvents="none">
    <g mask={'url(#'+id+'fade)'}>
      <rect width="464" height="440" fill={'url(#'+id+'grid)'}/>
      <g fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1" strokeLinejoin="round">
        <path d="M-48 196 48 140 192 224 384 112 480 168 M-48 252 144 364 288 280 432 364" strokeDasharray="4 5"/>
        <path d="M48 364 192 280V224 M192 0 96 56 240 140V196L384 280 480 224" opacity=".55"/>
      </g>
    </g>
    <g stroke="currentColor" strokeWidth="1.3" opacity=".55">
      <path d="M187 56h10m-5-5v10 M379 168h10m-5-5v10 M91 280h10m-5-5v10 M235 364h10m-5-5v10"/>
    </g>
    <g fill="var(--limi-surface)" stroke="currentColor" strokeOpacity=".48">
      <circle cx="336" cy="140" r="3"/><circle cx="48" cy="196" r="3"/><circle cx="144" cy="308" r="3"/>
    </g>
  </g>;
}

type KeyProps = {
  id: string;
  x: number;
  y: number;
  size: number;
  label: string;
  to: string;
  dark?: boolean;
  right?: boolean;
  children: ReactNode;
};

const maxLift = 5;
const hitLift = maxLift + 2; // 覆盖松开时的轻微回弹，保持链接边界稳定。

function varyLift(key: SVGGElement) {
  const strength = .65 + Math.random() * .35;
  key.style.setProperty('--limi-layer-rise', -maxLift * strength + 'px');
}

function Key({ id, x, y, size, dark, right, to, label, children }: KeyProps) {
  const fill = (name: string) => 'url(#' + id + name + ')';
  const seat = dark ? 43 : 32;
  return <g className={dark ? 'key-primary' : 'key-secondary'} transform={'translate('+x+' '+y+') scale('+size+')'}
    onAnimationIteration={event => {
      // 回到底部再调整下一次的高度，运动过程中不改变轨迹。
      if (event.animationName === 'home-key-lift') varyLift(event.currentTarget);
    }}>
    <g className="key-base" aria-hidden="true" pointerEvents="none">
      <path d={face} transform={'translate(1 '+(seat+15)+') scale(1.08)'} fill="#080810" opacity=".23" filter={fill('shadow')}/>
      <path d={wall(5)} transform={'translate(0 '+seat+') scale(1.09)'} fill={fill('silver')} stroke="#93959c" strokeWidth=".6"/>
      <path d={face} transform={'translate(0 '+seat+') scale(1.09)'} fill="var(--key-seat, #f0f0f1)" stroke="var(--key-bevel, #d3d4d8)"/>
      <path d={face} transform={'translate(0 '+seat+') scale(1.02)'} fill={dark ? '#0f1013' : '#9a9ba2'}/>
    </g>
    <a aria-label={label} href={'#' + to} className="console-key">
      <title>{label}</title>
      <g fill="transparent" transform={'translate(0 -'+hitLift+')'}>
        <path d={face}/>
        <path d={wall(seat+hitLift)}/>
      </g>
      <path d={face} fill="transparent" transform={'translate(0 '+seat+') scale(1.1)'}/>
      <path className="key-focus" d={face} fill="none" stroke="currentColor" strokeWidth="2" transform={'translate(0 '+seat+') scale(1.17)'}/>
      <g className="key-move" pointerEvents="none">
        <path d={wall(seat-6)} fill={fill(dark ? 'graphite' : 'silver')} stroke={dark ? '#18191a' : '#bfc0c4'} strokeWidth=".6"/>
        {dark && <g transform={right ? 'scale(-1 1)' : undefined} strokeLinecap="round">
          <path d="M-67 37l15 8.7" stroke="#111214" strokeWidth="4"/>
          <path d="M-67 37l15 8.7" stroke="#f5f6f7" strokeWidth="1.6"/>
          <g transform="translate(27 60) skewY(-30)" strokeWidth="1.5">
            {Array.from({length:13}, (_,i)=><path d={'M'+i*3.5+' 0v10'} key={i} stroke="#45464a"/>)}
          </g>
        </g>}
        <path d={rim} transform="translate(0 3)" stroke={dark ? '#060607' : '#c2c3c9'} fill="none"/>
        <path d={face} fill={fill(dark ? 'ink' : 'paper')} stroke={dark ? '#34353a' : '#cacbd0'}/>
        <path d={face} transform="scale(.982)" fill="none" stroke={fill('lip')} strokeWidth="1.4"/>
        <g transform={right ? 'matrix(.86 -.5 .86 .5 0 0)' : 'matrix(.86 .5 -.86 .5 0 0)'} fill={dark ? 'white' : '#232427'}>{children}</g>
      </g>
    </a>
  </g>;
}

export function KeyBoard({ side }: { side: 'left' | 'right' }) {
  const right = side === 'right';
  const id = 'board' + useId().replace(/:/g, '');
  const board = useFloatingArt();
  useEffect(() => {
    board.current!.querySelectorAll<SVGGElement>('.key-primary, .key-secondary').forEach((key, index) => {
      // 六枚键分散到周期的不同位置，再分别随机偏移。主键的节奏稍慢。
      const phase = (index / 3 + (right ? .5 : 0) + Math.random() * .1) % 1;
      const period = (key.classList.contains('key-primary') ? 4600 : 3500) + Math.random() * 1000;
      key.style.setProperty('--limi-layer-period', period + 'ms');
      key.style.setProperty('--limi-layer-phase', -period * phase + 'ms');
      varyLift(key);
    });
  }, [board, right]);
  return <svg ref={board} className={'home-board board-'+side} viewBox="0 0 464 440" role="group" aria-label={right ? siteText("开发快捷入口", "Developer shortcuts") : siteText("设计快捷入口", "Design shortcuts")}>
    <Materials id={id}/>
    <Board id={id} right={right}/>
    {right ? <>
      <Key id={id} x={353} y={103} size={.74} right to="tokens/type" label={siteText("文字层级", "Typography")}>
        <path d="M-34-20h38v8h-14v37h-10v-37h-14Zm38 13h30v7H23v25h-8V0H4Z"/>
      </Key>
      <Key id={id} x={245} y={190} size={1.05} dark right to="guide" label={siteText("快速接入文档", "Quick start guide")}>
        <path d="M-17-14-33 0l16 14M17-14 33 0 17 14M6-23-6 23" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      </Key>
      <Key id={id} x={360} y={293} size={.77} right to="voice-input" label={siteText("语音输入", "Voice input")}>
        {[11,22,41,59,29,44,20,11].map((h,i)=><rect key={i} x={i*8-30.5} y={-h/2} width="5" height={h} rx="2.5"/>)}
      </Key>
    </> : <>
      <Key id={id} x={111} y={103} size={.73} to="blocks" label={siteText("组合模块", "Blocks")}>
        <path d="m0-32 35 18L0 4l-35-18ZM-35-1l7-4L0 10 28-5l7 4L0 18Zm0 14 7-4L0 24 28 9l7 4L0 32Z"/>
      </Key>
      <Key id={id} x={218} y={190} size={1.05} dark to="components" label={siteText("组件总览", "Components")}>
        <g transform="scale(.86) translate(-30 -30)"><Mark/></g>
      </Key>
      <Key id={id} x={104} y={293} size={.77} to="switch" label={siteText("开关组件", "Switch")}>
        <rect x="-37" y="-21" width="74" height="42" rx="21"/>
        <circle cx="15" cy="0" r="16" fill="white"/>
      </Key>
    </>}
  </svg>;
}
