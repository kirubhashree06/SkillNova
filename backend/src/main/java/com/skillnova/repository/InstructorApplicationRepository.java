package com.skillnova.repository;

import com.skillnova.entity.ApplicationStatus;
import com.skillnova.entity.InstructorApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InstructorApplicationRepository extends JpaRepository<InstructorApplication, Long> {
    List<InstructorApplication> findAllByOrderByAppliedAtDesc();
    List<InstructorApplication> findByUserIdOrderByAppliedAtDesc(Long userId);
    boolean existsByUserIdAndApplicationStatus(Long userId, ApplicationStatus status);
    long countByApplicationStatus(ApplicationStatus status);
}
