import { useLimiLocale, PasswordInput } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return <PasswordInput aria-label={localize("密码示例", "Sample password")} autoComplete="off" placeholder={localize("输入密码", "Enter password")} defaultValue="LimiUI" />;
}
