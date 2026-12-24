package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.LearningDtos.MessageDto;
import com.skillnova.dto.LearningDtos.MessageRequest;
import com.skillnova.security.UserPrincipal;
import com.skillnova.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {
    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MessageDto>>> getMyMessages(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Messages retrieved", messageService.getMyMessages(principal.getId())));
    }

    @GetMapping("/conversation/{partnerId}")
    public ResponseEntity<ApiResponse<List<MessageDto>>> getConversation(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long partnerId
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Conversation retrieved", messageService.getConversation(principal.getId(), partnerId))
        );
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody MessageRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Message sent", messageService.send(principal.getId(), request)));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(
            ApiResponse.ok("Unread count retrieved", Map.of("unreadCount", messageService.getUnreadCount(principal.getId())))
        );
    }

    @PatchMapping("/{messageId}/read")
    public ResponseEntity<ApiResponse<MessageDto>> markAsRead(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long messageId
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Message marked as read", messageService.markAsRead(principal.getId(), messageId))
        );
    }
}
