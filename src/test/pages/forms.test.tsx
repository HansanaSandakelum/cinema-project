import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { careersPage } from '@/features/company';
import { forceNext } from '@/mocks/force';
import { startMockServer } from '@/test/mockServer';
import { renderPage } from '@/test/renderPage';
import { visitPage } from '@/features/visit';

startMockServer();
const slow = { timeout: 4000 };

test('the contact form explains each problem, sends, and says so', async () => {
  renderPage('/visit', visitPage, '/visit');
  const send = await screen.findByRole('button', { name: 'Send message' }, slow);
  await userEvent.click(send);
  const name = screen.getByLabelText('Full name');
  await waitFor(() => expect(name).toHaveFocus());
  expect(name).toHaveAccessibleDescription('Enter your full name.');
  for (const text of [
    'Enter all 10 digits, starting with 0.',
    'Enter a full email address, like name@example.com.',
    'Tick this box to carry on.',
  ]) {
    expect(screen.getByText(text)).toBeInTheDocument();
  }

  await userEvent.type(name, 'Test Guest');
  await userEvent.type(screen.getByLabelText('Mobile number'), '+94 77 000 0099');
  await userEvent.type(screen.getByLabelText('Email'), 'guest@example.com');
  await userEvent.type(screen.getByLabelText('How can we help?'), 'Hello');
  await userEvent.click(screen.getByRole('checkbox'));

  forceNext('fail');
  await userEvent.click(send);
  await waitFor(() => expect(screen.getByRole('alert')).not.toBeEmptyDOMElement(), slow);
  await userEvent.click(send);
  expect(await screen.findByText('Message sent', {}, slow)).toHaveFocus();
});

test('choosing a job opens its form', async () => {
  renderPage('/careers', careersPage, '/careers');
  await userEvent.click(await screen.findByRole('button', { name: /Projection technician/ }, slow));
  expect(screen.getByRole('heading', { name: 'Apply: Projection technician' })).toHaveFocus();
  expect(screen.getByTestId('address')).toHaveTextContent('/careers?job=projection');
});
