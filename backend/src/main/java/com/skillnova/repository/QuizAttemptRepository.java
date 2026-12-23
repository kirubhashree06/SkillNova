package com.skillnova.repository;

import com.skillnova.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByStudentIdOrderByAttemptedAtDesc(Long studentId);
    List<QuizAttempt> findByQuizInstructorIdOrderByAttemptedAtDesc(Long instructorId);
    List<QuizAttempt> findByQuizIdOrderByAttemptedAtDesc(Long quizId);
}
