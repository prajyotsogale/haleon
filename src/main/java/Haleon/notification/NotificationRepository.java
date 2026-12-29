package Haleon.notification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    Page<Notification> findByUserId(Integer userId, Pageable pageable);

    Page<Notification> findByUserIdAndReadAtIsNull(Integer userId, Pageable pageable);

    Optional<Notification> findByIdAndUserId(Long id, Integer userId);

    long countByUserIdAndReadAtIsNull(Integer userId);

    @Modifying
    @Query("update Notification notification set notification.readAt = :now "
            + "where notification.userId = :userId and notification.readAt is null")
    void markAllRead(Integer userId, Instant now);
}
