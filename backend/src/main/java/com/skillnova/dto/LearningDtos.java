package com.skillnova.dto;

import com.skillnova.entity.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class LearningDtos {
    public record EnrollmentDto(
        Long id,
        Long studentId,
        String studentName,
        String studentEmail,
        Long courseId,
        String courseTitle,
        String courseThumbnail,
        String categoryName,
        String instructorName,
        EnrollmentStatus status,
        int completedLessons,
        int totalLessons,
        int progressPercentage,
        LocalDateTime enrolledAt
    ) {}

    public record LessonCompleteRequest(String notes) {}

    public record ProgressDto(
        Long lessonId,
        Long courseId,
        boolean completed,
        String notes,
        LocalDateTime completedAt,
        LocalDateTime lastAccessedAt
    ) {}

    public record AssignmentDto(
        Long id,
        Long courseId,
        String courseTitle,
        Long instructorId,
        String instructorName,
        String title,
        String description,
        LocalDateTime dueDate,
        Integer totalMarks,
        LocalDateTime createdAt
    ) {}

    public record AssignmentRequest(
        @NotNull Long courseId,
        @NotBlank String title,
        String description,
        LocalDateTime dueDate,
        Integer totalMarks
    ) {}

    public record SubmissionRequest(
        String submissionText,
        String attachmentUrl
    ) {}

    public record SubmissionDto(
        Long id,
        Long assignmentId,
        String assignmentTitle,
        Long studentId,
        String studentName,
        String submissionText,
        String attachmentUrl,
        Integer marks,
        String feedback,
        SubmissionStatus status,
        LocalDateTime submittedAt,
        LocalDateTime gradedAt
    ) {}

    public record GradeRequest(
        @NotNull Integer marks,
        String feedback
    ) {}

    public record QuizQuestionStudentDto(
        Long id,
        String questionText,
        String optionA,
        String optionB,
        String optionC,
        String optionD,
        Integer marks
    ) {}

    public record QuizQuestionRequest(
        @NotBlank String questionText,
        @NotBlank String optionA,
        @NotBlank String optionB,
        @NotBlank String optionC,
        @NotBlank String optionD,
        @NotBlank String correctOption,
        Integer marks
    ) {}

    public record QuizStudentDto(
        Long id,
        Long courseId,
        String courseTitle,
        String title,
        String description,
        List<QuizQuestionStudentDto> questions,
        LocalDateTime createdAt
    ) {}

    public record QuizInstructorDto(
        Long id,
        Long courseId,
        String courseTitle,
        String title,
        String description,
        List<QuizQuestionRequest> questions,
        LocalDateTime createdAt
    ) {}

    public record QuizCreateRequest(
        @NotNull Long courseId,
        @NotBlank String title,
        String description,
        @NotNull List<QuizQuestionRequest> questions
    ) {}

    public record QuizAttemptRequest(
        @NotNull Map<Long, String> answers
    ) {}

    public record QuizAttemptDto(
        Long id,
        Long quizId,
        String quizTitle,
        Long studentId,
        String studentName,
        Integer score,
        Integer totalMarks,
        LocalDateTime attemptedAt,
        LocalDateTime completedAt
    ) {}

    public record CertificateDto(
        Long id,
        Long studentId,
        String studentName,
        Long courseId,
        String courseTitle,
        String categoryName,
        String instructorName,
        String certificateNumber,
        String certificateUrl,
        LocalDateTime issuedAt
    ) {}

    public record MessageDto(
        Long id,
        Long senderId,
        String senderName,
        Long receiverId,
        String receiverName,
        String messageText,
        boolean read,
        LocalDateTime createdAt
    ) {}

    public record MessageRequest(
        @NotNull Long receiverId,
        @NotBlank String messageText
    ) {}

    public record NotificationDto(
        Long id,
        Long userId,
        String title,
        String message,
        NotificationType notificationType,
        boolean read,
        LocalDateTime createdAt
    ) {}

    public record NotificationBroadcastRequest(
        String targetRole, // ALL_STUDENTS, ALL_INSTRUCTORS, or null with userId
        Long userId,
        @NotBlank String title,
        @NotBlank String message,
        NotificationType notificationType
    ) {}

    public record InstructorApplicationRequest(
        @NotBlank(message = "Qualification is required") String qualification,
        @NotBlank(message = "Experience is required") String experience,
        @NotBlank(message = "Specialization is required") String specialization
    ) {}

    public record InstructorApplicationDto(
        Long id,
        Long userId,
        String applicantName,
        String applicantEmail,
        String qualification,
        String experience,
        String specialization,
        ApplicationStatus status,
        String adminFeedback,
        LocalDateTime appliedAt,
        LocalDateTime reviewedAt
    ) {}

    public record StatusUpdateRequest(@NotNull AccountStatus status) {}
}
