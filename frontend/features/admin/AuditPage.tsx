'use client';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { TextField } from '@/components/ui/Fields';
import { FilterBar } from '@/components/ui/FilterBar';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchField } from '@/components/ui/SearchField';
import { EmptyState, QueryState } from '@/components/ui/States';
import { auditActionLabels, type PageIntro } from '@/data';
import { useAuditLogs } from '@/hooks/useAdmin';
import { useFilter } from '@/hooks/useFilter';
import { formatDateTime } from '@/lib/format';
import type { AuditFilter, AuditLog } from '@/types/admin';
import styles from './Admin.module.scss';

const outcomeLabels = { SUCCESS: 'Success', FAILURE: 'Failure' };

const columns: Column<AuditLog>[] = [
  { header: 'When', render: ({ createdAt }) => formatDateTime(createdAt) },
  {
    header: 'Actor',
    render: ({ actorEmail, ipAddress }) => (
      <span className={styles.stacked}>
        {actorEmail || 'Unknown'}
        <small>{ipAddress}</small>
      </span>
    ),
  },
  {
    header: 'Action',
    render: ({ action, details }) => (
      <span className={styles.stacked}>
        {auditActionLabels[action]}
        <small>{details}</small>
      </span>
    ),
  },
  { header: 'Record', render: ({ entityType, entityId }) => (entityType ? `${entityType} ${entityId}` : '–') },
  {
    header: 'Outcome',
    align: 'end',
    render: ({ outcome }) => (
      <Badge tone={outcome === 'SUCCESS' ? 'positive' : 'negative'}>{outcomeLabels[outcome]}</Badge>
    ),
  },
];

export function AuditPage({ intro }: { intro: PageIntro }) {
  const { filter, update, setPage } = useFilter<AuditFilter>({});
  const logs = useAuditLogs(filter);
  return (
    <>
      <PageHeader intro={intro} />
      <Card>
        <FilterBar>
          <SearchField label="Search" placeholder="Email or details" onSearch={(search) => update({ search })} />
          <FilterSelect label="Action" allLabel="All actions" options={auditActionLabels} value={filter.action} onChange={(action) => update({ action })} />
          <FilterSelect label="Outcome" allLabel="Any outcome" options={outcomeLabels} value={filter.outcome} onChange={(outcome) => update({ outcome })} />
          <TextField label="From" type="date" max={filter.to} value={filter.from ?? ''} onChange={(event) => update({ from: event.target.value || undefined })} />
          <TextField label="To" type="date" min={filter.from} value={filter.to ?? ''} onChange={(event) => update({ to: event.target.value || undefined })} />
        </FilterBar>
        <QueryState query={logs} skeletonRows={8}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title="No matching records" />
            ) : (
              <>
                <DataTable caption="Audit log" columns={columns} rows={page.content} rowKey={({ id }) => id} />
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
    </>
  );
}
