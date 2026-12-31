package com.skillnova;

import com.skillnova.dto.LearningDtos.InstructorApplicationDto;
import com.skillnova.dto.LearningDtos.InstructorApplicationRequest;
import com.skillnova.entity.ApplicationStatus;
import com.skillnova.entity.InstructorApplication;
import com.skillnova.entity.Role;
import com.skillnova.entity.User;
import com.skillnova.exception.BadRequestException;
import com.skillnova.repository.*;
import com.skillnova.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InstructorApplicationServiceTest {
    @Mock private UserRepository userRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private LessonRepository lessonRepository;
    @Mock private EnrollmentRepository enrollmentRepository;
    @Mock private LessonProgressRepository progressRepository;
    @Mock private AssignmentRepository assignmentRepository;
    @Mock private AssignmentSubmissionRepository submissionRepository;
    @Mock private QuizRepository quizRepository;
    @Mock private QuizAttemptRepository quizAttemptRepository;
    @Mock private CertificateRepository certificateRepository;
    @Mock private InstructorApplicationRepository applicationRepository;

    private StudentService studentService;

    @BeforeEach
    void setUp() {
        studentService = new StudentService(
            userRepository, courseRepository, lessonRepository, enrollmentRepository,
            progressRepository, assignmentRepository, submissionRepository, quizRepository,
            quizAttemptRepository, certificateRepository, applicationRepository
        );
    }

    @Test
    void submitInstructorApplicationCreatesPendingRecord() {
        User student = new User();
        student.setId(10L);
        student.setFullName("Kumar P");
        student.setEmail("demo@skillnova.io");
        student.setRole(Role.STUDENT);

        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(applicationRepository.existsByUserIdAndApplicationStatus(10L, ApplicationStatus.PENDING)).thenReturn(false);
        when(applicationRepository.save(any(InstructorApplication.class))).thenAnswer(inv -> inv.getArgument(0));

        InstructorApplicationDto dto = studentService.submitInstructorApplication(
            10L,
            new InstructorApplicationRequest("B.Des Animation", "2 years", "3D Modeling")
        );

        assertEquals(ApplicationStatus.PENDING, dto.status());
        assertEquals("B.Des Animation", dto.qualification());
        assertEquals("3D Modeling", dto.specialization());
    }

    @Test
    void submitInstructorApplicationRejectsDuplicatePending() {
        User student = new User();
        student.setId(10L);
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(applicationRepository.existsByUserIdAndApplicationStatus(10L, ApplicationStatus.PENDING)).thenReturn(true);

        assertThrows(BadRequestException.class, () ->
            studentService.submitInstructorApplication(
                10L,
                new InstructorApplicationRequest("B.Des", "1 year", "2D")
            )
        );
    }
}
