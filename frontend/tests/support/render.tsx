import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { SessionGate } from '@/components/layout/SessionGate';
import { AppProviders } from '@/components/providers/AppProviders';

export function renderApp(children: ReactNode) {
  return { user: userEvent.setup(), ...render(<AppProviders>{children}</AppProviders>) };
}

export function renderSignedIn(children: ReactNode) {
  return renderApp(<SessionGate>{children}</SessionGate>);
}
