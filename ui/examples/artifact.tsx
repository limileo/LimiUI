import { Artifact } from '@/components/ui';

const colors = ['#161616', '#535353', '#999999', '#D4D4D4', '#F3F3F3'];
const code = colors.map((color, i) => `  --gray-${9 - i * 2}: ${color};`).join('\n');
const source = `:root {\n${code}\n}`;

function download() {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/css' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'palette.css';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Example() {
  return (
    <Artifact title="palette.css" language="css" code={source} onDownload={download}
      preview={<div style={{ display: 'flex', gap: 4 }}>
        {colors.map(color => (
          <div key={color} title={color} aria-label={color} role="img"
            style={{ background: color, flex: 1, height: 60, borderRadius: 'var(--limi-radius-control)' }} />
        ))}
      </div>} />
  );
}
