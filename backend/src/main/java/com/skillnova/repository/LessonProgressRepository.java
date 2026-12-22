package com.skillnova.repository;

import com.skillnova.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    Optional<LessonProgress> findByStudentIdAndLessonId(Long studentId, Long lessonId);
    List<LessonProgress> findByStudentId(Long studentId);
    List<LessonProgress> findByStudentIdAndLessonCourseId(Long studentId, Long courseId);
    long countByStudentIdAndCompletedTrue(Long studentId);
    long countByStudentIdAndLessonCourseIdAndCompletedTrue(Long studentId, Long courseId);
}
