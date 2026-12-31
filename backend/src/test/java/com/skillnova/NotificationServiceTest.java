package com.skillnova;

import com.skillnova.dto.LearningDtos.NotificationDto;
import com.skillnova.entity.Notification;
import com.skillnova.entity.NotificationType;
import com.skillnova.entity.User;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.repository.NotificationRepository;
import com.skillnova.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {
    @Mock private NotificationRepository notificationRepository;
    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(notificationRepository);
    }

    @Test
    void getMyNotificationsMapsRepositoryResults() {
        User u = new User();
        u.setId(5L);
        Notification n = new Notification();
        n.setUser(u);
        n.setTitle("Course Approved");
        n.setMessage("Your course is live.");
        n.setNotificationType(NotificationType.INFO);

        when(notificationRepository.findByUserIdOrderByCreatedAtDesc(5L)).thenReturn(List.of(n));
        List<NotificationDto> results = notificationService.getMyNotifications(5L);
        assertEquals(1, results.size());
        assertEquals("Course Approved", results.get(0).title());
    }

    @Test
    void markAsReadMarksOwnedNotificationRead() {
        User u = new User();
        u.setId(5L);
        Notification n = new Notification();
        n.setUser(u);
        n.setTitle("Reminder");
        n.setMessage("Assignment due soon.");
        n.setNotificationType(NotificationType.WARNING);
        n.setRead(false);

        when(notificationRepository.findById(11L)).thenReturn(Optional.of(n));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        NotificationDto dto = notificationService.markAsRead(5L, 11L);
        assertTrue(dto.read());
    }

    @Test
    void markAsReadRejectsOtherUser() {
        User owner = new User();
        owner.setId(5L);
        Notification n = new Notification();
        n.setUser(owner);
        when(notificationRepository.findById(11L)).thenReturn(Optional.of(n));
        assertThrows(ForbiddenException.class, () -> notificationService.markAsRead(99L, 11L));
    }
}
