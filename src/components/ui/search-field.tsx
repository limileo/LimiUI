'use client';

import { useLimiLocale } from './locale';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Icon } from './icons';
import { Input } from './inputs/text';

export type SearchFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
  inputClassName?: string;
};

export const SearchField = /* @__PURE__ */ forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { className, inputClassName, 'aria-label': label, ...field }, ref,
) {
  const { t } = useLimiLocale();
  const fallback = field.id || field['aria-labelledby'] ? undefined : field.placeholder || t('搜索');
  return (
    <span className={['filter-search', className].filter(Boolean).join(' ')}>
      <Icon name="search" className="filter-search-icon" size={16} />
      <Input {...field} ref={ref} type="search" aria-label={label ?? fallback}
        className={['filter-search-input', inputClassName].filter(Boolean).join(' ')} />
    </span>
  );
});
