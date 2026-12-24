package com.skillnova.service;

import com.skillnova.dto.LearningDtos.NotificationDto;
import com.skillnova.entity.Notification;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<NotificationDto> getMyNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toDto)
            .toList();
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationDto markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!notification.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only mark your own notifications as read.");
        }
        notification.setRead(true);
        return toDto(notificationRepository.save(notification));
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(
            n.getId(),
            n.getUser().getId(),
            n.getTitle(),
            n.getMessage(),
            n.getNotificationType(),
            n.isRead(),
            n.getCreatedAt()
        );
    }
}
