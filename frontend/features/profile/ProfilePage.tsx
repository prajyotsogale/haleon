'use client';

import { useCurrentUser } from '@/components/providers/SessionProvider';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { DefinitionList } from '@/components/ui/DefinitionList';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/States';
import { roleLabels, type PageIntro } from '@/data';
import { useFilter } from '@/hooks/useFilter';
import { useLoginHistory } from '@/hooks/useProfile';
import { formatDate, formatDateTime } from '@/lib/format';
import type { PageParams } from '@/types/api';
import type { LoginRecord } from '@/types/user';
import { DetailsForm } from './DetailsForm';
import { PasswordForm } from './PasswordForm';
import styles from './ProfilePage.module.scss';

const HISTORY_SIZE = 8;

const historyColumns: Column<LoginRecord>[] = [
  { header: 'When', render: ({ createdAt }) => formatDateTime(createdAt) },
  { header: 'IP address', render: ({ ipAddress }) => ipAddress ?? 'Unknown' },
  {
    header: 'Result',
    align: 'end',
    render: ({ outcome }) =>
      outcome === 'SUCCESS' ? <Badge tone="positive">Signed in</Badge> : <Badge tone="negative">Failed</Badge>,
  },
];

export function ProfilePage({ intro }: { intro: PageIntro }) {
  const user = useCurrentUser();
  const { filter, setPage } = useFilter<PageParams>({ size: HISTORY_SIZE });
  const history = useLoginHistory(filter);

  return (
    <>
      <PageHeader intro={intro} />
      <div className={styles.layout}>
        <Card title="Your details">
          <DefinitionList
            items={[
              { term: 'Email', value: user.email },
              { term: 'Customer number', value: user.cifNumber },
              ...(user.dob ? [{ term: 'Date of birth', value: formatDate(user.dob) }] : []),
              { term: 'Access', value: user.roles.map((role) => roleLabels[role]).join(', ') },
            ]}
          />
          <div className={styles.form}>
            <DetailsForm user={user} />
          </div>
        </Card>
        <Card title="Change password">
          <PasswordForm />
        </Card>
        <Card title="Sign-in history" className={styles.history}>
          <QueryState query={history}>
            {(page) => (
              <>
                <DataTable caption="Sign-in history" columns={historyColumns} rows={page.content} rowKey={({ id }) => id} />
                <Pagination page={page} onChange={setPage} />
              </>
            )}
          </QueryState>
        </Card>
      </div>
    </>
  );
}
