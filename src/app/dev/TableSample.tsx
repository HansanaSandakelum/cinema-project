import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { DataTable, type TableColumn, type TableSort } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { WordTabs } from '@/shared/ui/WordTabs';

interface Row {
  reference: string;
  name: string;
  paid: number;
}

const all: Row[] = Array.from({ length: 12 }, (_, index) => ({
  reference: `YC ${4827 - index}`,
  name: ['Nadeesha P.', 'Ruwan S.', 'Fathima R.', 'Dinesh K.'][index % 4] ?? '',
  paid: 1200 * ((index % 5) + 1),
}));
const columns: TableColumn<Row>[] = [
  { key: 'reference', header: 'Reference', cell: (row) => row.reference, sortable: true },
  { key: 'name', header: 'Name', cell: (row) => row.name },
  { key: 'paid', header: 'Paid', cell: (row) => `Rs ${row.paid}`, sortable: true, align: 'right' },
];
const states = [
  { value: 'ready', label: 'Ready' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
] as const;
const pageSize = 5;

export function TableSample() {
  const [state, setState] = useState<(typeof states)[number]['value']>('ready');
  const [sort, setSort] = useState<TableSort>({ key: 'reference', direction: 'descending' });
  const [page, setPage] = useState(1);
  const sign = sort.direction === 'ascending' ? 1 : -1;
  const sorted = [...all].sort((a, b) =>
    sort.key === 'paid' ? sign * (a.paid - b.paid) : sign * a.reference.localeCompare(b.reference),
  );
  return (
    <div className="space-y-5">
      <WordTabs label="Table state" options={states} value={state} onChange={setState} />
      <DataTable
        caption="Bookings"
        columns={columns}
        rows={state === 'empty' ? [] : sorted.slice((page - 1) * pageSize, page * pageSize)}
        rowKey={(row) => row.reference}
        loading={state === 'loading'}
        empty={
          <EmptyState
            title="No bookings match"
            text="Clear the search to see all of them."
            action={<Button onClick={() => setState('ready')}>Clear the search</Button>}
          />
        }
        sort={sort}
        onSort={setSort}
        paging={{ page, pageSize, total: all.length, onPage: setPage }}
        selectedKey="YC 4826"
      />
    </div>
  );
}
