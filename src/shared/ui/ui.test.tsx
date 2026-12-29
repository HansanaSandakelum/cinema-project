import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, test, vi } from 'vitest';
import { Button } from './Button';
import { DataTable, type TableSort } from './DataTable';
import { Field } from './Field';
import { MovieStrip } from './MovieStrip';
import { Poster } from './Poster';
import { Stepper } from './Stepper';

test('a loading button keeps its place but ignores clicks', async () => {
  const onClick = vi.fn();
  render(
    <Button loading onClick={onClick}>
      Pay now
    </Button>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Pay now' }));
  expect(onClick).not.toHaveBeenCalled();
});

test('a field ties its label, hint and error to the input', () => {
  render(<Field label="Email" hint="For your ticket" error="Add the @ sign" />);
  const input = screen.getByLabelText('Email');
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription('For your ticket Add the @ sign');
});

test('a stepper stops at its limits', async () => {
  function Counter() {
    const [value, setValue] = useState(0);
    return <Stepper item="Soft drink" value={value} onChange={setValue} max={1} />;
  }
  render(<Counter />);
  const remove = screen.getByRole('button', { name: 'Remove one Soft drink' });
  const add = screen.getByRole('button', { name: 'Add one Soft drink' });
  expect(remove).toBeDisabled();
  await userEvent.click(add);
  expect(screen.getByRole('status')).toHaveTextContent('1');
  expect(add).toBeDisabled();
});

test('a poster that cannot load shows the movie title', () => {
  render(<Poster title="King" src="/broken.jpg" />);
  fireEvent.error(screen.getByAltText('Poster for King'));
  expect(screen.getByRole('img', { name: 'Poster for King' })).toHaveTextContent('King');
});

function Strip() {
  const [selected, setSelected] = useState(false);
  return (
    <MovieStrip
      title="King"
      time="2:30 pm"
      name="King, 2:30 pm"
      to="/movies/king"
      posterKey="one"
      selected={selected}
      onSelect={() => setSelected(true)}
    />
  );
}
const renderStrip = () =>
  render(
    <RouterProvider
      router={createMemoryRouter([
        { path: '/', element: <Strip /> },
        { path: '/movies/king', element: <p>Movie page</p> },
      ])}
    />,
  );

test('the first tap on a strip selects it and the second opens the movie', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  renderStrip();
  const strip = screen.getByRole('link', { name: 'King, 2:30 pm' });
  await user.pointer({ keys: '[TouchA]', target: strip });
  expect(strip).toHaveAttribute('aria-current', 'true');
  await user.pointer({ keys: '[TouchA]', target: strip });
  expect(await screen.findByText('Movie page')).toBeInTheDocument();
});

test('a strip opens with the keyboard', async () => {
  renderStrip();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  expect(await screen.findByText('Movie page')).toBeInTheDocument();
});

test('a table says how it is sorted and turns the order around', async () => {
  const onSort = vi.fn<(sort: TableSort) => void>();
  render(
    <DataTable
      caption="Food"
      columns={[{ key: 'name', header: 'Item', cell: (row: string) => row, sortable: true }]}
      rows={['Popcorn']}
      rowKey={(row) => row}
      empty={null}
      sort={{ key: 'name', direction: 'ascending' }}
      onSort={onSort}
    />,
  );
  expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending');
  await userEvent.click(screen.getByRole('button', { name: 'Item' }));
  expect(onSort).toHaveBeenCalledWith({ key: 'name', direction: 'descending' });
});
