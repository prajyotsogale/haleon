import type { Account } from '@/types/account';
import type { Page } from '@/types/api';
import type { Beneficiary, CashFlowReport, Goal } from '@/types/banking';
import type { Transaction } from '@/types/transaction';
import type { User } from '@/types/user';

/** Fictional records for tests and component development. The running application never imports this file. */

export const customerSeed: User = {
  id: 1,
  name: 'Ananya Sharma',
  email: 'customer@haleon.example',
  phoneNumber: '9000000000',
  dob: '1994-05-17',
  address: 'Bengaluru',
  cifNumber: 'CIF10000001',
  enabled: true,
  roles: ['ROLE_CUSTOMER'],
  createdAt: '2026-01-05T09:00:00Z',
};

export const employeeSeed: User = {
  ...customerSeed,
  id: 2,
  name: 'Arjun Rao',
  email: 'employee@haleon.example',
  roles: ['ROLE_EMPLOYEE'],
};

export const accountSeeds: [Account, Account] = [
  {
    id: 11,
    accountNumber: '600000004568',
    accountType: 'CURRENT',
    status: 'ACTIVE',
    nickname: 'Everyday',
    balance: 45_561.15,
    currency: 'INR',
    ownerName: customerSeed.name,
    openedAt: '2026-01-05T09:00:00Z',
  },
  {
    id: 12,
    accountNumber: '600000000958',
    accountType: 'SAVINGS',
    status: 'ACTIVE',
    nickname: null,
    balance: 59_680,
    currency: 'INR',
    ownerName: customerSeed.name,
    openedAt: '2026-01-05T09:00:00Z',
  },
];

export const beneficiarySeeds: Beneficiary[] = [
  { id: 21, name: 'Kabir Singh', nickname: null, accountNumber: '600000002278', createdAt: '2026-02-01T09:00:00Z' },
  { id: 22, name: 'Meera Iyer', nickname: 'Meera', accountNumber: '600000003391', createdAt: '2026-02-01T09:00:00Z' },
];

export const goalSeeds: Goal[] = [
  {
    id: 31,
    name: 'New phone',
    icon: 'DEVICE',
    accountId: 12,
    targetAmount: 90_000,
    savedAmount: 41_000,
    currency: 'INR',
    targetDate: null,
  },
];

export const transactionSeeds: Transaction[] = [
  {
    id: 41,
    reference: 'HLNSEED000000001',
    type: 'TRANSFER',
    status: 'COMPLETED',
    category: 'FOOD',
    amount: 372.13,
    currency: 'INR',
    direction: 'DEBIT',
    description: 'Coffee',
    source: { accountId: 11, name: customerSeed.name, accountNumber: '•••• 4568' },
    destination: { accountId: null, name: 'Kettle & Bean', accountNumber: '•••• 6201' },
    balanceAfter: 45_561.15,
    failureCode: null,
    createdAt: '2026-12-24T11:57:00Z',
  },
  {
    id: 42,
    reference: 'HLNSEED000000002',
    type: 'TRANSFER',
    status: 'COMPLETED',
    category: 'GENERAL',
    amount: 1_710.78,
    currency: 'INR',
    direction: 'CREDIT',
    description: null,
    source: { accountId: null, name: 'Meera Iyer', accountNumber: '•••• 3391' },
    destination: { accountId: 11, name: customerSeed.name, accountNumber: '•••• 4568' },
    balanceAfter: 45_933.28,
    failureCode: null,
    createdAt: '2026-12-20T08:44:00Z',
  },
];

export const cashFlowSeed: CashFlowReport = {
  month: '2026-12',
  currency: 'INR',
  income: {
    total: 98_210.78,
    previousTotal: 96_500,
    daily: [
      { date: '2026-12-01', total: 96_500 },
      { date: '2026-12-02', total: 1_710.78 },
    ],
    categories: [
      { category: 'SALARY', total: 96_500, previousTotal: 96_500 },
      { category: 'GENERAL', total: 1_710.78, previousTotal: 0 },
    ],
  },
  spending: {
    total: 1_000,
    previousTotal: 800,
    daily: [
      { date: '2026-12-01', total: 400 },
      { date: '2026-12-02', total: 600 },
    ],
    categories: [
      { category: 'FOOD', total: 750, previousTotal: 500 },
      { category: 'TRANSPORT', total: 250, previousTotal: 300 },
    ],
  },
  history: [],
};

export function toPage<T>(content: T[]): Page<T> {
  return { content, page: 0, size: 20, totalElements: content.length, totalPages: 1 };
}
