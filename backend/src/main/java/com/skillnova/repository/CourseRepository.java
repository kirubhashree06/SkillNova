package com.skillnova.repository;

import com.skillnova.entity.Course;
import com.skillnova.entity.CourseLevel;
import com.skillnova.entity.CourseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByInstructorIdOrderByCreatedAtDesc(Long instructorId);
    List<Course> findByStatusOrderByCreatedAtDesc(CourseStatus status);
    long countByStatus(CourseStatus status);
    long countByCategoryId(Long categoryId);
    long countByInstructorId(Long instructorId);
    long countByInstructorIdAndStatus(Long instructorId, CourseStatus status);

    @Query("""
        SELECT c FROM Course c
        WHERE c.status = com.skillnova.entity.CourseStatus.PUBLISHED
          AND (:categoryId IS NULL OR c.category.id = :categoryId)
          AND (:level IS NULL OR c.level = :level)
          AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY c.createdAt DESC
    """)
    List<Course> searchPublished(
        @Param("categoryId") Long categoryId,
        @Param("level") CourseLevel level,
        @Param("search") String search
    );

    @Query("""
        SELECT c FROM Course c
        WHERE (:status IS NULL OR c.status = :status)
          AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.instructor.fullName) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY c.createdAt DESC
    """)
    List<Course> searchAllAdmin(@Param("status") CourseStatus status, @Param("search") String search);
}
