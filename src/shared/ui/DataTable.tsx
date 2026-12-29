import type { ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { SortIcon } from './icons';
import { Skeleton, SkeletonGroup } from './Skeleton';
import { TablePages, type TablePaging } from './TablePages';

export interface TableSort {
  key: string;
  direction: 'ascending' | 'descending';
}

export interface TableColumn<Row> {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right';
}

interface DataTableProps<Row> {
  /** Names the table for screen readers. */
  caption: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  loading?: boolean;
  /** Shown when there are no rows. Say what to do next. */
  empty: ReactNode;
  /** Sorting and paging belong in the address, so the page owns them. */
  sort?: TableSort | undefined;
  onSort?: (sort: TableSort) => void;
  paging?: TablePaging;
  selectedKey?: string | undefined;
}

const cellClass = (align: 'left' | 'right' | undefined) =>
  cx('px-3.5 py-3', align === 'right' ? 'text-right' : 'text-left');

export function DataTable<Row>(props: DataTableProps<Row>) {
  const { caption, columns, rows, rowKey, loading, empty, sort, onSort, paging, selectedKey } =
    props;
  if (loading) return <LoadingRows columns={columns.length} />;
  if (rows.length === 0) return <>{empty}</>;

  return (
    <>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full min-w-160 border-collapse text-base">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line-strong text-[0.9375rem]">
              {columns.map((column) => (
                <HeaderCell key={column.key} column={column} sort={sort} onSort={onSort} />
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className={cx(
                  'motion-fade border-b border-line transition-colors',
                  rowKey(row) === selectedKey ? 'bg-panel' : 'hover:bg-strip',
                )}
              >
                {columns.map((column, index) =>
                  index === 0 ? (
                    <th key={column.key} scope="row" className={cellClass(column.align)}>
                      {column.cell(row)}
                    </th>
                  ) : (
                    <td key={column.key} className={cx(cellClass(column.align), 'tabular-nums')}>
                      {column.cell(row)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paging && <TablePages {...paging} />}
    </>
  );
}

function HeaderCell<Row>({
  column,
  sort,
  onSort,
}: {
  column: TableColumn<Row>;
  sort: TableSort | undefined;
  onSort: ((sort: TableSort) => void) | undefined;
}) {
  const active = sort?.key === column.key ? sort.direction : undefined;
  const next = active === 'ascending' ? 'descending' : 'ascending';
  return (
    <th scope="col" aria-sort={active} className={cellClass(column.align)}>
      {column.sortable && onSort ? (
        <button
          type="button"
          className="inline-flex min-h-6 items-center gap-1.5 font-bold hover:text-action"
          onClick={() => onSort({ key: column.key, direction: next })}
        >
          {column.header}
          <SortIcon
            width={14}
            height={14}
            className={cx(
              'transition-transform duration-300',
              active === 'ascending' && 'rotate-180',
              !active && 'opacity-40',
            )}
          />
        </button>
      ) : (
        column.header
      )}
    </th>
  );
}

function LoadingRows({ columns }: { columns: number }) {
  return (
    <SkeletonGroup className="space-y-3">
      {Array.from({ length: 6 }, (_, row) => (
        <span key={row} className="flex gap-4">
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} className="h-9 flex-1" />
          ))}
        </span>
      ))}
    </SkeletonGroup>
  );
}
