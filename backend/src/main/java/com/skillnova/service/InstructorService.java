package com.skillnova.service;

import com.skillnova.dto.CourseDtos.*;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.entity.*;
import com.skillnova.exception.BadRequestException;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.mapper.DtoMapper;
import com.skillnova.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class InstructorService {
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public InstructorService(
        UserRepository userRepository,
        CategoryRepository categoryRepository,
        CourseRepository courseRepository,
        LessonRepository lessonRepository,
        EnrollmentRepository enrollmentRepository,
        LessonProgressRepository progressRepository,
        AssignmentRepository assignmentRepository,
        AssignmentSubmissionRepository submissionRepository,
        QuizRepository quizRepository,
        QuizAttemptRepository quizAttemptRepository
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    public Map<String, Object> getDashboard(Long instructorId) {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCourses", courseRepository.countByInstructorId(instructorId));
        stats.put("publishedCourses", courseRepository.countByInstructorIdAndStatus(instructorId, CourseStatus.PUBLISHED));
        stats.put("pendingCourses", courseRepository.countByInstructorIdAndStatus(instructorId, CourseStatus.PENDING_APPROVAL));
        stats.put("totalStudents", enrollmentRepository.countByCourseInstructorId(instructorId));
        stats.put("totalAssignments", assignmentRepository.countByInstructorId(instructorId));
        stats.put("pendingSubmissions", submissionRepository.countByAssignmentInstructorIdAndStatus(instructorId, SubmissionStatus.SUBMITTED));
        stats.put("totalQuizzes", quizRepository.countByInstructorId(instructorId));
        stats.put("courses", getMyCourses(instructorId));
        return stats;
    }

    public List<CourseDto> getMyCourses(Long instructorId) {
        return courseRepository.findByInstructorIdOrderByCreatedAtDesc(instructorId).stream()
            .map(c -> DtoMapper.toCourseDto(c, lessonRepository.countByCourseId(c.getId()), enrollmentRepository.countByCourseId(c.getId())))
            .toList();
    }

    @Transactional
    public CourseDto createCourse(Long instructorId, CourseRequest req) {
        User instructor = getUser(instructorId);
        Category category = categoryRepository.findById(req.categoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        Course c = new Course();
        c.setTitle(req.title().trim());
        c.setDescription(req.description().trim());
        c.setShortDescription(req.shortDescription());
        c.setCategory(category);
        c.setInstructor(instructor);
        c.setThumbnail(req.thumbnail());
        c.setLevel(req.level() == null ? CourseLevel.BEGINNER : req.level());
        c.setDuration(req.duration());
        c.setDurationHours(req.durationHours() == null ? BigDecimal.ONE : req.durationHours());
        c.setPrice(req.price() == null ? BigDecimal.ZERO : req.price());
        c.setStatus(CourseStatus.DRAFT);
        Course saved = courseRepository.save(c);
        return DtoMapper.toCourseDto(saved, 0, 0);
    }

    @Transactional
    public CourseDto updateCourse(Long instructorId, Long courseId, CourseRequest req) {
        Course c = getOwnedCourse(instructorId, courseId);
        Category category = categoryRepository.findById(req.categoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        c.setTitle(req.title().trim());
        c.setDescription(req.description().trim());
        c.setShortDescription(req.shortDescription());
        c.setCategory(category);
        if (req.thumbnail() != null) c.setThumbnail(req.thumbnail());
        if (req.level() != null) c.setLevel(req.level());
        if (req.duration() != null) c.setDuration(req.duration());
        if (req.durationHours() != null) c.setDurationHours(req.durationHours());
        if (req.price() != null) c.setPrice(req.price());
        Course saved = courseRepository.save(c);
        return DtoMapper.toCourseDto(saved, lessonRepository.countByCourseId(courseId), enrollmentRepository.countByCourseId(courseId));
    }

    @Transactional
    public void deleteCourse(Long instructorId, Long courseId) {
        Course c = getOwnedCourse(instructorId, courseId);
        long enrolledCount = enrollmentRepository.countByCourseId(courseId);
        if (enrolledCount > 0) {
            throw new BadRequestException(
                "Cannot delete this course because " + enrolledCount + " student(s) are enrolled. Archive it instead."
            );
        }
        courseRepository.delete(c);
    }

    @Transactional
    public CourseDto submitForApproval(Long instructorId, Long courseId) {
        Course c = getOwnedCourse(instructorId, courseId);
        c.setStatus(CourseStatus.PENDING_APPROVAL);
        Course saved = courseRepository.save(c);
        return DtoMapper.toCourseDto(saved, lessonRepository.countByCourseId(courseId), enrollmentRepository.countByCourseId(courseId));
    }

    @Transactional
    public LessonDto addLesson(Long instructorId, Long courseId, LessonRequest req) {
        Course c = getOwnedCourse(instructorId, courseId);
        int order = req.lessonOrder() == null ? (int) lessonRepository.countByCourseId(courseId) + 1 : req.lessonOrder();
        if (order < 1) {
            throw new BadRequestException("Lesson order must be a positive number (1 or greater).");
        }
        if (lessonRepository.existsByCourseIdAndLessonOrder(courseId, order)) {
            throw new BadRequestException("A lesson with order " + order + " already exists in this course.");
        }
        Lesson l = new Lesson();
        l.setCourse(c);
        l.setTitle(req.title().trim());
        l.setDescription(req.description());
        l.setVideoUrl(req.videoUrl());
        l.setLessonOrder(order);
        l.setDuration(req.duration());
        return DtoMapper.toLessonDto(lessonRepository.save(l));
    }

    @Transactional
    public LessonDto updateLesson(Long instructorId, Long lessonId, LessonRequest req) {
        Lesson l = lessonRepository.findById(lessonId)
            .orElseThrow(() -> new ResourceNotFoundException("Lesson not found."));
        if (!l.getCourse().getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You do not own this lesson's course.");
        }
        if (req.lessonOrder() != null) {
            if (req.lessonOrder() < 1) {
                throw new BadRequestException("Lesson order must be a positive number (1 or greater).");
            }
            if (lessonRepository.existsByCourseIdAndLessonOrderAndIdNot(l.getCourse().getId(), req.lessonOrder(), lessonId)) {
                throw new BadRequestException("A lesson with order " + req.lessonOrder() + " already exists in this course.");
            }
            l.setLessonOrder(req.lessonOrder());
        }
        l.setTitle(req.title().trim());
        l.setDescription(req.description());
        l.setVideoUrl(req.videoUrl());
        l.setDuration(req.duration());
        return DtoMapper.toLessonDto(lessonRepository.save(l));
    }

    @Transactional
    public void deleteLesson(Long instructorId, Long lessonId) {
        Lesson l = lessonRepository.findById(lessonId)
            .orElseThrow(() -> new ResourceNotFoundException("Lesson not found."));
        if (!l.getCourse().getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You do not own this lesson's course.");
        }
        lessonRepository.delete(l);
    }

    public List<EnrollmentDto> getStudents(Long instructorId) {
        return enrollmentRepository.findByCourseInstructorIdOrderByEnrolledAtDesc(instructorId).stream()
            .map(e -> {
                long total = lessonRepository.countByCourseId(e.getCourse().getId());
                long done = progressRepository.countByStudentIdAndLessonCourseIdAndCompletedTrue(e.getStudent().getId(), e.getCourse().getId());
                int pct = total > 0 ? (int) Math.round((done * 100.0) / total) : 0;
                return new EnrollmentDto(
                    e.getId(), e.getStudent().getId(), e.getStudent().getFullName(), e.getStudent().getEmail(),
                    e.getCourse().getId(), e.getCourse().getTitle(), e.getCourse().getThumbnail(),
                    e.getCourse().getCategory().getName(), e.getCourse().getInstructor().getFullName(),
                    e.getEnrollmentStatus(), (int) done, (int) total, pct, e.getEnrolledAt()
                );
            })
            .toList();
    }

    public List<AssignmentDto> getAssignments(Long instructorId) {
        return assignmentRepository.findByInstructorIdOrderByCreatedAtDesc(instructorId).stream()
            .map(a -> new AssignmentDto(
                a.getId(), a.getCourse().getId(), a.getCourse().getTitle(),
                a.getInstructor().getId(), a.getInstructor().getFullName(),
                a.getTitle(), a.getDescription(), a.getDueDate(), a.getTotalMarks(), a.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public AssignmentDto createAssignment(Long instructorId, AssignmentRequest req) {
        Course c = getOwnedCourse(instructorId, req.courseId());
        Assignment a = new Assignment();
        a.setCourse(c);
        a.setInstructor(c.getInstructor());
        a.setTitle(req.title().trim());
        a.setDescription(req.description());
        a.setDueDate(req.dueDate());
        a.setTotalMarks(req.totalMarks() == null ? 100 : req.totalMarks());
        Assignment saved = assignmentRepository.save(a);
        return new AssignmentDto(
            saved.getId(), c.getId(), c.getTitle(), c.getInstructor().getId(), c.getInstructor().getFullName(),
            saved.getTitle(), saved.getDescription(), saved.getDueDate(), saved.getTotalMarks(), saved.getCreatedAt()
        );
    }

    public List<SubmissionDto> getSubmissions(Long instructorId) {
        return submissionRepository.findByAssignmentInstructorIdOrderBySubmittedAtDesc(instructorId).stream()
            .map(s -> new SubmissionDto(
                s.getId(), s.getAssignment().getId(), s.getAssignment().getTitle(),
                s.getStudent().getId(), s.getStudent().getFullName(),
                s.getSubmissionText(), s.getAttachmentUrl(), s.getMarks(),
                s.getFeedback(), s.getStatus(), s.getSubmittedAt(), s.getGradedAt()
            ))
            .toList();
    }

    @Transactional
    public SubmissionDto gradeSubmission(Long instructorId, Long submissionId, GradeRequest req) {
        AssignmentSubmission s = submissionRepository.findById(submissionId)
            .orElseThrow(() -> new ResourceNotFoundException("Submission not found."));
        if (!s.getAssignment().getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You do not own this assignment.");
        }
        if (req.marks() < 0 || req.marks() > s.getAssignment().getTotalMarks()) {
            throw new BadRequestException("Marks must be between 0 and " + s.getAssignment().getTotalMarks());
        }
        s.setMarks(req.marks());
        s.setFeedback(req.feedback());
        s.setStatus(SubmissionStatus.GRADED);
        s.setGradedAt(LocalDateTime.now());
        AssignmentSubmission saved = submissionRepository.save(s);
        return new SubmissionDto(
            saved.getId(), saved.getAssignment().getId(), saved.getAssignment().getTitle(),
            saved.getStudent().getId(), saved.getStudent().getFullName(),
            saved.getSubmissionText(), saved.getAttachmentUrl(), saved.getMarks(),
            saved.getFeedback(), saved.getStatus(), saved.getSubmittedAt(), saved.getGradedAt()
        );
    }

    public List<QuizInstructorDto> getQuizzes(Long instructorId) {
        return quizRepository.findByInstructorIdOrderByCreatedAtDesc(instructorId).stream()
            .map(this::toQuizInstructorDto).toList();
    }

    @Transactional
    public QuizInstructorDto createQuiz(Long instructorId, QuizCreateRequest req) {
        Course c = getOwnedCourse(instructorId, req.courseId());
        Quiz quiz = new Quiz();
        quiz.setCourse(c);
        quiz.setInstructor(c.getInstructor());
        quiz.setTitle(req.title().trim());
        quiz.setDescription(req.description());
        applyQuestions(quiz, req.questions());
        return toQuizInstructorDto(quizRepository.save(quiz));
    }

    @Transactional
    public QuizInstructorDto updateQuiz(Long instructorId, Long quizId, QuizCreateRequest req) {
        Quiz quiz = quizRepository.findById(quizId)
            .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        if (!quiz.getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You do not own this quiz.");
        }
        quiz.setTitle(req.title().trim());
        quiz.setDescription(req.description());
        quiz.getQuestions().clear();
        applyQuestions(quiz, req.questions());
        return toQuizInstructorDto(quizRepository.save(quiz));
    }

    @Transactional
    public void deleteQuiz(Long instructorId, Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
            .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        if (!quiz.getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You do not own this quiz.");
        }
        quizRepository.delete(quiz);
    }

    public Map<String, Object> getAnalytics(Long instructorId) {
        List<CourseDto> myCourses = getMyCourses(instructorId);
        List<EnrollmentDto> enrollments = getStudents(instructorId);
        double avgCompletion = enrollments.isEmpty() ? 0.0 :
            enrollments.stream().mapToInt(EnrollmentDto::progressPercentage).average().orElse(0.0);
        List<QuizAttempt> attempts = quizAttemptRepository.findByQuizInstructorIdOrderByAttemptedAtDesc(instructorId);
        double avgQuizScore = attempts.isEmpty() ? 0.0 :
            attempts.stream().filter(a -> a.getTotalMarks() > 0)
                .mapToDouble(a -> (a.getScore() * 100.0) / a.getTotalMarks()).average().orElse(0.0);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("courses", myCourses);
        data.put("totalEnrollments", enrollments.size());
        data.put("averageCompletionRate", Math.round(avgCompletion * 10.0) / 10.0);
        data.put("quizAttemptsCount", attempts.size());
        data.put("averageQuizScore", Math.round(avgQuizScore * 10.0) / 10.0);
        data.put("pendingSubmissions", submissionRepository.countByAssignmentInstructorIdAndStatus(instructorId, SubmissionStatus.SUBMITTED));
        return data;
    }

    private void applyQuestions(Quiz quiz, List<QuizQuestionRequest> list) {
        for (QuizQuestionRequest qr : list) {
            QuizQuestion q = new QuizQuestion();
            q.setQuiz(quiz);
            q.setQuestionText(qr.questionText().trim());
            q.setOptionA(qr.optionA().trim());
            q.setOptionB(qr.optionB().trim());
            q.setOptionC(qr.optionC().trim());
            q.setOptionD(qr.optionD().trim());
            q.setCorrectOption(qr.correctOption().trim().toUpperCase());
            q.setMarks(qr.marks() == null ? 1 : qr.marks());
            quiz.getQuestions().add(q);
        }
    }

    private QuizInstructorDto toQuizInstructorDto(Quiz q) {
        List<QuizQuestionRequest> qs = q.getQuestions().stream()
            .map(qq -> new QuizQuestionRequest(
                qq.getQuestionText(), qq.getOptionA(), qq.getOptionB(),
                qq.getOptionC(), qq.getOptionD(), qq.getCorrectOption(), qq.getMarks()
            )).toList();
        return new QuizInstructorDto(q.getId(), q.getCourse().getId(), q.getCourse().getTitle(), q.getTitle(), q.getDescription(), qs, q.getCreatedAt());
    }

    private Course getOwnedCourse(Long instructorId, Long courseId) {
        Course c = courseRepository.findById(courseId)
            .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        if (!c.getInstructor().getId().equals(instructorId)) {
            throw new ForbiddenException("You can only manage your own courses.");
        }
        return c;
    }

    private User getUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
