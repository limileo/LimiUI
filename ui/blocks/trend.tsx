import { useLimiLocale } from '@/components/ui';
import { TrendChart } from '@/components/ui/blocks';

export default function TrendExample() {
  const english = useLimiLocale().locale === 'en-US';
  const points = [12,18,14,22,31,25,41,33,28,37,35,52,48,60].map((value, i) => ({ label: '12/' + (i+1), value: value * 100 }));
  return <TrendChart title={english ? "Calls in the last 14 days" : "近 14 天调用"} points={points} />;
}
