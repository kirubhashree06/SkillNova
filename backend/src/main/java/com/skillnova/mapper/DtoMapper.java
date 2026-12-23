package com.skillnova.mapper;

import com.skillnova.dto.AuthDtos.UserSummary;
import com.skillnova.dto.CourseDtos.CategoryDto;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.CourseDtos.LessonDto;
import com.skillnova.entity.Category;
import com.skillnova.entity.Course;
import com.skillnova.entity.Lesson;
import com.skillnova.entity.User;

public final class DtoMapper {
    private DtoMapper() {}

    public static UserSummary toUserSummary(User u) {
        return new UserSummary(
            u.getId(),
            u.getFullName(),
            u.getEmail(),
            u.getPhone(),
            u.getProfileImage(),
            u.getBio(),
            u.getSpecialization(),
            u.getRole(),
            u.getAccountStatus(),
            u.getStreakDays(),
            u.getCreatedAt()
        );
    }

    public static CategoryDto toCategoryDto(Category c, long courseCount) {
        return new CategoryDto(
            c.getId(),
            c.getName(),
            c.getDescription(),
            c.getImage(),
            c.getAccentColor(),
            courseCount
        );
    }

    public static CourseDto toCourseDto(Course c, long lessonCount, long enrolledCount) {
        return new CourseDto(
            c.getId(),
            c.getTitle(),
            c.getDescription(),
            c.getShortDescription(),
            c.getCategory().getId(),
            c.getCategory().getName(),
            c.getInstructor().getId(),
            c.getInstructor().getFullName(),
            c.getInstructor().getSpecialization(),
            c.getThumbnail(),
            c.getLevel(),
            c.getDuration(),
            c.getDurationHours(),
            c.getPrice(),
            c.getRating(),
            c.getStatus(),
            c.getAdminFeedback(),
            lessonCount,
            enrolledCount,
            c.getCreatedAt(),
            c.getUpdatedAt()
        );
    }

    public static LessonDto toLessonDto(Lesson l) {
        return new LessonDto(
            l.getId(),
            l.getCourse().getId(),
            l.getTitle(),
            l.getDescription(),
            l.getVideoUrl(),
            l.getLessonOrder(),
            l.getDuration()
        );
    }
}
