'use client';

import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useFilter } from '@/hooks/useFilter';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from '@/hooks/useNotifications';
import { classNames } from '@/lib/classNames';
import { formatDateTime } from '@/lib/format';
import type { Notification, NotificationFilter } from '@/types/banking';
import styles from './NotificationsPage.module.scss';

const views = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
] as const;

export function NotificationsPage({ intro }: { intro: PageIntro }) {
  const { filter, update, setPage } = useFilter<NotificationFilter>({ unreadOnly: false });
  const notifications = useNotifications(filter);
  const { data: unread = 0 } = useUnreadCount();
  const markAllRead = useMarkAllNotificationsRead();
  const { showError } = useToast();

  return (
    <>
      <PageHeader
        intro={intro}
        actions={
          <Button
            variant="secondary"
            disabled={unread === 0}
            pending={markAllRead.isPending}
            onClick={() => markAllRead.mutate(undefined, { onError: showError })}
          >
            Mark all as read
          </Button>
        }
      />
      <Card>
        <SegmentedControl
          label="Show"
          options={[...views]}
          value={filter.unreadOnly ? 'unread' : 'all'}
          onChange={(view) => update({ unreadOnly: view === 'unread' })}
        />
        <QueryState query={notifications}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title={filter.unreadOnly ? 'You are up to date' : 'No notifications yet'} />
            ) : (
              <>
                <ul className={styles.list}>
                  {page.content.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))}
                </ul>
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
    </>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  const { id, type, title, message, read, createdAt } = notification;
  const markRead = useMarkNotificationRead();
  const { showError } = useToast();
  return (
    <li className={classNames(styles.item, !read && styles.unread)}>
      <span className={styles.symbol}>
        <Icon name={type === 'TRANSACTION' ? 'transactions' : 'accounts'} />
      </span>
      <div className={styles.text}>
        <h3>{title}</h3>
        <p>{message}</p>
        <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
      </div>
      {!read && (
        <Button variant="ghost" size="sm" pending={markRead.isPending} onClick={() => markRead.mutate(id, { onError: showError })}>
          Mark as read
        </Button>
      )}
    </li>
  );
}
