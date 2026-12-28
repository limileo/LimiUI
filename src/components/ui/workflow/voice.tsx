'use client';
import { useLimiLocale } from '../locale';
import { useEffect, useState, useRef } from 'react';
import { Button } from '../actions';
import { Icon } from '../icons';
import { Textarea } from '../inputs/text';

export type VoiceInputProps = {
  variant?: 'panel' | 'button' | 'icon';
  buttonLabel?: string;
  onActiveChange?: (active: boolean) => void;
  maxLength?: number;
  maxSeconds?: number;
  onRecord?: (audio: Blob) => void;
  transcribe?: (audio: Blob, signal: AbortSignal) => Promise<string>;
  onConfirm?: (draft: string) => void;
};
type Capture = {
  controller: AbortController;
  stream?: MediaStream;
  recorder?: MediaRecorder;
  context?: AudioContext;
  timer?: number;
  url?: string;
};
function release(c: Capture) {
  window.clearInterval(c.timer);
  if (c.recorder?.state === 'recording') c.recorder.stop();
  c.stream?.getTracks().forEach((track) => track.stop());
  if (c.context && c.context.state !== 'closed') void c.context.close().catch(() => {});
}
function dispose(c: Capture) {
  c.controller.abort();
  release(c);
  if (c.url) URL.revokeObjectURL(c.url);
}
const seconds = (n: number) => [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':');
const silence = () => Array(22).fill(0) as number[];
const phaseLabels = {
  idle: '',
  permission: '等待麦克风授权',
  recording: '录音中',
  saving: '保存录音中',
  transcribing: '正在转写',
  review: '录音预览',
} as const;

function Waveform({ levels, compact = false }: { levels: number[]; compact?: boolean }) {
  return (
    <span className="limi-wave" aria-hidden>
      {(compact ? levels.slice(-8) : levels).map((n, i) => (
        <i key={i} style={{ height: compact ? 3 + n * 14 : 4 + n * 30 }} />
      ))}
    </span>
  );
}

function Playback({ src }: { src?: string }) {
  const { t } = useLimiLocale();
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, set] = useState(false);
  const [error, warn] = useState(false);
  return (
    <div>
      <audio
        ref={ref}
        src={src}
        onPlay={() => set(true)}
        onPause={() => set(false)}
        onEnded={() => set(false)}
      />
      <Button
        size="sm"
        variant="soft"
        onClick={() => {
          const player = ref.current;
          if (!player) return;
          if (playing) player.pause();
          else {
            warn(false);
            player.play().catch(() => warn(true));
          }
        }}
      >
        {playing ? t('暂停试听') : t('试听录音')}
      </Button>
      {error && <small role="alert">{t('当前浏览器无法播放录音。')}</small>}
    </div>
  );
}
export function VoiceInput({
  variant = 'panel',
  buttonLabel,
  onActiveChange,
  maxLength,
  maxSeconds = 120,
  onRecord,
  transcribe,
  onConfirm,
}: VoiceInputProps) {
  const { t } = useLimiLocale();
  const session = useRef<Capture | null>(null);
  const root = useRef<HTMLElement>(null);
  const [phase, set] = useState<keyof typeof phaseLabels>('idle');
  const phaseLabel = phase === 'idle' ? '' : t(phaseLabels[phase]);
  const previousPhase = useRef(phase);
  const button = variant === 'button' && phase !== 'review';
  const recording = phase === 'recording';
  const icon = variant === 'icon';
  const active = phase !== 'idle';
  useEffect(() => { onActiveChange?.(active); }, [active, onActiveChange]);
  const label =
    phase === 'idle'
      ? buttonLabel?.trim() || t('点击说话')
      : phase === 'permission'
        ? t('等待授权')
        : phaseLabel;
  const [duration, time] = useState(0);
  const [wave, draw] = useState(silence);
  const [error, warn] = useState('');
  const [draft, edit] = useState('');
  const tooLong = maxLength != null && draft.trim().length > maxLength;
  const limit = Number.isFinite(maxSeconds) ? Math.max(1, Math.floor(maxSeconds)) : 120;
  useEffect(() => {
    // 仅在原控件卸载、焦点丢失时回焦，转写完成时不打断其他输入。
    if (
      previousPhase.current !== phase &&
      (icon || phase === 'idle' || phase === 'review') &&
      document.activeElement === document.body
    ) {
      root.current?.querySelector('button')?.focus({ preventScroll: true });
    }
    previousPhase.current = phase;
  }, [phase, icon]);
  useEffect(
    () => () => {
      if (session.current) dispose(session.current);
    },
    [],
  );
  function reset() {
    if (session.current) dispose(session.current);
    session.current = null;
    edit('');
    time(0);
    draw(silence());
    set('idle');
    warn('');
  }
  function stop() {
    const c = session.current;
    if (c?.recorder?.state === 'recording') {
      set('saving');
      release(c);
    }
  }
  async function start() {
    if (session.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      warn(t('当前环境无法录音，请使用 HTTPS 或本机浏览器，也可以直接打字。'));
      return;
    }
    set('permission');
    warn('');
    const c: Capture = { controller: new AbortController() };
    session.current = c;
    const { signal } = c.controller;
    function fail(message: string) {
      if (!signal.aborted) {
        reset();
        warn(message);
      }
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (signal.aborted) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      c.stream = stream;
      const recorder = new MediaRecorder(stream);
      c.recorder = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (!signal.aborted && e.data.size) chunks.push(e.data);
      };
      recorder.onerror = () => fail(t('录音中断，请检查麦克风后重试。'));
      recorder.onstop = async () => {
        if (signal.aborted) return;
        release(c);
        const audio = new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type });
        if (!audio.size) {
          fail(t('未获取到声音，请重新录音。'));
          return;
        }
        c.url = URL.createObjectURL(audio);
        set(transcribe ? 'transcribing' : 'review');
        try {
          onRecord?.(audio);
          if (transcribe) {
            const text = await transcribe(audio, signal);
            if (!signal.aborted) edit(text);
          }
        } catch {
          if (!signal.aborted) warn(t('处理失败，可回放录音或手动输入。'));
        } finally {
          if (!signal.aborted) set('review');
        }
      };
      let meter: AnalyserNode | undefined;
      try {
        c.context = new AudioContext();
        meter = c.context.createAnalyser();
        meter.fftSize = 256;
        c.context.createMediaStreamSource(stream).connect(meter);
      } catch {
        /* 部分浏览器只支持录制，保留计时与回放。 */
      }
      recorder.start();
      set('recording');
      const started = performance.now();
      const data = new Uint8Array(256);
      c.timer = window.setInterval(() => {
        const elapsed = Math.floor((performance.now() - started) / 1000);
        time(Math.min(limit, elapsed));
        if (elapsed >= limit) {
          stop();
          return;
        }
        if (meter) {
          meter.getByteTimeDomainData(data);
          const level = Math.min(
            1,
            Math.sqrt(data.reduce((sum, n) => sum + (n - 128) ** 2, 0) / data.length) / 32,
          );
          draw((old) => [...old.slice(1), level]);
        }
      }, 100);
    } catch {
      fail(t('无法使用麦克风，请检查录音权限或改用文字。'));
    }
  }
  return (
    <section
      ref={root}
      className="limi-flow limi-voice squircle"
      aria-label={t('语音输入')}
      data-variant={variant}
      data-phase={phase}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && active && (icon || phase !== 'review') && !e.nativeEvent.isComposing) {
          e.stopPropagation();
          reset();
        }
      }}
    >
      {icon && phase !== 'review' ? (
        <div className="limi-dictation">
          {active ? <>
            <button type="button" className="limi-chat-control" aria-label={t('取消录音')} onClick={reset}>
              <Icon name="close" size={16}/>
            </button>
            <span role="status" className={recording ? 'limi-voice-status' : undefined}>{phaseLabel}</span>
            {recording && <>
              <Waveform levels={wave}/>
              <time>{seconds(duration)}</time>
              <button type="button" aria-label={t('完成录音')} className="limi-chat-control limi-dictation-done" onClick={stop}>
                <Icon name="check" size={17}/>
              </button>
            </>}
          </> : <button type="button" className="limi-chat-control" onClick={start}
            aria-label={buttonLabel || t('开始语音输入')} title={buttonLabel || t('开始语音输入')}>
            <Icon name="mic" size={17} animated/>
          </button>}
        </div>
      ) : button ? (
        <div className="limi-voice-actions">
          <button
            type="button"
            className="limi-voice-button limi-interactive"
            aria-label={phase === 'idle' ? undefined : recording ? t('完成录音') : phaseLabel + t('，取消')}
            onClick={phase === 'idle' ? start : recording ? stop : reset}
          >
            <span className="limi-voice-disc limi-icon-pair" aria-hidden>
              <span data-visible={phase === 'idle'}>
                <Icon name="mic" size={17} />
              </span>
              <span data-visible={recording} className="limi-voice-stop" />
              <span data-visible={phase !== 'idle' && !recording}>
                <Icon name="close" size={17} />
              </span>
            </span>
            {recording ? (
              <span className="limi-voice-meter">
                <Waveform levels={wave} compact />
                <time>{seconds(duration)}</time>
              </span>
            ) : (
              <span key={phase} className="limi-voice-label">
                {label}
              </span>
            )}
          </button>
          {recording && (
            <Button variant="ghost" onClick={reset}>
              {t('取消')}
            </Button>
          )}
          <span className="limi-voice-status" role="status">
            {phaseLabel}
          </span>
        </div>
      ) : phase === 'idle' ? (
        <Button variant="soft" onClick={start}>
          <Icon name="mic" animated size={16} />
          {t('开始录音')}
        </Button>
      ) : (
        <>
          <header>
            <strong role="status">{phaseLabel}</strong>
            <time>{seconds(duration)}</time>
          </header>
          {recording && <Waveform levels={wave} />}
          {phase === 'review' && (
            <>
              <Playback src={session.current?.url} />
              {(onConfirm || transcribe) && (
                <Textarea
                  aria-label={t('语音草稿')}
                  rows={2}
                  placeholder={transcribe ? t('输入或校对录音内容') : t('未接入转写服务，可试听后输入文字')}
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                />
              )}
            </>
          )}
          {phase === 'review' && tooLong && <small role="alert">{t('文字超过剩余长度，请缩短至')} {maxLength} {t('字以内。')}</small>}
          <footer>
            <Button variant="ghost" size="sm" onClick={reset}>
              {phase === 'review' ? t('丢弃') : t('取消')}
            </Button>
            {recording && (
              <Button size="sm" onClick={stop}>
                <Icon name="stop" size={14} />
                {t('完成录音')}
              </Button>
            )}
            {phase === 'review' && onConfirm && (
              <Button
                size="sm"
                disabled={!draft.trim() || tooLong}
                onClick={() => {
                  onConfirm(draft.trim());
                  reset();
                }}
              >
                {t('使用文字')}
              </Button>
            )}
          </footer>
        </>
      )}
      {error && <small role="alert">{error}</small>}
    </section>
  );
}
