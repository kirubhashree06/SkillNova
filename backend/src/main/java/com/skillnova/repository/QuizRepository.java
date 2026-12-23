package com.skillnova.repository;

import com.skillnova.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByInstructorIdOrderByCreatedAtDesc(Long instructorId);
    List<Quiz> findByCourseIdInOrderByCreatedAtDesc(List<Long> courseIds);
    long countByInstructorId(Long instructorId);
}
