import { useLimiLocale, Input } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return <Input aria-label={localize("项目名称", "Project name")} placeholder={localize("请输入项目名称", "Enter a project name")} maxLength={32} />;
}
