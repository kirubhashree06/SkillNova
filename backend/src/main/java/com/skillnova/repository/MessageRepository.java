package com.skillnova.repository;

import com.skillnova.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    @Query("""
        SELECT m FROM Message m
        WHERE m.sender.id = :userId OR m.receiver.id = :userId
        ORDER BY m.createdAt DESC
    """)
    List<Message> findAllForUser(@Param("userId") Long userId);

    @Query("""
        SELECT m FROM Message m
        WHERE (m.sender.id = :u1 AND m.receiver.id = :u2)
           OR (m.sender.id = :u2 AND m.receiver.id = :u1)
        ORDER BY m.createdAt ASC
    """)
    List<Message> findConversation(@Param("u1") Long userOneId, @Param("u2") Long userTwoId);

    long countByReceiverIdAndReadFalse(Long receiverId);
}
