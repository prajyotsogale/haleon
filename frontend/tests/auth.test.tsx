import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoleGate } from '@/components/layout/RoleGate';
import { customerSeed, employeeSeed } from '@/data/seeds';
import { LoginForm } from '@/features/auth/LoginForm';
import { RegisterForm } from '@/features/auth/RegisterForm';
import { router } from './support/navigation';
import { renderApp, renderSignedIn } from './support/render';
import { api, failure, server, sessionFor } from './support/server';

describe('without a session', () => {
  beforeEach(() => {
    server.use(http.post(api('/auth/refresh'), () => failure(401, 'INVALID_REFRESH_TOKEN', 'Sign in again')));
  });

  it('redirects a protected page to sign in', async () => {
    renderSignedIn(<p>Private</p>);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login?next=%2Fdashboard'));
    expect(screen.queryByText('Private')).not.toBeInTheDocument();
  });

  it.each([
    [customerSeed, undefined, '/dashboard'],
    [customerSeed, '/accounts', '/accounts'],
    [employeeSeed, undefined, '/admin'],
  ])('sends $email to the right page', async (account, next, destination) => {
    server.use(http.post(api('/auth/login'), () => HttpResponse.json(sessionFor(account))));
    const { user } = renderApp(<LoginForm next={next} />);

    await user.type(screen.getByLabelText('Email'), account.email);
    await user.type(screen.getByLabelText('Password'), 'correct4horse');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(destination));
  });

  it('shows why signing in failed', async () => {
    server.use(http.post(api('/auth/login'), () => failure(401, 'INVALID_CREDENTIALS', 'Invalid email or password')));
    const { user } = renderApp(<LoginForm />);

    await user.type(screen.getByLabelText('Email'), 'customer@haleon.example');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('does not send an incomplete form', async () => {
    const login = vi.fn();
    server.use(http.post(api('/auth/login'), login));
    const { user } = renderApp(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(login).not.toHaveBeenCalled();
  });

  it('places server validation next to the matching field', async () => {
    server.use(
      http.post(api('/auth/register'), () =>
        failure(400, 'VALIDATION_FAILED', 'Invalid request', {
          fieldErrors: [{ field: 'phoneNumber', message: 'must be a valid phone number' }],
        }),
      ),
    );
    const { user } = renderApp(<RegisterForm />);

    await user.type(screen.getByLabelText('Full name'), 'Asha Verma');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Phone number'), '9876543210');
    await user.type(screen.getByLabelText('Date of birth'), '1990-02-03');
    await user.type(screen.getByLabelText('Password'), 'correct4horse');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('must be a valid phone number')).toBeInTheDocument();
    expect(screen.getByLabelText('Phone number')).toBeInvalid();
  });
});

describe('with a session', () => {
  it('blocks pages meant for another role', async () => {
    renderSignedIn(
      <RoleGate roles={['ROLE_ADMIN']}>
        <p>Audit log</p>
      </RoleGate>,
    );
    expect(await screen.findByText('You do not have access to this page')).toBeInTheDocument();
    expect(screen.queryByText('Audit log')).not.toBeInTheDocument();
  });

  it('offers a retry when the service cannot be reached', async () => {
    server.use(http.post(api('/auth/refresh'), () => HttpResponse.error(), { once: true }));
    const { user } = renderSignedIn(<p>Private</p>);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Private')).toBeInTheDocument();
  });
});
