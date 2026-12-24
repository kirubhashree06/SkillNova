package com.skillnova.service;

import com.skillnova.dto.LearningDtos.MessageDto;
import com.skillnova.dto.LearningDtos.MessageRequest;
import com.skillnova.entity.Message;
import com.skillnova.entity.User;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.repository.MessageRepository;
import com.skillnova.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageService {
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public MessageService(MessageRepository messageRepository, UserRepository userRepository) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    public List<MessageDto> getMyMessages(Long userId) {
        return messageRepository.findAllForUser(userId).stream().map(this::toDto).toList();
    }

    public List<MessageDto> getConversation(Long userId, Long partnerId) {
        return messageRepository.findConversation(userId, partnerId).stream().map(this::toDto).toList();
    }

    @Transactional
    public MessageDto send(Long senderId, MessageRequest req) {
        User sender = userRepository.findById(senderId)
            .orElseThrow(() -> new ResourceNotFoundException("Sender not found."));
        User receiver = userRepository.findById(req.receiverId())
            .orElseThrow(() -> new ResourceNotFoundException("Recipient not found."));
        Message m = new Message();
        m.setSender(sender);
        m.setReceiver(receiver);
        m.setMessageText(req.messageText().trim());
        return toDto(messageRepository.save(m));
    }

    public long getUnreadCount(Long userId) {
        return messageRepository.countByReceiverIdAndReadFalse(userId);
    }

    @Transactional
    public MessageDto markAsRead(Long userId, Long messageId) {
        Message m = messageRepository.findById(messageId)
            .orElseThrow(() -> new ResourceNotFoundException("Message not found."));
        if (!m.getReceiver().getId().equals(userId)) {
            throw new ForbiddenException("Only the recipient can mark this message as read.");
        }
        m.setRead(true);
        return toDto(messageRepository.save(m));
    }

    private MessageDto toDto(Message m) {
        return new MessageDto(
            m.getId(), m.getSender().getId(), m.getSender().getFullName(),
            m.getReceiver().getId(), m.getReceiver().getFullName(),
            m.getMessageText(), m.isRead(), m.getCreatedAt()
        );
    }
}
