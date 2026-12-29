import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/data';
import { toPage } from '@/data/seeds';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { renderSignedIn } from './support/render';
import { api, failure, server } from './support/server';

async function renderDashboard() {
  const { user } = renderSignedIn(<Dashboard content={await getContent('dashboard')} />);
  await screen.findByRole('heading', { name: 'Balance' });
  return user;
}

async function panel(name: string | RegExp) {
  return within(await screen.findByRole('region', { name }));
}

describe('dashboard', () => {
  it('fills every panel from the API', async () => {
    await renderDashboard();
    expect(await (await panel('Balance')).findByText('₹1,05,241.15')).toBeInTheDocument();
    expect(await (await panel('Recent transactions')).findByText('-₹372.13')).toBeInTheDocument();
    expect((await panel('Recent transactions')).getByText('+₹1,710.78')).toBeInTheDocument();
    expect(await (await panel('My goals')).findByText('₹41,000 of ₹90,000')).toBeInTheDocument();
    expect(await (await panel('Spending trends')).findByText(/\+50%/)).toBeInTheDocument();
    expect(await screen.findByText('₹98,210.78')).toBeInTheDocument();
  });

  it('switches the breakdown between spending and deposits', async () => {
    const user = await renderDashboard();
    const breakdown = await panel('Transactions in December');
    expect(breakdown.getByText('75%')).toBeInTheDocument();

    await user.click(breakdown.getByText('Deposits'));

    expect(breakdown.getByText('Total deposits')).toBeInTheDocument();
    expect(breakdown.getByText('98%')).toBeInTheDocument();
  });

  it('fills the recipient when a beneficiary is picked', async () => {
    const user = await renderDashboard();
    const transfer = await panel('Fast transfer');
    await user.click(await transfer.findByRole('button', { name: 'Pay Meera Iyer' }));
    expect(transfer.getByLabelText('To')).toHaveValue('beneficiary:22');
  });

  it('guides a customer who has nothing yet', async () => {
    server.use(
      http.get(api('/accounts'), () => HttpResponse.json([])),
      http.get(api('/goals'), () => HttpResponse.json([])),
      http.get(api('/transactions'), () => HttpResponse.json(toPage([]))),
    );
    await renderDashboard();
    expect(await screen.findByText('No active account')).toBeInTheDocument();
    expect(await screen.findByText('No goals yet')).toBeInTheDocument();
    expect(await screen.findByText('No transactions yet')).toBeInTheDocument();
  });

  it('contains a failure to the panel that needs the data', async () => {
    server.use(http.get(api('/goals'), () => failure(403, 'FORBIDDEN', 'You cannot see goals')));
    await renderDashboard();
    expect(await (await panel('My goals')).findByText('You cannot see goals')).toBeInTheDocument();
    expect(await (await panel('Balance')).findByText('₹1,05,241.15')).toBeInTheDocument();
  });
});
