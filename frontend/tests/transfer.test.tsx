import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { transactionSeeds } from '@/data/seeds';
import { TransfersPage } from '@/features/transfers/TransfersPage';
import { renderSignedIn } from './support/render';
import { api, failure, server } from './support/server';

const completed = {
  ...transactionSeeds[0],
  amount: 250.5,
  destination: { accountId: null, name: 'Kabir Singh', accountNumber: '•••• 2278' },
};

type Reply = () => Response;

function answerTransfers(...replies: Reply[]) {
  const received = vi.fn();
  server.use(
    http.post(api('/transfers'), async ({ request }) => {
      received(await request.json(), request.headers.get('Idempotency-Key'));
      return (replies.length > 1 ? replies.shift() : replies[0])?.();
    }),
  );
  return received;
}

async function openForm() {
  const { user } = renderSignedIn(<TransfersPage intro={{ title: 'Transfers', description: '' }} />);
  await screen.findByLabelText('Amount');
  return user;
}

async function submit(user: UserEvent, amount: string) {
  await user.selectOptions(screen.getByLabelText('To'), 'Kabir Singh •••• 2278');
  await user.clear(screen.getByLabelText('Amount'));
  await user.type(screen.getByLabelText('Amount'), amount);
  await user.click(screen.getByRole('button', { name: 'Review transfer' }));
  return within(await screen.findByRole('dialog', { name: 'Confirm transfer' }));
}

describe('sending money', () => {
  it('asks for confirmation, then sends and shows a receipt', async () => {
    const received = answerTransfers(() => HttpResponse.json(completed, { status: 201 }));
    const user = await openForm();

    const dialog = await submit(user, '250.50');
    expect(dialog.getByText('₹250.50')).toBeInTheDocument();
    expect(received).not.toHaveBeenCalled();
    await user.click(dialog.getByRole('button', { name: 'Send money' }));

    expect(await screen.findByText('HLNSEED000000001')).toBeInTheDocument();
    expect(received).toHaveBeenCalledExactlyOnceWith(
      { sourceAccountId: 11, beneficiaryId: 21, amount: '250.50', category: 'GENERAL' },
      expect.stringMatching(/^[\w-]{36}$/),
    );
  });

  it('does not open the confirmation for an invalid amount', async () => {
    const user = await openForm();
    await user.type(screen.getByLabelText('Amount'), '-5');
    await user.click(screen.getByRole('button', { name: 'Review transfer' }));
    expect(await screen.findByText('Enter an amount such as 250 or 250.50')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('retries an unconfirmed transfer with the same key', async () => {
    const received = answerTransfers(
      () => HttpResponse.error(),
      () => HttpResponse.json(completed, { status: 201 }),
    );
    const user = await openForm();

    const dialog = await submit(user, '250.50');
    await user.click(dialog.getByRole('button', { name: 'Send money' }));
    await user.click(await dialog.findByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(received).toHaveBeenCalledTimes(2));
    expect(received.mock.calls[1]?.[1]).toBe(received.mock.calls[0]?.[1]);
  });

  it('explains a declined transfer and uses a new key for the next one', async () => {
    const received = answerTransfers(
      () => failure(422, 'INSUFFICIENT_FUNDS', 'The account does not have enough funds for this transaction'),
      () => HttpResponse.json(completed, { status: 201 }),
    );
    const user = await openForm();

    await user.click((await submit(user, '99999')).getByRole('button', { name: 'Send money' }));
    expect(await screen.findByText(/does not have enough funds/)).toBeInTheDocument();
    await user.click((await submit(user, '10')).getByRole('button', { name: 'Send money' }));

    await waitFor(() => expect(received).toHaveBeenCalledTimes(2));
    expect(received.mock.calls[1]?.[1]).not.toBe(received.mock.calls[0]?.[1]);
  });
});
