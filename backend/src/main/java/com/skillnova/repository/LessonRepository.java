package com.skillnova.repository;

import com.skillnova.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByCourseIdOrderByLessonOrderAsc(Long courseId);
    boolean existsByCourseIdAndLessonOrder(Long courseId, Integer lessonOrder);
    boolean existsByCourseIdAndLessonOrderAndIdNot(Long courseId, Integer lessonOrder, Long id);
    long countByCourseId(Long courseId);
}
