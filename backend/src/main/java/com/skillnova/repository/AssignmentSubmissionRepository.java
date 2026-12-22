package com.skillnova.repository;

import com.skillnova.entity.AssignmentSubmission;
import com.skillnova.entity.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    Optional<AssignmentSubmission> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    List<AssignmentSubmission> findByStudentIdOrderBySubmittedAtDesc(Long studentId);
    List<AssignmentSubmission> findByAssignmentInstructorIdOrderBySubmittedAtDesc(Long instructorId);
    long countByAssignmentInstructorIdAndStatus(Long instructorId, SubmissionStatus status);
}
