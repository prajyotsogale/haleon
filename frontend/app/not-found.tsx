import { StandaloneMessage } from '@/components/layout/StandaloneMessage';
import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <StandaloneMessage title="Page not found" description="The page may have moved or no longer exists.">
      <ButtonLink href="/">Go to Haleon</ButtonLink>
    </StandaloneMessage>
  );
}
