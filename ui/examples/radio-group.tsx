import { useLimiLocale, RadioGroup } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return (
    <RadioGroup className="quality-options" label={localize("输出质量", "Quality")} defaultValue="standard" options={[
      { value: 'draft', label: localize("草稿", "Draft") },
      { value: 'standard', label: localize("标准", "Standard") },
      { value: 'hd', label: localize("高清", "HD") },
      { value: 'uhd', label: localize("超清", "Ultra HD"), disabled: true },
    ]} />
  );
}
