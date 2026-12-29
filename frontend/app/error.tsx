'use client';

import { StandaloneMessage } from '@/components/layout/StandaloneMessage';
import { Button } from '@/components/ui/Button';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <StandaloneMessage title="This page stopped working" description="Try again. If it keeps happening, sign in again.">
      <Button onClick={reset}>Try again</Button>
    </StandaloneMessage>
  );
}
