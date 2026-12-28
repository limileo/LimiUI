import { useState } from 'react';
import { useLimiLocale, Button, SearchField, Toolbar } from '@/components/ui';

export default function Example() {
  const { localize } = useLimiLocale();
  const [query, setQuery] = useState('');
  return (
    <Toolbar size="md">
      <SearchField placeholder={localize("搜索项目", "Find a project")} value={query} onChange={e => setQuery(e.target.value)} />
      <Button variant="secondary" disabled={!query} onClick={() => setQuery('')}>{localize("重置", "Reset")}</Button>
    </Toolbar>
  );
}
