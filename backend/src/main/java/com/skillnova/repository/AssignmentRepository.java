package com.skillnova.repository;

import com.skillnova.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByCourseIdOrderByDueDateAsc(Long courseId);
    List<Assignment> findByInstructorIdOrderByCreatedAtDesc(Long instructorId);
    List<Assignment> findByCourseIdInOrderByDueDateAsc(List<Long> courseIds);
    long countByInstructorId(Long instructorId);
}
