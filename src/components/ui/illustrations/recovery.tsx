import { Assistant, Signal, ceramic, gray, ink, mark, paper, shade, silver, type SceneProps } from './parts';

export function Offline({ id }: SceneProps) {
  return (
    <>
      <path d="M70 104C21 116 28 57 71 62m80 42c52 14 45-49 1-42" stroke={mark} strokeWidth="4.8" />
      <Assistant id={id} x={112} y={56} angle={-3} scale={.89} eyes="low" />
      <g data-part="unplug">
        <g transform="rotate(11 70 105)">
          <path d="M82 100h14m-14 11h14" stroke={mark} strokeWidth="4" />
          <path d="M83 92H70c-19 0-19 27 0 27h13Z" fill={ceramic(id)} />
          <rect x="77" y="89" width="8" height="33" rx="3" fill={ink} />
        </g>
      </g>
      <g transform="rotate(-11 151 105)">
        <path d="M138 92h13c19 0 19 27 0 27h-13Z" fill={ceramic(id)} />
        <rect x="136" y="89" width="8" height="33" rx="3" fill={ink} />
        <path d="M151 100v11m6-9v7" stroke={gray} />
      </g>
      <Signal d="m108 106-4-7m14 7 4-7m-9 3V92" />
    </>
  );
}

export function Locked({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={134} y={70} facing="left" angle={5} scale={.98} />
      <g data-part="lock">
        <path d="M52 88V73c0-29 44-29 44 0v15h-10V73c0-16-24-16-24 0v15Z" fill={shade} />
        <path d="M57 73q0-14 13-16" stroke="#fff" strokeWidth="2.8" />
        <rect x="42" y="80" width="64" height="46" rx="9" fill={ceramic(id)} />
        <path d="M49 96v-5q0-5 5-5h20" stroke="#fff" strokeWidth="3" />
        <path d="M71 104a6 6 0 1 1 6 0l1 8h-8Z" fill={ink} />
      </g>
    </>
  );
}

export function Lost({ id }: SceneProps) {
  return (
    <>
      <rect x="75" y="22" width="8" height="103" rx="4" fill={shade} stroke={gray} />
      <g data-part="sign">
        <g transform="rotate(7 79 43)">
          <path d="M42 30h77l14 13-14 13H42Z" fill={ink} stroke={paper} />
          <path d="M89 43h25m-6-6 6 6-6 6" stroke="#fff" strokeWidth="3.2" />
          <circle cx="79" cy="43" r="2.3" fill={shade} stroke="none" />
        </g>
      </g>
      <g transform="rotate(-7 79 77)">
        <path d="M44 64h58v26H44L29 77Z" fill={ceramic(id)} />
        <path d="M66 77H45m6-6-6 6 6 6" strokeWidth="3.2" />
        <circle cx="79" cy="77" r="1.8" fill={gray} stroke="none" />
      </g>
      <Assistant id={id} x={144} y={94} angle={9} scale={.8} facing="left" />
      <path data-part="wonder" d="M155 36c0-12 18-12 18 0 0 8-9 5-9 13m0 8v.4" stroke={mark} strokeWidth="4" />
    </>
  );
}

export function ErrorPage({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={97} y={69} angle={6} eyes="low" />
      <g data-part="warning">
        <path d="M141 71q7-12 14 0l26 45q6 11-7 11h-52q-13 0-7-11Z"
          fill={ink} stroke="#fff" strokeWidth="2.75" />
        <path d="M148 86v16m0 12v.3" stroke="#fff" strokeWidth="5.6" />
      </g>
    </>
  );
}

export function Maintenance({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={94} y={74} angle={-6} scale={.97} />
      <g data-part="tool">
        <path d="M148 80c-14-12-9-34 9-39l-5 17 10 10 15-4 5-17c14 16 3 39-17 39l-20 36q-5 9-14 4t-4-14Z"
          fill={ceramic(id)} />
        <path d="m154 87-11 20" stroke="#fff" strokeWidth="4" />
        <circle cx="136" cy="117" r="4" fill={silver} />
      </g>
      <Signal d="m132 35 3-9m5 13 8-6" />
    </>
  );
}
