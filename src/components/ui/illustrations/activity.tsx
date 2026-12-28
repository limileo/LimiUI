import { Assistant, Signal, ceramic, graphite, gray, ink, mark, paper, shade, silver, type SceneProps } from './parts';

export function Notifications({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={134} y={68} angle={5} scale={.94} facing="left" eyes="rest" />
      <g transform="rotate(-15 69 96)">
        <g data-part="bell">
          <circle cx="69" cy="66" r="5" fill={paper} />
          <circle cx="69" cy="119" r="8" fill={mark} />
          <path d="M42 113c11-9 0-44 27-44s16 35 27 44Z" fill={ceramic(id)} />
          <path d="M55 93q1-14 11-17" stroke="#fff" strokeWidth="4" />
          <rect x="39" y="111" width="60" height="8" rx="4" fill={silver} />
        </g>
      </g>
      <g data-part="sleep" stroke={mark} strokeWidth="2.5">
        <path d="m46 47 8-2-6 10 9-2m1-23 12-3-9 15 12-4" />
      </g>
    </>
  );
}

export function History({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={94} y={66} scale={.98} />
      <g transform="translate(155 98)">
        <circle r="33" fill={ceramic(id)} stroke="#767880" />
        <circle r="27" fill={paper} strokeWidth="2.6" />
        <path d="M0-22v3m22 19h-3M0 22v-3M-22 0h3" stroke={gray} strokeWidth="2.3" />
        <path d="m0 0-10-7" strokeWidth="3.5" />
        <g data-part="hand">
          <path d="M0 0V-16" strokeWidth="3.2" />
          <circle r="3" fill={ink} stroke="none" />
        </g>
      </g>
    </>
  );
}

export function Team({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={81} y={66} scale={.83} angle={-6} motion="meet" />
      <Assistant id={id} x={151} y={95} scale={.72} angle={6} motion="wave" facing="left" />
      <Signal d="M141 45l3-10m7 16 9-7" />
    </>
  );
}

export function Complete({ id }: SceneProps) {
  return (
    <>
      <path d="m132 122 12-101" stroke={mark} strokeWidth="3.5" />
      <g data-part="flag">
        <path d="M143 26c20-9 29 11 53 2l-5 42c-20 9-33-13-53-2Z" fill={ink} stroke={paper} />
        <path d="m154 45 8 10 18-15" stroke="#fff" strokeWidth="4.5" />
      </g>
      <circle cx="144" cy="21" r="3.4" fill={paper} />
      <Assistant id={id} x={94} y={81} scale={.94} angle={-8} motion="jump" eyes="smile" />
      <g data-part="confetti" stroke={mark} strokeWidth="3">
        <path d="m39 39-7-6m23 3-1-10m108 73 8-5m-8 17 9 3" />
      </g>
    </>
  );
}

export function Calendar({ id }: SceneProps) {
  return (
    <>
      <rect x="42" y="31" width="92" height="86" rx="9" fill={shade} stroke={gray} />
      <g data-part="page">
        <rect x="42" y="31" width="92" height="80" rx="9" fill={paper} stroke={gray} />
        <path d="M42 54V41q0-10 10-10h72q10 0 10 10v13Z" fill={graphite} />
        <g stroke="none" fill={shade}>
          {[58, 75, 92, 109].map(x => <rect key={x} x={x} y="66" width="9" height="9" rx="2" />)}
          <rect x="58" y="86" width="9" height="9" rx="2" />
          <circle cx="79.5" cy="90.5" r="7.6" fill={ink} />
        </g>
        <path d="m76 90 2.5 3 5-6" stroke="#fff" />
      </g>
      <path d="M63 24v16m48-16v16" stroke={shade} strokeWidth="5" />
      <Assistant id={id} x={145} y={94} scale={.82} facing="left" angle={6} />
    </>
  );
}
