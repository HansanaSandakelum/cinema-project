import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { DataTable, type TableColumn, type TableSort } from '@/shared/ui/DataTable';
import { ErrorState } from '@/shared/ui/ErrorState';
import type { TablePaging } from '@/shared/ui/TablePages';

export interface AdminColumn<Row> extends TableColumn<Row> {
  /** Makes the column sortable by this value. Only for lists that arrive whole. */
  sortBy?: (row: Row) => string | number;
}

interface AdminTableProps<Row> {
  caption: string;
  query: {
    data: { items: Row[] } | undefined;
    error: unknown;
    isFetching: boolean;
    refetch: () => unknown;
  };
  columns: readonly AdminColumn<Row>[];
  rowKey: (row: Row) => string;
  /** The name of a row, for its Open button. */
  rowName: (row: Row) => string;
  onOpen: (id: string) => void;
  /** The word on the button of each row. */
  openWord?: string;
  openId: string | undefined;
  empty: ReactNode;
  paging?: TablePaging | undefined;
}

/** A staff list with its loading, empty and error states, and a button that opens each row. */
export function AdminTable<Row>(props: AdminTableProps<Row>) {
  const { caption, query, columns, rowKey, rowName, onOpen, openWord, openId, empty, paging } =
    props;
  const { t } = useTranslation('admin');
  const { sort, setSort } = useSort();
  if (query.error && !query.data) {
    return (
      <ErrorState
        error={query.error}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }
  const word = openWord ?? t('edit');
  const sortBy = columns.find(({ key }) => key === sort?.key)?.sortBy;
  const rows = sortRows(query.data?.items ?? [], sortBy, sort?.direction);
  return (
    <DataTable
      caption={caption}
      loading={!query.data}
      rows={rows}
      rowKey={rowKey}
      selectedKey={openId}
      empty={empty}
      sort={sort}
      onSort={setSort}
      {...(paging && { paging })}
      columns={[
        ...columns.map((column) => ({ ...column, sortable: Boolean(column.sortBy) })),
        {
          key: 'open',
          header: word,
          align: 'right',
          cell: (row) => (
            <button
              type="button"
              data-open={rowKey(row)}
              aria-label={`${word} ${rowName(row)}`}
              onClick={() => onOpen(rowKey(row))}
              className="min-h-11 font-semibold underline underline-offset-4 hover:text-action"
            >
              {word}
            </button>
          ),
        },
      ]}
    />
  );
}

export function sortRows<Row>(
  rows: readonly Row[],
  by: ((row: Row) => string | number) | undefined,
  direction: TableSort['direction'] = 'ascending',
): Row[] {
  if (!by) return [...rows];
  const sign = direction === 'ascending' ? 1 : -1;
  return rows.toSorted((left, right) => {
    const [a, b] = [by(left), by(right)];
    const order =
      typeof a === 'string' || typeof b === 'string'
        ? String(a).localeCompare(String(b))
        : a === b // Two "no limit" values are both endless.
          ? 0
          : a - b;
    return order * sign;
  });
}

/** The sorting is in the address: `?sort=price` or `?sort=-price`. */
function useSort() {
  const [params, setParams] = useSearchParams();
  const text = params.get('sort');
  const sort: TableSort | undefined = text
    ? { key: text.replace(/^-/, ''), direction: text.startsWith('-') ? 'descending' : 'ascending' }
    : undefined;
  const setSort = ({ key, direction }: TableSort) =>
    setParams(
      (now) => {
        now.set('sort', direction === 'descending' ? `-${key}` : key);
        return now;
      },
      { replace: true, preventScrollReset: true },
    );
  return { sort, setSort };
}
