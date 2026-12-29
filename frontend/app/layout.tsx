import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/league-spartan';
import '@/styles/globals.scss';
import { AppProviders } from '@/components/providers/AppProviders';
import { appConfig } from '@/data';

export const metadata: Metadata = {
  title: { default: appConfig.name, template: `%s · ${appConfig.name}` },
  description: appConfig.description,
};

export const viewport: Viewport = { themeColor: '#f4f5f6' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
