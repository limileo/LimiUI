import { useId } from 'react';

// 等距机柜的三个层面共用一套透视和边缘光。
export function ServerArt() {
  const id = useId();
  const paint = (key: string) => 'url(#' + id + key + ')';
  return <svg className="ls-server" viewBox="0 0 660 560" fill="none" aria-hidden="true">
    <defs>
      <pattern id={id+'grid'} patternUnits="userSpaceOnUse" width="84" height="42">
        <path d="M0 0 84 42M0 42 84 0" stroke="#999" strokeWidth=".65"/>
      </pattern>
      <radialGradient id={id+'fade'}><stop stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id={id+'mask'}><ellipse cx="330" cy="290" rx="330" ry="280" fill={paint('fade')}/></mask>
      <linearGradient id={id+'metal'} x2="1" y2=".75"><stop stopColor="#fafafa"/><stop offset=".47" stopColor="#c7c7c7"/><stop offset="1" stopColor="#707070"/></linearGradient>
      <linearGradient id={id+'slab'} x2="1" y2=".7"><stop stopColor="#6a6a6a"/><stop offset=".5" stopColor="#292929"/><stop offset="1" stopColor="#161616"/></linearGradient>
      <linearGradient id={id+'side'}><stop stopColor="#303030"/><stop offset=".45" stopColor="#131313"/><stop offset=".5" stopColor="#383838"/><stop offset=".51" stopColor="#0b0b0b"/><stop offset="1" stopColor="#212121"/></linearGradient>
      <path id={id+'top'} d="M-165-7-15-82Q0-89 15-82L165-7Q178 0 165 7L15 82Q0 89-15 82L-165 7Q-178 0-165-7Z" />
    </defs>
    <g mask={paint('mask')}>
      <rect width="660" height="560" fill={paint('grid')} opacity=".42"/>
      {[-1,1].map(k=><g key={k} transform={'translate(330 0) scale('+k+' 1)'}>
        <path d="M0 378 294 231M0 420 252 294V189M0 336 252 462M0 378 336 546" stroke="#aaa" strokeWidth="1.3"/>
        <path d="M0 315 252 189V294L0 420" stroke="#fff" strokeDasharray="3 7"/>
        {[189,294,462].map(y=><g key={y}>
          <circle cx="252" cy={y} r="5" fill="#fff"/><circle cx="252" cy={y} r="11" stroke="#fff"/>
        </g>)}
      </g>)}
    </g>
    <g transform="translate(330 372)">
      <use href={'#'+id+'top'} transform="scale(1.17)" stroke="#646464" strokeDasharray="4 5"/>
      <path d="M-138 -13v-150M138 -13v-150" stroke="#a0a0a0" strokeDasharray="3 5"/>
      {[0,1,2].map(layer=><g key={layer} transform={'translate(0 '+(-layer*98)+')'}>
        <path d="M-171.5 0V35q0 4 6.5 7l150 75q15 7 30 0l150-75q6.5-3 6.5-7V0Z" fill={paint('side')} stroke="#606060"/>
        <use href={'#'+id+'top'} fill={paint(layer===2?'metal':'slab')} stroke={layer===2?'white':'#999'}/>
        <use href={'#'+id+'top'} transform="scale(.918)" stroke={layer===2?'#fff':'#707070'} strokeWidth=".75"/>
        <g transform="matrix(1 .5 0 1 -150 26)" fill="#ccc">
          <rect width="34" height="4" rx="2"/>
          {[0,1,2,3].map(n=><circle key={n} cx={98+n*9} cy="2" r="2" opacity={1-n*.16}/>)}
        </g>
        <g transform="matrix(1 -.5 0 1 18 85)">
          {Array.from({length:32},(_,i)=><rect key={i} x={i*4.2} width="1.35" height="18" fill="#666"/>)}
        </g>
      </g>)}
      <g transform="matrix(1 .5 -1 .5 0 -196)">
        <g fill="#333">{Array.from({length:11},(_,i)=>
          <g key={i}>{[-1,1].map(sign=><path key={sign} transform={'translate('+(i-5)*15+' '+sign*72+')'} d="M-2 0H2M0 -2V2" stroke="#333"/>)}</g>)}</g>
        <path d="M-26-6V-22A26 26 0 0 1 26-22V-6" stroke="#222" strokeWidth="10"/>
        <rect x="-40" y="-9" width="80" height="59" rx="11" fill="#161616"/>
        <circle cy="15" r="8" fill="#ddd"/><rect x="-3.5" y="16" width="7" height="16" rx="3" fill="#ddd"/>
      </g>
    </g>
    <g stroke="#bcbcbc" opacity=".8"><path d="M102 153h14m-7-7v14M540 107h14m-7-7v14M503 443h14m-7-7v14"/></g>
  </svg>;
}

// 沿三叶结的切平面逐圈采样，按深度排序。导出离线工程时无需外链贴图。
const turn = Math.PI*2;
function point(t: number) {
  const x = Math.sin(t)+2*Math.sin(2*t);
  const y = Math.cos(t)-2*Math.cos(2*t);
  const z = -Math.sin(3*t);
  return [x*.94+z*.342, y*.966-.259*(z*.94-x*.342), y*.259+.966*(z*.94-x*.342)];
}
function mesh() {
  return Array.from({length: 302},(_,i)=>{
    const t = turn*i/302;
    const [x,y,z] = point(t);
    const [dx,dy,dz] = point(t+.001).map((v,j)=>v-[x,y,z][j]);
    const length = Math.hypot(dx,dy,dz);
    const normal = Math.hypot(dx,dy);
    const d = Array.from({length:48},(_,j)=>{
      const angle = turn*j/48;
      const a = .726*Math.cos(angle)/normal;
      const b = .726*Math.sin(angle)*dz/(length*normal);
      const u = x - a*dy - b*dx, v = y + a*dx - b*dy;
      return (j?'L':'M')+(u*76).toFixed(2)+' '+(v*76).toFixed(2);
    }).join('')+'Z';
    return {d,z};
  }).sort((a,b)=>a.z-b.z);
}
let wire: ReturnType<typeof mesh> | undefined;
export function KnotArt() {
  wire ??= mesh();
  return <svg className="ls-knot" viewBox="-305 -255 610 550" aria-hidden="true">
    <g stroke="currentColor" opacity=".38"><path d="M-284-205h15m-7.5-7.5v15M255 -205h15m-7.5-7.5v15M-284 246h15m-7.5-7.5v15M255 246h15m-7.5-7.5v15"/></g>
    <g fill="var(--limi-surface)" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" transform="translate(0 40) scale(.81) rotate(-15)">
      {wire.map(({d},i)=><path key={i} d={d}/>)}
    </g>
  </svg>;
}
