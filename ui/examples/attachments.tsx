import { useState } from 'react';
import { useLimiLocale, Attachments } from '@/components/ui';

export default function AttachmentsExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [files, setFiles] = useState<Pick<File, 'name' | 'size'>[]>([
    { name: (english ? "Manual.pdf" : "产品手册.pdf"), size: 385024 },
    { name: (english ? "Requirements.docx" : "需求说明.docx"), size: 83968 },
    { name: (english ? "Usage.xlsx" : "用量统计.xlsx"), size: 49152 },
  ]);
  return (
    <Attachments items={files}
      onAdd={added => setFiles(previous => [...previous, ...added])}
      onRemove={index => setFiles(previous => previous.filter((_, i) => i !== index))}
    />
  );
}
