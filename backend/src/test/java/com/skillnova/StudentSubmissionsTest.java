package com.skillnova;

import com.skillnova.dto.LearningDtos.SubmissionDto;
import com.skillnova.entity.Assignment;
import com.skillnova.entity.AssignmentSubmission;
import com.skillnova.entity.SubmissionStatus;
import com.skillnova.entity.User;
import com.skillnova.repository.*;
import com.skillnova.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentSubmissionsTest {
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

    private StudentService studentService;

    @BeforeEach
    void setUp() {
        studentService = new StudentService(
            userRepository, courseRepository, lessonRepository, enrollmentRepository,
            progressRepository, assignmentRepository, submissionRepository, quizRepository,
            quizAttemptRepository, certificateRepository
        );
    }

    @Test
    void getMySubmissionsReturnsGradedAndFeedbackDetails() {
        User student = new User();
        student.setId(3L);
        student.setFullName("Kumar P");
        Assignment assignment = new Assignment();
        assignment.setTitle("Bouncing Ball Arcs");

        AssignmentSubmission sub = new AssignmentSubmission();
        sub.setAssignment(assignment);
        sub.setStudent(student);
        sub.setSubmissionText("Timing notes attached.");
        sub.setMarks(92);
        sub.setFeedback("Excellent spacing!");
        sub.setStatus(SubmissionStatus.GRADED);

        when(submissionRepository.findByStudentIdOrderBySubmittedAtDesc(3L)).thenReturn(List.of(sub));

        List<SubmissionDto> result = studentService.getMySubmissions(3L);
        assertEquals(1, result.size());
        assertEquals(92, result.get(0).marks());
        assertEquals("Excellent spacing!", result.get(0).feedback());
        assertEquals(SubmissionStatus.GRADED, result.get(0).status());
    }
}
