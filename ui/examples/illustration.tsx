import { useLimiLocale, Illustration } from '@/components/ui';

export default function IllustrationDemo() {
  const { localize } = useLimiLocale();
  return <Illustration aria-label={localize("智能助手", "AI assistant")} />;
}
