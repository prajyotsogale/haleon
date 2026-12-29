import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import {
  accountSeeds,
  beneficiarySeeds,
  cashFlowSeed,
  customerSeed,
  goalSeeds,
  toPage,
  transactionSeeds,
} from '@/data/seeds';
import type { ErrorBody } from '@/types/api';
import type { Session, User } from '@/types/user';

export const api = (path: string) => `http://localhost:3000/api${path}`;

export function sessionFor(user: User, token = 'access-token'): Session {
  return { token, tokenType: 'Bearer', expiresIn: 300, user };
}

export function failure(status: number, code: string, message: string, extra?: Partial<ErrorBody>) {
  return HttpResponse.json({ status, code, message, error: '', path: '', ...extra }, { status });
}

export const server = setupServer(
  http.post(api('/auth/refresh'), () => HttpResponse.json(sessionFor(customerSeed))),
  http.get(api('/accounts'), () => HttpResponse.json(accountSeeds)),
  http.get(api('/beneficiaries'), () => HttpResponse.json(beneficiarySeeds)),
  http.get(api('/goals'), () => HttpResponse.json(goalSeeds)),
  http.get(api('/transactions'), () => HttpResponse.json(toPage(transactionSeeds))),
  http.get(api('/analytics/cash-flow'), () => HttpResponse.json(cashFlowSeed)),
  http.get(api('/notifications/unread-count'), () => HttpResponse.json({ count: 2 })),
);
