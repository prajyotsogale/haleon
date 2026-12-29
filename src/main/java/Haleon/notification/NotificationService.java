package Haleon.notification;

import Haleon.common.PageQuery;
import Haleon.common.PageResponse;

public interface NotificationService {
    void notify(Integer userId, NotificationType type, String title, String message);
    PageResponse<NotificationResponse> getNotifications(Integer userId, boolean unreadOnly, PageQuery pageQuery);
    long countUnread(Integer userId);
    NotificationResponse markRead(Long id, Integer userId);
    void markAllRead(Integer userId);
}
