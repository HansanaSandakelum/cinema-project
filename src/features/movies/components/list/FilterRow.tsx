import { useTranslation } from 'react-i18next';
import { addDays, type CinemaDate } from '@/shared/lib/dates';
import { Select } from '@/shared/ui/Select';
import { WordTabs } from '@/shared/ui/WordTabs';
import { categoryOf } from '../../model/catalogue';
import type { Movie } from '../../model/schemas';
import { useDayName } from '../useMovieFacts';
import { SearchField } from './SearchField';
import type { useCatalogueFilters } from './useCatalogueFilters';

interface FilterRowProps {
  movies: readonly Movie[];
  today: CinemaDate;
  state: ReturnType<typeof useCatalogueFilters>;
}

const unique = (words: string[]) =>
  [...new Set(words)].map((word) => ({ value: word, label: word }));

export function FilterRow({ movies, today, state }: FilterRowProps) {
  const { t } = useTranslation('movies');
  const dayName = useDayName(today);
  const { filters, set } = state;
  const week = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
      <WordTabs
        label={t('list.category')}
        options={[{ value: '', label: t('list.all') }, ...unique(movies.map(categoryOf))]}
        value={filters.category ?? ''}
        onChange={(value) => set('category', value)}
        mark="colour"
      />
      <div className="flex flex-wrap items-center gap-x-4.5 gap-y-1">
        <Select
          compact
          label={t('list.language')}
          options={[
            { value: '', label: t('list.anyLanguage') },
            ...unique(movies.map(({ language }) => language)),
          ]}
          value={filters.language ?? ''}
          onChange={(event) => set('language', event.target.value)}
        />
        <Select
          compact
          label={t('list.day')}
          options={[
            { value: '', label: t('list.anyDay') },
            ...week.map((date) => ({ value: date, label: dayName(date) })),
            { value: 'soon', label: t('home.comingSoon') },
          ]}
          value={filters.day ?? ''}
          onChange={(event) => set('day', event.target.value)}
        />
        <SearchField value={filters.q ?? ''} onChange={(value) => set('q', value)} />
      </div>
    </div>
  );
}
