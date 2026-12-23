package com.skillnova.dto;

import com.skillnova.entity.CourseLevel;
import com.skillnova.entity.CourseStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class CourseDtos {
    public record CategoryDto(
        Long id,
        String name,
        String description,
        String image,
        String accentColor,
        long courseCount
    ) {}

    public record CategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(max = 100)
        String name,
        @Size(max = 400) String description,
        @Size(max = 500) String image,
        @Size(max = 20) String accentColor
    ) {}

    public record LessonDto(
        Long id,
        Long courseId,
        String title,
        String description,
        String videoUrl,
        Integer lessonOrder,
        String duration
    ) {}

    public record LessonRequest(
        @NotBlank(message = "Lesson title is required")
        @Size(max = 180)
        String title,
        String description,
        String videoUrl,
        Integer lessonOrder,
        String duration
    ) {}

    public record CourseDto(
        Long id,
        String title,
        String description,
        String shortDescription,
        Long categoryId,
        String categoryName,
        Long instructorId,
        String instructorName,
        String instructorSpecialization,
        String thumbnail,
        CourseLevel level,
        String duration,
        BigDecimal durationHours,
        BigDecimal price,
        BigDecimal rating,
        CourseStatus status,
        String adminFeedback,
        long lessonCount,
        long enrolledCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
    ) {}

    public record CourseDetailDto(
        CourseDto course,
        List<LessonDto> lessons
    ) {}

    public record CourseRequest(
        @NotBlank(message = "Course title is required")
        @Size(min = 3, max = 180)
        String title,
        @NotBlank(message = "Course description is required")
        String description,
        @Size(max = 320) String shortDescription,
        @NotNull(message = "Category is required")
        Long categoryId,
        String thumbnail,
        CourseLevel level,
        String duration,
        BigDecimal durationHours,
        BigDecimal price
    ) {}

    public record FeedbackRequest(@Size(max = 500) String feedback) {}
}
