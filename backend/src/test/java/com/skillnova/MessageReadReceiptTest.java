package com.skillnova;

import com.skillnova.dto.LearningDtos.MessageDto;
import com.skillnova.entity.Message;
import com.skillnova.entity.User;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.repository.MessageRepository;
import com.skillnova.repository.UserRepository;
import com.skillnova.service.MessageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MessageReadReceiptTest {
    @Mock private MessageRepository messageRepository;
    @Mock private UserRepository userRepository;
    private MessageService messageService;

    @BeforeEach
    void setUp() {
        messageService = new MessageService(messageRepository, userRepository);
    }

    @Test
    void markAsReadSucceedsForRecipient() {
        User sender = user(1L, "Sender");
        User receiver = user(2L, "Receiver");
        Message m = new Message();
        m.setSender(sender);
        m.setReceiver(receiver);
        m.setMessageText("Hello");
        m.setRead(false);

        when(messageRepository.findById(50L)).thenReturn(Optional.of(m));
        when(messageRepository.save(any(Message.class))).thenAnswer(inv -> inv.getArgument(0));

        MessageDto dto = messageService.markAsRead(2L, 50L);
        assertTrue(dto.read());
    }

    @Test
    void markAsReadRejectsNonRecipient() {
        User sender = user(1L, "Sender");
        User receiver = user(2L, "Receiver");
        Message m = new Message();
        m.setSender(sender);
        m.setReceiver(receiver);
        m.setMessageText("Hello");

        when(messageRepository.findById(50L)).thenReturn(Optional.of(m));
        assertThrows(ForbiddenException.class, () -> messageService.markAsRead(1L, 50L));
    }

    @Test
    void getUnreadCountReturnsRepositoryCount() {
        when(messageRepository.countByReceiverIdAndReadFalse(2L)).thenReturn(4L);
        assertEquals(4L, messageService.getUnreadCount(2L));
    }

    private User user(Long id, String name) {
        User u = new User();
        u.setId(id);
        u.setFullName(name);
        return u;
    }
}
