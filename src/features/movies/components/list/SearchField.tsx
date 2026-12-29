import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { SearchIcon } from '@/shared/ui/icons';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/** Search as you type. The address follows the field, so the field itself is not controlled. */
export function SearchField({ value, onChange }: SearchFieldProps) {
  const { t } = useTranslation('movies');
  const { key, state } = useLocation();
  const input = useRef<HTMLInputElement>(null);
  const wanted = (state as { focusSearch?: boolean } | null)?.focusSearch;

  // The address can also change from outside, for example with "Show all movies".
  useEffect(() => {
    const field = input.current;
    if (field && document.activeElement !== field) field.value = value;
  }, [value, key]);

  useEffect(() => {
    if (wanted) input.current?.focus();
  }, [wanted, key]);

  return (
    <label className="flex h-11 items-center gap-2 border-b border-line-strong transition-colors focus-within:border-action">
      <SearchIcon className="shrink-0 text-mist" />
      <span className="sr-only">{t('list.search')}</span>
      <input
        ref={input}
        type="search"
        defaultValue={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full w-40 min-w-0 bg-transparent font-medium focus:outline-none"
      />
    </label>
  );
}
