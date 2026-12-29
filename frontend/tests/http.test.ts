import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { accountSeeds, customerSeed } from '@/data/seeds';
import { accountService } from '@/services/accounts';
import { onSessionLost, setAccessToken } from '@/services/http';
import { api, failure, server, sessionFor } from './support/server';

function expireToken(validToken: string) {
  server.use(
    http.get(api('/accounts'), ({ request }) =>
      request.headers.get('Authorization') === `Bearer ${validToken}`
        ? HttpResponse.json(accountSeeds)
        : failure(401, 'UNAUTHENTICATED', 'Sign in to continue'),
    ),
  );
  setAccessToken('expired');
}

describe('session refresh', () => {
  it('refreshes once for concurrent requests and repeats them', async () => {
    const refresh = vi.fn();
    expireToken('fresh');
    server.use(
      http.post(api('/auth/refresh'), ({ request }) => {
        refresh(request.headers.get('X-Haleon-Client'));
        return HttpResponse.json(sessionFor(customerSeed, 'fresh'));
      }),
    );

    const results = await Promise.all([accountService.list(), accountService.list(), accountService.list()]);

    expect(results).toEqual([accountSeeds, accountSeeds, accountSeeds]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledWith('web');
  });

  it('ends the session when the refresh token is rejected', async () => {
    const lost = vi.fn();
    onSessionLost(lost);
    expireToken('fresh');
    server.use(http.post(api('/auth/refresh'), () => failure(401, 'INVALID_REFRESH_TOKEN', 'Sign in again')));

    await expect(accountService.list()).rejects.toMatchObject({ status: 401 });
    expect(lost).toHaveBeenCalledOnce();
  });

  it('keeps the session when the service is unavailable', async () => {
    const lost = vi.fn();
    onSessionLost(lost);
    expireToken('fresh');
    server.use(http.post(api('/auth/refresh'), () => HttpResponse.error()));

    await expect(accountService.list()).rejects.toMatchObject({ status: null, code: 'UNREACHABLE' });
    expect(lost).not.toHaveBeenCalled();
  });
});
