package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.AuthDtos.ProfileUpdateRequest;
import com.skillnova.dto.AuthDtos.UserSummary;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.entity.CourseLevel;
import com.skillnova.security.UserPrincipal;
import com.skillnova.service.PublicCourseService;
import com.skillnova.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService studentService;
    private final PublicCourseService publicCourseService;

    public StudentController(StudentService studentService, PublicCourseService publicCourseService) {
        this.studentService = studentService;
        this.publicCourseService = publicCourseService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Student dashboard loaded", studentService.getDashboard(principal.getId())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserSummary>> updateProfile(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", studentService.updateProfile(principal.getId(), request)));
    }

    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<CourseDto>>> browseCourses(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) CourseLevel level,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Courses retrieved", publicCourseService.listPublishedCourses(categoryId, level, search)));
    }

    @GetMapping("/enrollments")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getEnrollments(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Enrollments retrieved", studentService.getEnrollments(principal.getId())));
    }

    @PostMapping("/enrollments/{courseId}")
    public ResponseEntity<ApiResponse<EnrollmentDto>> enroll(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long courseId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Enrolled successfully", studentService.enroll(principal.getId(), courseId)));
    }

    @GetMapping("/progress")
    public ResponseEntity<ApiResponse<List<ProgressDto>>> getProgress(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Progress retrieved", studentService.getProgress(principal.getId())));
    }

    @PostMapping("/lessons/{lessonId}/complete")
    public ResponseEntity<ApiResponse<ProgressDto>> completeLesson(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long lessonId,
        @RequestBody(required = false) LessonCompleteRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Lesson marked complete", studentService.completeLesson(principal.getId(), lessonId, request)));
    }

    @GetMapping("/assignments")
    public ResponseEntity<ApiResponse<List<AssignmentDto>>> getAssignments(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Assignments retrieved", studentService.getAssignments(principal.getId())));
    }

    @PostMapping("/assignments/{assignmentId}/submit")
    public ResponseEntity<ApiResponse<SubmissionDto>> submitAssignment(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long assignmentId,
        @Valid @RequestBody SubmissionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Assignment submitted", studentService.submitAssignment(principal.getId(), assignmentId, request)));
    }

    @GetMapping("/submissions")
    public ResponseEntity<ApiResponse<List<SubmissionDto>>> getMySubmissions(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Submissions retrieved", studentService.getMySubmissions(principal.getId())));
    }

    @GetMapping("/quizzes")
    public ResponseEntity<ApiResponse<List<QuizStudentDto>>> getQuizzes(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Quizzes retrieved", studentService.getQuizzes(principal.getId())));
    }

    @PostMapping("/quizzes/{quizId}/attempts")
    public ResponseEntity<ApiResponse<QuizAttemptDto>> submitQuizAttempt(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long quizId,
        @Valid @RequestBody QuizAttemptRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Quiz submitted", studentService.submitQuizAttempt(principal.getId(), quizId, request)));
    }

    @GetMapping("/quizzes/attempts")
    public ResponseEntity<ApiResponse<List<QuizAttemptDto>>> getQuizAttempts(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Quiz attempt history retrieved", studentService.getQuizAttempts(principal.getId())));
    }

    @GetMapping("/certificates")
    public ResponseEntity<ApiResponse<List<CertificateDto>>> getCertificates(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Certificates retrieved", studentService.getCertificates(principal.getId())));
    }

    @GetMapping("/instructor-applications")
    public ResponseEntity<ApiResponse<List<InstructorApplicationDto>>> getMyInstructorApplications(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Applications retrieved", studentService.getMyInstructorApplications(principal.getId())));
    }

    @PostMapping("/instructor-applications")
    public ResponseEntity<ApiResponse<InstructorApplicationDto>> submitInstructorApplication(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody InstructorApplicationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Instructor application submitted", studentService.submitInstructorApplication(principal.getId(), request)));
    }
}
