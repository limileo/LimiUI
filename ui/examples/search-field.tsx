import { useLimiLocale, SearchField } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  return <SearchField placeholder={localize("搜索模型", "Find a model")} name="search" />;
}
