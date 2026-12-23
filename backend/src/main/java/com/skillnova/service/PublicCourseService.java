package com.skillnova.service;

import com.skillnova.dto.CourseDtos.*;
import com.skillnova.entity.Course;
import com.skillnova.entity.CourseLevel;
import com.skillnova.entity.CourseStatus;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.mapper.DtoMapper;
import com.skillnova.repository.CategoryRepository;
import com.skillnova.repository.CourseRepository;
import com.skillnova.repository.EnrollmentRepository;
import com.skillnova.repository.LessonRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PublicCourseService {
    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;

    public PublicCourseService(
        CourseRepository courseRepository,
        CategoryRepository categoryRepository,
        LessonRepository lessonRepository,
        EnrollmentRepository enrollmentRepository
    ) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    public List<CategoryDto> listCategories() {
        return categoryRepository.findAll().stream()
            .map(c -> DtoMapper.toCategoryDto(c, courseRepository.countByCategoryId(c.getId())))
            .toList();
    }

    public List<CourseDto> listPublishedCourses(Long categoryId, CourseLevel level, String search) {
        String normalized = (search == null || search.isBlank()) ? null : search.trim();
        return courseRepository.searchPublished(categoryId, level, normalized).stream()
            .map(c -> DtoMapper.toCourseDto(
                c,
                lessonRepository.countByCourseId(c.getId()),
                enrollmentRepository.countByCourseId(c.getId())
            ))
            .toList();
    }

    public CourseDetailDto getPublishedCourseDetail(Long id) {
        Course course = courseRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Course is not published.");
        }
        List<LessonDto> lessons = lessonRepository.findByCourseIdOrderByLessonOrderAsc(course.getId())
            .stream().map(DtoMapper::toLessonDto).toList();
        CourseDto dto = DtoMapper.toCourseDto(
            course,
            lessons.size(),
            enrollmentRepository.countByCourseId(course.getId())
        );
        return new CourseDetailDto(dto, lessons);
    }
}
