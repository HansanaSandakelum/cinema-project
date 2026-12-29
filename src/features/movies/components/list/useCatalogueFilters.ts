import { useSearchParams } from 'react-router';
import type { CatalogueFilters } from '../../model/catalogue';

const keys = ['category', 'language', 'day', 'q'] as const;
export type FilterKey = (typeof keys)[number];

const setParam = { replace: true, preventScrollReset: true };

/** The filters of the movies page live in the address, so that a page can be shared. */
export function useCatalogueFilters() {
  const [params, setParams] = useSearchParams();
  const filters: CatalogueFilters = Object.fromEntries(
    keys.map((key) => [key, params.get(key) ?? undefined]),
  );
  return {
    filters,
    set: (key: FilterKey, value: string) =>
      setParams((old) => {
        if (value) old.set(key, value);
        else old.delete(key);
        return old;
      }, setParam),
    clear: () => setParams({}, setParam),
  };
}
