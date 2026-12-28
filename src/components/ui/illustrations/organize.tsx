import { Assistant, ceramic, glass, graphite, gray, ink, paper, shade, silver, type SceneProps } from './parts';

export function Folder({ id }: SceneProps) {
  return (
    <>
      <path d="M51 119 43 60q-1-8 7-8h29l10 9h73q8 0 8 9l-4 49Z" fill={shade} stroke={gray} />
      <path d="M52 69h109v33H52Z" fill={gray} stroke="none" />
      <Assistant id={id} x={107} y={56} scale={.87} angle={-6} motion="peek" />
      <path d="M51 85q0-5 6-5h74l11-8h34q7 0 5 8l-12 40q-1 6-9 6H65q-8 0-9-7Z"
        fill={ceramic(id)} stroke="#9d9fa6" />
      <path d="M58 84h74l12-8h30" stroke="#fff" strokeWidth="2" />
      <path d="M72 108h24" strokeWidth="4" />
    </>
  );
}

export function Search({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={103} y={73} motion="tilt" />
      <g transform="translate(155 99)">
        <g data-part="scan">
          <path d="m11 13 12 12" stroke="#fff" strokeWidth="9" />
          <path d="m11 13 12 12" stroke="#242426" strokeWidth="4.4" />
          <path d="m18 20 9 9" stroke={graphite} strokeWidth="8" />
          <path d="m20 19 8 8" stroke="var(--limi-art-reflection, #828288)" strokeWidth="1.25" />
          <circle r="18.5" fill="#fff" stroke="#fff" strokeWidth="4" />
          <circle r="18" fill={glass(id)} stroke="#19191b" strokeWidth="3.2" />
          <path d="M-11-4Q-9-11-1-12" stroke="#fff" strokeWidth="3.4" />
        </g>
      </g>
    </>
  );
}

export function Filter({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={145} y={72} facing="left" angle={7} scale={.94} />
      <g data-part="sift" strokeWidth="1.5">
        <rect x="44" y="44" width="11" height="11" rx="3" transform="rotate(-16 50 50)" fill={paper} stroke={gray} />
        <circle cx="69" cy="34" r="6" fill={ink} stroke={silver} />
        <circle cx="83" cy="55" r="4" fill={shade} stroke="none" />
      </g>
      <path d="M36 72h67L78 101v17l-16 6v-23Z" fill={ceramic(id)} />
      <path d="M62 101h16v17l-16 6Z" fill={graphite} />
      <rect x="32" y="67" width="75" height="9" rx="4.5" fill={ink} stroke={paper} strokeWidth="2" />
      <path d="m55 81 10 11" stroke="#fff" strokeWidth="3" />
    </>
  );
}

export function Inbox({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={87} y={56} angle={-5} scale={.87} />
      <path d="M55 99 70 81h77l19 18Z" fill={gray} />
      <g data-part="post">
        <g transform="translate(4 0) rotate(12 150 78)">
          <rect x="121" y="56" width="62" height="41" rx="6" fill={paper} />
          <path d="m124 94 22-19h12l22 19" fill={silver} stroke={shade} />
          <path d="m122 60 25 19q5 4 10 0l25-19" fill={ceramic(id)} />
        </g>
      </g>
      <path d="M53 101q0-5 5-5h31l7 8h25l7-8h35q5 0 5 5v16q0 8-8 8H61q-8 0-8-8Z"
        fill={ceramic(id)} stroke="#777980" />
      <path d="M100 115h17" strokeWidth="3.5" />
    </>
  );
}

export function Trash({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={86} y={74} angle={-7} scale={.94} eyes="low" />
      <path d="M125 73h52l-4 44q-1 8-8 8h-28q-7 0-8-8Z" fill={ceramic(id)} />
      <path d="M140 86l2 27m9-27v27m11-27-2 27" stroke={gray} strokeWidth="3.2" />
      <path d="M123 73h56" stroke={graphite} strokeWidth="4" />
      <g data-part="lid">
        <g transform="rotate(18 174 65)">
          <path d="M137 57v-4q0-4 4-4h12q4 0 4 4v4" stroke={graphite} strokeWidth="3" />
          <rect x="117" y="56" width="62" height="8" rx="4" fill={silver} />
        </g>
      </g>
    </>
  );
}
