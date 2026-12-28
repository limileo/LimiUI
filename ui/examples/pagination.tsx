import { useState } from 'react';
import { useLimiLocale, Pagination } from '@/components/ui';

export default function PaginationDemo() {
  const { localize } = useLimiLocale();
  const [page, setPage] = useState(2);
  const total = 48;
  const size = 10;
  const range = `${(page - 1) * size + 1}–${Math.min(page * size, total)}`;
  return (
    <div style={{ display: 'grid', width: '100%', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, textAlign: 'center' }}>
      <Pagination count={Math.ceil(total / size)} page={page} onChange={setPage} />
      <span role="status" style={{ fontSize: 12, color: 'var(--limi-fg-muted)' }}>
        {localize(`第 ${range} 条，共 ${total} 条`, `${range} of ${total} items`)}
      </span>
    </div>
  );
}
