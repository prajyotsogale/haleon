import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { notificationService } from '@/services/banking';
import type { NotificationFilter } from '@/types/banking';
import { queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

const UNREAD_REFRESH_MS = 60_000;
const affectedKeys = [queryKeys.notifications];

export function useNotifications(filter: NotificationFilter) {
  return useQuery({
    queryKey: [...queryKeys.notifications, filter],
    queryFn: () => notificationService.search(filter),
    placeholderData: keepPreviousData,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: [...queryKeys.notifications, 'unread-count'],
    queryFn: notificationService.countUnread,
    refetchInterval: UNREAD_REFRESH_MS,
  });
}

export function useMarkNotificationRead() {
  return useInvalidatingMutation(notificationService.markRead, affectedKeys);
}

export function useMarkAllNotificationsRead() {
  return useInvalidatingMutation(notificationService.markAllRead, affectedKeys);
}
