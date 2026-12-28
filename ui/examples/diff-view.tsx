import { useState } from 'react';
import { useLimiLocale, DiffView, type DiffFile } from '@/components/ui';

export default function DiffViewExample() {
  const { localize } = useLimiLocale();
  const [files, set] = useState<DiffFile[]>([
    {
      id: 'intro',
      name: localize("产品简介.md", "Overview.md"),
      mode: 'text',
      before: localize("让所有团队能够快速创建应用。", "Help every team create apps faster."),
      after: localize("帮团队快速搭建 AI 应用。", "Build AI apps faster with your team."),
    },
    {
      id: 'code',
      name: 'config.ts',
      mode: 'lines',
      before: 'const retries = 0;\nexport { retries };',
      after: 'const retries = 2;\nexport { retries };',
    },
  ]);
  return (
    <DiffView
      files={files}
      onDecision={(id, decision) =>
        set(
          files.map((f) => (f.id === id ? { ...f, decision: decision === 'reset' ? undefined : decision } : f)),
        )
      }
    />
  );
}
