package com.skillnova.service;

import com.skillnova.dto.AuthDtos.ProfileUpdateRequest;
import com.skillnova.dto.AuthDtos.UserSummary;
import com.skillnova.dto.CourseDtos.CategoryDto;
import com.skillnova.dto.CourseDtos.CategoryRequest;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.entity.*;
import com.skillnova.exception.BadRequestException;
import com.skillnova.exception.ResourceNotFoundException;
import com.skillnova.mapper.DtoMapper;
import com.skillnova.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final AssignmentRepository assignmentRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final NotificationRepository notificationRepository;
    private final InstructorApplicationRepository applicationRepository;

    public AdminService(
        UserRepository userRepository,
        CourseRepository courseRepository,
        CategoryRepository categoryRepository,
        LessonRepository lessonRepository,
        EnrollmentRepository enrollmentRepository,
        LessonProgressRepository progressRepository,
        AssignmentRepository assignmentRepository,
        QuizAttemptRepository quizAttemptRepository,
        NotificationRepository notificationRepository,
        InstructorApplicationRepository applicationRepository
    ) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.assignmentRepository = assignmentRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.notificationRepository = notificationRepository;
        this.applicationRepository = applicationRepository;
    }

    public Map<String, Object> getDashboard() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalUsers", userRepository.count());
        data.put("totalStudents", userRepository.countByRole(Role.STUDENT));
        data.put("totalInstructors", userRepository.countByRole(Role.INSTRUCTOR));
        data.put("totalCourses", courseRepository.count());
        data.put("publishedCourses", courseRepository.countByStatus(CourseStatus.PUBLISHED));
        data.put("pendingCourseApprovals", courseRepository.countByStatus(CourseStatus.PENDING_APPROVAL));
        data.put("pendingInstructorApplications", applicationRepository.countByApplicationStatus(ApplicationStatus.PENDING));
        data.put("totalEnrollments", enrollmentRepository.count());
        data.put("totalAssignments", assignmentRepository.count());
        return data;
    }

    public List<UserSummary> listUsers(Role role, AccountStatus status, String search) {
        String normalized = (search == null || search.isBlank()) ? null : search.trim();
        return userRepository.searchUsers(role, status, normalized).stream()
            .map(DtoMapper::toUserSummary).toList();
    }

    public UserSummary getUser(Long id) {
        return DtoMapper.toUserSummary(findUser(id));
    }

    @Transactional
    public UserSummary updateUser(Long id, ProfileUpdateRequest req) {
        User u = findUser(id);
        if (req.fullName() != null && !req.fullName().isBlank()) u.setFullName(req.fullName().trim());
        if (req.phone() != null) u.setPhone(req.phone().trim());
        if (req.bio() != null) u.setBio(req.bio().trim());
        if (req.specialization() != null) u.setSpecialization(req.specialization().trim());
        return DtoMapper.toUserSummary(userRepository.save(u));
    }

    @Transactional
    public UserSummary updateUserStatus(Long adminId, Long targetUserId, AccountStatus status) {
        User target = findUser(targetUserId);
        if (target.getRole() == Role.ADMIN && status != AccountStatus.ACTIVE) {
            long activeAdmins = userRepository.countByRoleAndAccountStatus(Role.ADMIN, AccountStatus.ACTIVE);
            if (activeAdmins <= 1 || target.getId().equals(adminId)) {
                throw new BadRequestException("Cannot deactivate or suspend the last active admin account.");
            }
        }
        target.setAccountStatus(status);
        return DtoMapper.toUserSummary(userRepository.save(target));
    }

    public List<InstructorApplicationDto> listInstructorApplications() {
        return applicationRepository.findAllByOrderByAppliedAtDesc().stream()
            .map(a -> new InstructorApplicationDto(
                a.getId(), a.getUser().getId(), a.getUser().getFullName(), a.getUser().getEmail(),
                a.getQualification(), a.getExperience(), a.getSpecialization(),
                a.getApplicationStatus(), a.getAdminFeedback(), a.getAppliedAt(), a.getReviewedAt()
            )).toList();
    }

    @Transactional
    public InstructorApplicationDto reviewApplication(Long appId, ApplicationStatus decision, String feedback) {
        InstructorApplication app = applicationRepository.findById(appId)
            .orElseThrow(() -> new ResourceNotFoundException("Instructor application not found."));
        app.setApplicationStatus(decision);
        app.setAdminFeedback(feedback);
        app.setReviewedAt(LocalDateTime.now());
        if (decision == ApplicationStatus.APPROVED) {
            User user = app.getUser();
            user.setRole(Role.INSTRUCTOR);
            user.setAccountStatus(AccountStatus.ACTIVE);
            user.setSpecialization(app.getSpecialization());
            userRepository.save(user);
        }
        InstructorApplication saved = applicationRepository.save(app);
        return new InstructorApplicationDto(
            saved.getId(), saved.getUser().getId(), saved.getUser().getFullName(), saved.getUser().getEmail(),
            saved.getQualification(), saved.getExperience(), saved.getSpecialization(),
            saved.getApplicationStatus(), saved.getAdminFeedback(), saved.getAppliedAt(), saved.getReviewedAt()
        );
    }

    public List<CourseDto> listCourses(CourseStatus status, String search) {
        String normalized = (search == null || search.isBlank()) ? null : search.trim();
        return courseRepository.searchAllAdmin(status, normalized).stream()
            .map(c -> DtoMapper.toCourseDto(c, lessonRepository.countByCourseId(c.getId()), enrollmentRepository.countByCourseId(c.getId())))
            .toList();
    }

    @Transactional
    public CourseDto updateCourseStatus(Long courseId, CourseStatus status, String feedback) {
        Course c = courseRepository.findById(courseId)
            .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        c.setStatus(status);
        if (feedback != null) c.setAdminFeedback(feedback);
        Course saved = courseRepository.save(c);
        return DtoMapper.toCourseDto(saved, lessonRepository.countByCourseId(courseId), enrollmentRepository.countByCourseId(courseId));
    }

    public List<CategoryDto> listCategories() {
        return categoryRepository.findAll().stream()
            .map(c -> DtoMapper.toCategoryDto(c, courseRepository.countByCategoryId(c.getId())))
            .toList();
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest req) {
        if (categoryRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BadRequestException("A category with that name already exists.");
        }
        Category c = new Category();
        c.setName(req.name().trim());
        c.setDescription(req.description());
        c.setImage(req.image());
        c.setAccentColor(req.accentColor() == null ? "#06B6D4" : req.accentColor());
        return DtoMapper.toCategoryDto(categoryRepository.save(c), 0);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest req) {
        Category c = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        c.setName(req.name().trim());
        c.setDescription(req.description());
        if (req.image() != null) c.setImage(req.image());
        if (req.accentColor() != null) c.setAccentColor(req.accentColor());
        return DtoMapper.toCategoryDto(categoryRepository.save(c), courseRepository.countByCategoryId(id));
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (courseRepository.countByCategoryId(id) > 0) {
            throw new BadRequestException("Cannot delete a category that is currently used by courses.");
        }
        categoryRepository.deleteById(id);
    }

    public List<EnrollmentDto> listEnrollments() {
        return listEnrollments(null, null);
    }

    public List<EnrollmentDto> listEnrollments(Long courseId, EnrollmentStatus status) {
        return enrollmentRepository.findAll().stream()
            .filter(e -> courseId == null || e.getCourse().getId().equals(courseId))
            .filter(e -> status == null || e.getEnrollmentStatus() == status)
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
            }).toList();
    }

    public Map<String, Object> getReports() {
        List<EnrollmentDto> enrollments = listEnrollments();
        double avgCompletion = enrollments.isEmpty() ? 0.0 :
            enrollments.stream().mapToInt(EnrollmentDto::progressPercentage).average().orElse(0.0);
        List<QuizAttempt> attempts = quizAttemptRepository.findAll();
        double avgQuiz = attempts.isEmpty() ? 0.0 :
            attempts.stream().filter(a -> a.getTotalMarks() > 0)
                .mapToDouble(a -> (a.getScore() * 100.0) / a.getTotalMarks()).average().orElse(0.0);

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("summary", getDashboard());
        report.put("averageCompletionRate", Math.round(avgCompletion * 10.0) / 10.0);
        report.put("totalQuizAttempts", attempts.size());
        report.put("averageQuizScore", Math.round(avgQuiz * 10.0) / 10.0);
        report.put("categories", listCategories());
        report.put("courses", listCourses(null, null));
        return report;
    }

    @Transactional
    public List<NotificationDto> sendNotification(NotificationBroadcastRequest req) {
        List<User> recipients;
        if ("ALL_STUDENTS".equalsIgnoreCase(req.targetRole())) {
            recipients = userRepository.findByRole(Role.STUDENT);
        } else if ("ALL_INSTRUCTORS".equalsIgnoreCase(req.targetRole())) {
            recipients = userRepository.findByRole(Role.INSTRUCTOR);
        } else if (req.userId() != null) {
            recipients = List.of(findUser(req.userId()));
        } else {
            throw new BadRequestException("Specify targetRole (ALL_STUDENTS / ALL_INSTRUCTORS) or userId.");
        }

        List<NotificationDto> sent = new ArrayList<>();
        for (User user : recipients) {
            Notification n = new Notification();
            n.setUser(user);
            n.setTitle(req.title().trim());
            n.setMessage(req.message().trim());
            n.setNotificationType(req.notificationType() == null ? NotificationType.INFO : req.notificationType());
            Notification saved = notificationRepository.save(n);
            sent.add(new NotificationDto(
                saved.getId(), user.getId(), saved.getTitle(), saved.getMessage(),
                saved.getNotificationType(), saved.isRead(), saved.getCreatedAt()
            ));
        }
        return sent;
    }

    public List<NotificationDto> listAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(n -> new NotificationDto(
                n.getId(), n.getUser().getId(), n.getTitle(), n.getMessage(),
                n.getNotificationType(), n.isRead(), n.getCreatedAt()
            )).toList();
    }

    private User findUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
