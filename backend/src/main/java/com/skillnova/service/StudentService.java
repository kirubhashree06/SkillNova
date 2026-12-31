package com.skillnova.service;

import com.skillnova.dto.AuthDtos.ProfileUpdateRequest;
import com.skillnova.dto.AuthDtos.UserSummary;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.entity.*;
import com.skillnova.exception.BadRequestException;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.mapper.DtoMapper;
import com.skillnova.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class StudentService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final CertificateRepository certificateRepository;
    private final InstructorApplicationRepository applicationRepository;

    public StudentService(
        UserRepository userRepository,
        CourseRepository courseRepository,
        LessonRepository lessonRepository,
        EnrollmentRepository enrollmentRepository,
        LessonProgressRepository progressRepository,
        AssignmentRepository assignmentRepository,
        AssignmentSubmissionRepository submissionRepository,
        QuizRepository quizRepository,
        QuizAttemptRepository quizAttemptRepository,
        CertificateRepository certificateRepository,
        InstructorApplicationRepository applicationRepository
    ) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.certificateRepository = certificateRepository;
        this.applicationRepository = applicationRepository;
    }

    public Map<String, Object> getDashboard(Long studentId) {
        User student = getUser(studentId);
        List<EnrollmentDto> enrollments = getEnrollments(studentId);
        long completedCourses = enrollments.stream().filter(e -> e.progressPercentage() == 100).count();
        long completedLessons = progressRepository.countByStudentIdAndCompletedTrue(studentId);
        double totalHours = enrollments.stream()
            .mapToDouble(e -> {
                Course c = courseRepository.findById(e.courseId()).orElse(null);
                if (c == null) return 0.0;
                return c.getDurationHours().doubleValue() * (e.progressPercentage() / 100.0);
            })
            .sum();

        Set<Long> enrolledCourseIds = new HashSet<>();
        enrollments.forEach(e -> enrolledCourseIds.add(e.courseId()));

        List<CourseDto> recommended = courseRepository.findByStatusOrderByCreatedAtDesc(CourseStatus.PUBLISHED)
            .stream()
            .filter(c -> !enrolledCourseIds.contains(c.getId()))
            .limit(4)
            .map(c -> DtoMapper.toCourseDto(c, lessonRepository.countByCourseId(c.getId()), enrollmentRepository.countByCourseId(c.getId())))
            .toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", DtoMapper.toUserSummary(student));
        result.put("enrolledCount", enrollments.size());
        result.put("completedCoursesCount", completedCourses);
        result.put("completedLessonsCount", completedLessons);
        result.put("learningHours", Math.round(totalHours * 10.0) / 10.0);
        result.put("streakDays", student.getStreakDays());
        result.put("enrollments", enrollments);
        result.put("recommendedCourses", recommended);
        return result;
    }

    @Transactional
    public UserSummary updateProfile(Long studentId, ProfileUpdateRequest req) {
        User student = getUser(studentId);
        if (req.fullName() != null && !req.fullName().isBlank()) student.setFullName(req.fullName().trim());
        if (req.phone() != null) student.setPhone(req.phone().trim());
        if (req.bio() != null) student.setBio(req.bio().trim());
        if (req.specialization() != null) student.setSpecialization(req.specialization().trim());
        if (req.profileImage() != null) student.setProfileImage(req.profileImage().trim());
        return DtoMapper.toUserSummary(userRepository.save(student));
    }

    public List<EnrollmentDto> getEnrollments(Long studentId) {
        return enrollmentRepository.findByStudentIdOrderByEnrolledAtDesc(studentId).stream()
            .map(e -> {
                long total = lessonRepository.countByCourseId(e.getCourse().getId());
                long completed = progressRepository.countByStudentIdAndLessonCourseIdAndCompletedTrue(studentId, e.getCourse().getId());
                int pct = total > 0 ? (int) Math.round((completed * 100.0) / total) : 0;
                return new EnrollmentDto(
                    e.getId(),
                    e.getStudent().getId(),
                    e.getStudent().getFullName(),
                    e.getStudent().getEmail(),
                    e.getCourse().getId(),
                    e.getCourse().getTitle(),
                    e.getCourse().getThumbnail(),
                    e.getCourse().getCategory().getName(),
                    e.getCourse().getInstructor().getFullName(),
                    e.getEnrollmentStatus(),
                    (int) completed,
                    (int) total,
                    pct,
                    e.getEnrolledAt()
                );
            })
            .toList();
    }

    @Transactional
    public EnrollmentDto enroll(Long studentId, Long courseId) {
        User student = getUser(studentId);
        Course course = courseRepository.findById(courseId)
            .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new BadRequestException("Only published courses are open for enrollment.");
        }
        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new BadRequestException("You are already enrolled in this course.");
        }
        Enrollment e = new Enrollment();
        e.setStudent(student);
        e.setCourse(course);
        e.setEnrollmentStatus(EnrollmentStatus.ACTIVE);
        enrollmentRepository.save(e);
        return getEnrollments(studentId).stream()
            .filter(dto -> dto.courseId().equals(courseId))
            .findFirst()
            .orElseThrow();
    }

    public List<ProgressDto> getProgress(Long studentId) {
        return progressRepository.findByStudentId(studentId).stream()
            .map(p -> new ProgressDto(
                p.getLesson().getId(),
                p.getLesson().getCourse().getId(),
                p.isCompleted(),
                p.getNotes(),
                p.getCompletedAt(),
                p.getLastAccessedAt()
            ))
            .toList();
    }

    @Transactional
    public ProgressDto completeLesson(Long studentId, Long lessonId, LessonCompleteRequest req) {
        User student = getUser(studentId);
        Lesson lesson = lessonRepository.findById(lessonId)
            .orElseThrow(() -> new ResourceNotFoundException("Lesson not found."));
        Long courseId = lesson.getCourse().getId();
        if (!enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new ForbiddenException("Enroll in this course before completing lessons.");
        }

        LessonProgress progress = progressRepository.findByStudentIdAndLessonId(studentId, lessonId)
            .orElseGet(() -> {
                LessonProgress lp = new LessonProgress();
                lp.setStudent(student);
                lp.setLesson(lesson);
                return lp;
            });

        progress.setCompleted(true);
        progress.setCompletedAt(LocalDateTime.now());
        if (req != null && req.notes() != null) {
            progress.setNotes(req.notes());
        }
        LessonProgress saved = progressRepository.save(progress);

        // Check if entire course is now completed and auto-issue certificate
        long total = lessonRepository.countByCourseId(courseId);
        long completed = progressRepository.countByStudentIdAndLessonCourseIdAndCompletedTrue(studentId, courseId);
        if (total > 0 && completed >= total) {
            enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId).ifPresent(enr -> {
                enr.setEnrollmentStatus(EnrollmentStatus.COMPLETED);
                enrollmentRepository.save(enr);
            });
            if (!certificateRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
                Certificate cert = new Certificate();
                cert.setStudent(student);
                cert.setCourse(lesson.getCourse());
                cert.setCertificateNumber("SN-" + courseId + "-" + studentId + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
                certificateRepository.save(cert);
            }
        }

        return new ProgressDto(saved.getLesson().getId(), courseId, saved.isCompleted(), saved.getNotes(), saved.getCompletedAt(), saved.getLastAccessedAt());
    }

    public List<AssignmentDto> getAssignments(Long studentId) {
        List<Long> courseIds = enrollmentRepository.findByStudentIdOrderByEnrolledAtDesc(studentId)
            .stream().map(e -> e.getCourse().getId()).toList();
        if (courseIds.isEmpty()) return List.of();
        return assignmentRepository.findByCourseIdInOrderByDueDateAsc(courseIds).stream()
            .map(a -> new AssignmentDto(
                a.getId(), a.getCourse().getId(), a.getCourse().getTitle(),
                a.getInstructor().getId(), a.getInstructor().getFullName(),
                a.getTitle(), a.getDescription(), a.getDueDate(), a.getTotalMarks(), a.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public SubmissionDto submitAssignment(Long studentId, Long assignmentId, SubmissionRequest req) {
        User student = getUser(studentId);
        Assignment a = assignmentRepository.findById(assignmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Assignment not found."));
        if (!enrollmentRepository.existsByStudentIdAndCourseId(studentId, a.getCourse().getId())) {
            throw new ForbiddenException("You must be enrolled in this course to submit.");
        }
        AssignmentSubmission sub = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId)
            .orElseGet(() -> {
                AssignmentSubmission s = new AssignmentSubmission();
                s.setAssignment(a);
                s.setStudent(student);
                return s;
            });
        sub.setSubmissionText(req.submissionText());
        sub.setAttachmentUrl(req.attachmentUrl());
        sub.setStatus(SubmissionStatus.SUBMITTED);
        sub.setSubmittedAt(LocalDateTime.now());
        AssignmentSubmission saved = submissionRepository.save(sub);
        return new SubmissionDto(
            saved.getId(), a.getId(), a.getTitle(), student.getId(), student.getFullName(),
            saved.getSubmissionText(), saved.getAttachmentUrl(), saved.getMarks(),
            saved.getFeedback(), saved.getStatus(), saved.getSubmittedAt(), saved.getGradedAt()
        );
    }

    public List<SubmissionDto> getMySubmissions(Long studentId) {
        return submissionRepository.findByStudentIdOrderBySubmittedAtDesc(studentId).stream()
            .map(s -> new SubmissionDto(
                s.getId(),
                s.getAssignment().getId(),
                s.getAssignment().getTitle(),
                s.getStudent().getId(),
                s.getStudent().getFullName(),
                s.getSubmissionText(),
                s.getAttachmentUrl(),
                s.getMarks(),
                s.getFeedback(),
                s.getStatus(),
                s.getSubmittedAt(),
                s.getGradedAt()
            ))
            .toList();
    }

    public List<QuizStudentDto> getQuizzes(Long studentId) {
        List<Long> courseIds = enrollmentRepository.findByStudentIdOrderByEnrolledAtDesc(studentId)
            .stream().map(e -> e.getCourse().getId()).toList();
        if (courseIds.isEmpty()) return List.of();
        return quizRepository.findByCourseIdInOrderByCreatedAtDesc(courseIds).stream()
            .map(q -> new QuizStudentDto(
                q.getId(), q.getCourse().getId(), q.getCourse().getTitle(), q.getTitle(), q.getDescription(),
                // Never expose correctOption before submission
                q.getQuestions().stream().map(qq -> new QuizQuestionStudentDto(
                    qq.getId(), qq.getQuestionText(), qq.getOptionA(), qq.getOptionB(),
                    qq.getOptionC(), qq.getOptionD(), qq.getMarks()
                )).toList(),
                q.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public QuizAttemptDto submitQuizAttempt(Long studentId, Long quizId, QuizAttemptRequest req) {
        User student = getUser(studentId);
        Quiz quiz = quizRepository.findById(quizId)
            .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        if (!enrollmentRepository.existsByStudentIdAndCourseId(studentId, quiz.getCourse().getId())) {
            throw new ForbiddenException("Enroll in this course to attempt the quiz.");
        }
        int totalMarks = 0;
        int score = 0;
        for (QuizQuestion q : quiz.getQuestions()) {
            int qMarks = q.getMarks() == null ? 1 : q.getMarks();
            totalMarks += qMarks;
            String ans = req.answers().get(q.getId());
            if (ans != null && ans.trim().equalsIgnoreCase(q.getCorrectOption())) {
                score += qMarks;
            }
        }
        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(student);
        attempt.setScore(score);
        attempt.setTotalMarks(totalMarks);
        attempt.setCompletedAt(LocalDateTime.now());
        QuizAttempt saved = quizAttemptRepository.save(attempt);
        return new QuizAttemptDto(
            saved.getId(), quiz.getId(), quiz.getTitle(), student.getId(), student.getFullName(),
            saved.getScore(), saved.getTotalMarks(), saved.getAttemptedAt(), saved.getCompletedAt()
        );
    }

    public List<QuizAttemptDto> getQuizAttempts(Long studentId) {
        return quizAttemptRepository.findByStudentIdOrderByAttemptedAtDesc(studentId).stream()
            .map(a -> new QuizAttemptDto(
                a.getId(),
                a.getQuiz().getId(),
                a.getQuiz().getTitle(),
                a.getStudent().getId(),
                a.getStudent().getFullName(),
                a.getScore(),
                a.getTotalMarks(),
                a.getAttemptedAt(),
                a.getCompletedAt()
            ))
            .toList();
    }

    public List<CertificateDto> getCertificates(Long studentId) {
        return certificateRepository.findByStudentIdOrderByIssuedAtDesc(studentId).stream()
            .map(c -> new CertificateDto(
                c.getId(), c.getStudent().getId(), c.getStudent().getFullName(),
                c.getCourse().getId(), c.getCourse().getTitle(),
                c.getCourse().getCategory().getName(), c.getCourse().getInstructor().getFullName(),
                c.getCertificateNumber(), c.getCertificateUrl(), c.getIssuedAt()
            ))
            .toList();
    }

    public List<InstructorApplicationDto> getMyInstructorApplications(Long studentId) {
        return applicationRepository.findByUserIdOrderByAppliedAtDesc(studentId).stream()
            .map(a -> new InstructorApplicationDto(
                a.getId(), a.getUser().getId(), a.getUser().getFullName(), a.getUser().getEmail(),
                a.getQualification(), a.getExperience(), a.getSpecialization(),
                a.getApplicationStatus(), a.getAdminFeedback(), a.getAppliedAt(), a.getReviewedAt()
            ))
            .toList();
    }

    @Transactional
    public InstructorApplicationDto submitInstructorApplication(Long studentId, InstructorApplicationRequest req) {
        User student = getUser(studentId);
        if (applicationRepository.existsByUserIdAndApplicationStatus(studentId, ApplicationStatus.PENDING)) {
            throw new BadRequestException("You already have a pending instructor application.");
        }
        InstructorApplication app = new InstructorApplication();
        app.setUser(student);
        app.setQualification(req.qualification().trim());
        app.setExperience(req.experience().trim());
        app.setSpecialization(req.specialization().trim());
        app.setApplicationStatus(ApplicationStatus.PENDING);
        InstructorApplication saved = applicationRepository.save(app);
        return new InstructorApplicationDto(
            saved.getId(), student.getId(), student.getFullName(), student.getEmail(),
            saved.getQualification(), saved.getExperience(), saved.getSpecialization(),
            saved.getApplicationStatus(), saved.getAdminFeedback(), saved.getAppliedAt(), saved.getReviewedAt()
        );
    }

    private User getUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
