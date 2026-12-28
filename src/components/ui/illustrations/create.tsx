import { Assistant, ceramic, glass, graphite, gray, ink, mark, paper, shade, type SceneProps } from './parts';

export function Chat({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={94} y={81} angle={-5} scale={.94} />
      <g data-part="reply">
        <path d="M151 25h16q23 0 23 22t-23 22h-13l-16 9 2-12q-13-4-13-20 0-21 24-21Z"
          fill={ceramic(id)} stroke="#808188" />
        {[146, 159, 172].map(x => <circle key={x} data-part="dot" cx={x} cy="47" r="3.5" fill={ink} stroke="none" />)}
      </g>
    </>
  );
}

export function Images({ id }: SceneProps) {
  return (
    <>
      <g transform="rotate(-10 91 72)">
        <rect x="42" y="34" width="85" height="82" rx="7" fill={shade} stroke={gray} />
      </g>
      <g transform="rotate(5 99 69)">
        <rect x="58" y="26" width="88" height="88" rx="7" fill={paper} stroke={gray} />
        <rect x="66" y="34" width="72" height="60" rx="3" fill={glass(id)} stroke="none" />
        <circle data-part="sun" cx="112" cy="51" r="8" fill={gray} stroke="none" />
        <path d="m66 82 21-28 28 40H66Z" fill={shade} stroke="none" />
        <path d="m79 65 8-11 10 14-8-3-4 3Z" fill={paper} stroke="none" />
        <path d="m86 94 29-25 23 19v6Z" fill={gray} stroke="none" />
        <path d="M92 104h19" stroke={shade} strokeWidth="3" />
      </g>
      <Assistant id={id} x={145} y={93} scale={.81} angle={5} facing="left" />
    </>
  );
}

export function Upload({ id }: SceneProps) {
  return (
    <>
      <path d="M33 96C12 58 42 23 65 35S71 61 59 51 84 16 129 38"
        stroke="var(--limi-art-trail, #a6a7ad)" strokeDasharray="3 5" />
      <Assistant id={id} x={91} y={86} angle={-8} scale={.92} />
      <g data-part="launch">
        <path d="m116 39 76-17-24 50-23-13-10 7-1-16Z" fill={ceramic(id)} />
        <path d="m134 50 58-28-50 34-7 10Z" fill={shade} />
        <path d="m142 56 3 3-10 7Z" fill={ink} />
        <path d="m148 57 17 9" stroke="#fff" strokeWidth="2.5" />
      </g>
    </>
  );
}

export function Favorites({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={100} y={71} angle={-6} eyes="smile" />
      <g data-part="star">
        <g transform="rotate(10 155 98)">
          <path d="M150 69q4-8 8 0l8 16 18 3q8 1 2 7l-13 13 3 18q1 7-6 4l-16-9-17 9q-6 3-5-4l3-18-13-13q-6-6 2-7l18-3Z"
            stroke="#fff" strokeWidth="2.7" fill={ink} />
          <path d="m131 92 14-2 9-17" stroke="#78787d" strokeWidth="2.4" />
        </g>
      </g>
      <path d="M168 60l3-6m5 13 7-3" stroke={mark} strokeWidth="2.6" />
    </>
  );
}

export function Drafts({ id }: SceneProps) {
  return (
    <>
      <Assistant id={id} x={92} y={64} angle={-4} scale={.94} eyes="low" />
      <path d="M69 122q7-17 11-8l2 7q3 4 7-3t6-1q1 5 5 2l8-3" stroke={mark} strokeWidth="2.6" />
      <g transform="translate(115 120) rotate(39)">
        <g data-part="write">
          <path d="M-10-20v-66q0-6 6-6h8q6 0 6 6v66L0 0Z" fill={ceramic(id)} />
          <path d="M-10-72h20v-8h-20Zm0 52h20L0 0Z" fill={graphite} />
          <path d="M-4-66v39" stroke="#fff" strokeWidth="3" />
        </g>
      </g>
    </>
  );
}
