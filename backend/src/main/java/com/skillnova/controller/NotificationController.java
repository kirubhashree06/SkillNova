package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.LearningDtos.NotificationDto;
import com.skillnova.security.UserPrincipal;
import com.skillnova.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationDto>>> getMyNotifications(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Notifications retrieved", notificationService.getMyNotifications(principal.getId()))
        );
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Unread notification count", Map.of("unreadCount", notificationService.getUnreadCount(principal.getId())))
        );
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<ApiResponse<NotificationDto>> markAsRead(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long notificationId
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Notification marked as read", notificationService.markAsRead(principal.getId(), notificationId))
        );
    }
}
