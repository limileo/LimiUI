import { useEffect, useState } from 'react';
import { useLimiLocale, Button, FileCard } from '@/components/ui';

export default function FileCardExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [progress, setProgress] = useState(100);
  const [removed, setRemoved] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (removed || progress < 0 || progress >= 100) return;
    const timer = setTimeout(() => setProgress(progress + 10), 240);
    return () => clearTimeout(timer);
  }, [progress, removed]);

  if (removed) {
    return <Button variant="secondary" onClick={() => { setRemoved(false); setProgress(100); }}>{english ? "Restore file" : "恢复文件"}</Button>;
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, justifyItems: 'center', width: '100%' }}>
      <FileCard name={english ? "Research.txt" : "调研摘要.txt"} size={1536}
        status={progress < 0 ? 'error' : progress < 100 ? 'uploading' : 'ready'}
        progress={progress} onRetry={() => setProgress(0)}
        onOpen={() => setOpen(!open)} onRemove={() => { setRemoved(true); setOpen(false); }} />
      {open && <div>{english ? "Participants want offline access and cross-device sync." : "受访者最关注离线访问和跨设备同步。"}</div>}
      {progress === 100 && <Button size="sm" variant="soft" onClick={() => {
        setOpen(false);
        setProgress(-1);
      }}>{english ? "Simulate upload failure" : "模拟上传失败"}</Button>}
    </div>
  );
}
