package com.skillnova;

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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InstructorCourseDeleteGuardTest {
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

    @BeforeEach
    void setUp() {
        instructorService = new InstructorService(
            userRepository, categoryRepository, courseRepository, lessonRepository,
            enrollmentRepository, progressRepository, assignmentRepository,
            submissionRepository, quizRepository, quizAttemptRepository
        );
    }

    @Test
    void deleteCourseRejectedWhenStudentsEnrolled() {
        User owner = new User();
        owner.setId(2L);
        Course c = new Course();
        c.setId(10L);
        c.setInstructor(owner);
        when(courseRepository.findById(10L)).thenReturn(Optional.of(c));
        when(enrollmentRepository.countByCourseId(10L)).thenReturn(3L);

        assertThrows(BadRequestException.class, () -> instructorService.deleteCourse(2L, 10L));
        verify(courseRepository, never()).delete(any());
    }

    @Test
    void deleteCourseAllowedWhenNoEnrollments() {
        User owner = new User();
        owner.setId(2L);
        Course c = new Course();
        c.setId(11L);
        c.setInstructor(owner);
        when(courseRepository.findById(11L)).thenReturn(Optional.of(c));
        when(enrollmentRepository.countByCourseId(11L)).thenReturn(0L);

        instructorService.deleteCourse(2L, 11L);
        verify(courseRepository).delete(c);
    }
}
