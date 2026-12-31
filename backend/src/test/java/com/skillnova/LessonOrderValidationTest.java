package com.skillnova;

import com.skillnova.dto.CourseDtos.LessonRequest;
import com.skillnova.entity.Course;
import com.skillnova.entity.User;
import com.skillnova.exception.BadRequestException;
import com.skillnova.repository.*;
import com.skillnova.service.InstructorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LessonOrderValidationTest {
    @Mock private UserRepository userRepository;
    @Mock private CategoryRepository categoryRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private LessonRepository lessonRepository;
    @Mock private EnrollmentRepository enrollmentRepository;
    @Mock private LessonProgressRepository progressRepository;
    @Mock private AssignmentRepository assignmentRepository;
    @Mock private AssignmentSubmissionRepository submissionRepository;
    @Mock private QuizRepository quizRepository;
    @Mock private QuizAttemptRepository quizAttemptRepository;

    private InstructorService instructorService;
    private Course ownedCourse;

    @BeforeEach
    void setUp() {
        instructorService = new InstructorService(
            userRepository, categoryRepository, courseRepository, lessonRepository,
            enrollmentRepository, progressRepository, assignmentRepository,
            submissionRepository, quizRepository, quizAttemptRepository
        );
        User instructor = new User();
        instructor.setId(2L);
        ownedCourse = new Course();
        ownedCourse.setInstructor(instructor);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(ownedCourse));
    }

    @Test
    void addLessonRejectsZeroOrder() {
        LessonRequest req = new LessonRequest("Intro", "Desc", "https://example.com/v.mp4", 0, "5:00");
        assertThrows(BadRequestException.class, () -> instructorService.addLesson(2L, 10L, req));
    }

    @Test
    void addLessonRejectsDuplicateOrder() {
        when(lessonRepository.existsByCourseIdAndLessonOrder(10L, 1)).thenReturn(true);
        LessonRequest req = new LessonRequest("Duplicate", "Desc", "https://example.com/v.mp4", 1, "5:00");
        assertThrows(BadRequestException.class, () -> instructorService.addLesson(2L, 10L, req));
    }
}
