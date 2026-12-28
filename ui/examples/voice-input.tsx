import { useState } from 'react';
import { useLimiLocale, SegmentedControl, VoiceInput, Textarea } from '@/components/ui';

export default function VoiceInputExample() {
  const english = useLimiLocale().locale === 'en-US';
  const [draft, set] = useState('');
  const [variant, setVariant] = useState<'button' | 'panel' | 'icon'>('button');
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <div style={{ justifySelf: 'center' }}>
        <SegmentedControl
          label={english ? "Voice input style" : "语音输入样式"}
          value={variant}
          onChange={setVariant}
          options={[
            { value: 'icon', label: (english ? "Icon" : "图标式") },
            { value: 'button', label: (english ? "Button" : "按钮式") },
            { value: 'panel', label: (english ? "Panel" : "面板式") },
          ]}
        />
      </div>
      <div style={{ display: 'grid', placeItems: 'center', minHeight: 96, minWidth: 0 }}>
        <VoiceInput variant={variant} buttonLabel={variant === 'button' ? 'Tap to speak' : undefined} onConfirm={set} />
      </div>
      <Textarea
        aria-label={english ? "Message draft" : "消息草稿"}
        value={draft}
        placeholder={english ? "You can also type here" : "也可以直接打字"}
        onChange={(e) => set(e.target.value)}
      />
      <small>{english ? "Recordings stay on this device. Transcription is off." : "录音保留在本机，演示未连接转写服务。"}</small>
    </div>
  );
}
