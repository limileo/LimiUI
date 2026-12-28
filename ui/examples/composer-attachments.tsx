import { useRef, useState } from 'react';
import { useLimiLocale, Button, ModelPicker, Sender, type ComposerAttachment } from '@/components/ui';
import { useFileQueue } from '@/components/ui/blocks';
import { Icon } from '@/components/ui/icons';

// 演示队列只在本地运行。接入时用实际传输函数替换计时循环。
export default function ComposerAttachmentsExample({ photo = '/images/users/limi-avatar.png' }: { photo?: string }) {
  const { localize } = useLimiLocale();
  const examples: ComposerAttachment[] = [
    { id: 'a', name: localize("简报.pdf", "Brief.pdf"), size: 185703 },
    { id: 'b', name: localize("人像.png", "Photo.png"), src: photo },
    { id: 'c', name: localize("用量.xlsx", "Usage.xlsx"), size: 42120 },
    { id: 'd', name: localize("发布.pptx", "Launch.pptx"), size: 3981210 },
    { id: 'e', name: 'app.tsx', size: 3281 },
    { id: 'f', name: localize("演示.mp4", "Demo.mp4"), size: 7204491 },
  ];
  const [initial, setInitial] = useState(examples);
  const [model, choose] = useState('Pro');
  const [receipt, show] = useState('');
  const samples = useRef(new WeakMap<File, ComposerAttachment>());
  const interrupt = useRef<File | null>(null);
  const queue = useFileQueue(async (file, signal, report) => {
    for (let n = 1; n <= 20; n++) {
      await new Promise(resolve => setTimeout(resolve, 55));
      signal.throwIfAborted();
      if (file === interrupt.current && n === 10) {
        interrupt.current = null;
        throw Error(localize("模拟中断", "Simulate interruption"));
      }
      report(n * 5);
    }
    return file.name;
  });
  const items = [...initial, ...queue.items.map(row => {
    const example = samples.current.get(row.file);
    return example ? { ...row, size: example.size, src: example.src } : row;
  })];
  function remove(id: string) {
    if (initial.some(item => item.id === id)) setInitial(list => list.filter(item => item.id !== id));
    else queue.remove(id);
  }
  function replay(fail: boolean) {
    show('');
    setInitial([]);
    // 保留用户自己选的附件，只重播示例文件。
    queue.items.filter(row => samples.current.has(row.file)).forEach(row => queue.remove(row.id));
    const files = examples.map(example => {
      const file = new File([], example.name);
      samples.current.set(file, example);
      return file;
    });
    interrupt.current = fail ? files[1] : null;
    queue.add(files);
  }
  const error = items.find(item => item.state === 'error');
  const current = items.find(item => item.state === 'uploading');
  return <div style={{ width: '100%', display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
    <Sender attachments={{ items, onRemove: remove, onRetry: queue.retry }}
      onFiles={files => { show(''); queue.add(files); }}
      placeholder={localize("拖入图片或文件，输入你的问题…", "Drop files here or ask a question…")}
      prefix={<ModelPicker items={[{id:'Pro',name:'Pro'},{id:'Flash',name:'Flash'}]} value={model} onChange={choose}/>}
      onSubmit={text => {
        const count = items.length;
        const files = localize(`${count} 个附件`, `${count} ${count === 1 ? 'attachment' : 'attachments'}`);
        show([localize('本地演示', 'Local demo'), model, files, text].join(' · '));
        setInitial([]);
        queue.items.forEach(row => queue.remove(row.id));
      }}/>
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--limi-space-2)' }}>
      <Button size="sm" variant="secondary" onClick={() => replay(false)}><Icon name="reset" size={14} animated/>{localize("重播上传", "Replay upload")}</Button>
      <Button size="sm" variant="ghost" onClick={() => replay(true)}>{localize("模拟中断", "Simulate interruption")}</Button>
      <small role="status" style={{ marginInlineStart: 'auto', overflowWrap: 'anywhere', font: 'var(--limi-font-caption)',
        color: error ? 'var(--limi-negative)' : 'var(--limi-fg-muted)' }}>
        {error ? error.name + localize(" 失败，请重试或移除", " failed. Retry or remove.") : current ? localize("正在处理 ", "Processing ") + current.name : receipt || localize("仅本地演示", "Local demo only")}
      </small>
    </div>
  </div>;
}
