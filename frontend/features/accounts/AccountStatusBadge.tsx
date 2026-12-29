import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { accountStatusLabels } from '@/data';
import type { AccountStatus } from '@/types/account';

const tones: Record<AccountStatus, BadgeTone> = { ACTIVE: 'positive', FROZEN: 'warning', CLOSED: 'neutral' };

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return <Badge tone={tones[status]}>{accountStatusLabels[status]}</Badge>;
}
