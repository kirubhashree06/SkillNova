package com.skillnova;

import com.skillnova.dto.LearningDtos.QuizAttemptDto;
import com.skillnova.entity.Quiz;
import com.skillnova.entity.QuizAttempt;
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
class StudentQuizHistoryTest {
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
    void getQuizAttemptsReturnsMappedHistory() {
        User student = new User();
        student.setId(3L);
        student.setFullName("Kumar P");
        Quiz quiz = new Quiz();
        quiz.setTitle("12 Principles Check");

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(student);
        attempt.setScore(9);
        attempt.setTotalMarks(10);

        when(quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(3L)).thenReturn(List.of(attempt));

        List<QuizAttemptDto> history = studentService.getQuizAttempts(3L);
        assertEquals(1, history.size());
        assertEquals(9, history.get(0).score());
        assertEquals(10, history.get(0).totalMarks());
        assertEquals("12 Principles Check", history.get(0).quizTitle());
    }
}
