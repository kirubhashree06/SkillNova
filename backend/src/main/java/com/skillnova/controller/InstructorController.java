package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.CourseDtos.CourseRequest;
import com.skillnova.dto.CourseDtos.LessonDto;
import com.skillnova.dto.CourseDtos.LessonRequest;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.security.UserPrincipal;
import com.skillnova.service.InstructorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/instructors")
public class InstructorController {
    private final InstructorService instructorService;

    public InstructorController(InstructorService instructorService) {
        this.instructorService = instructorService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Instructor dashboard loaded", instructorService.getDashboard(principal.getId())));
    }

    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<CourseDto>>> getMyCourses(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Instructor courses retrieved", instructorService.getMyCourses(principal.getId())));
    }

    @PostMapping("/courses")
    public ResponseEntity<ApiResponse<CourseDto>> createCourse(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody CourseRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Course created", instructorService.createCourse(principal.getId(), request)));
    }

    @PutMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<CourseDto>> updateCourse(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long courseId,
        @Valid @RequestBody CourseRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Course updated", instructorService.updateCourse(principal.getId(), courseId, request)));
    }

    @DeleteMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<Void>> deleteCourse(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long courseId
    ) {
        instructorService.deleteCourse(principal.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.ok("Course deleted", null));
    }

    @PostMapping("/courses/{courseId}/submit")
    public ResponseEntity<ApiResponse<CourseDto>> submitForApproval(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long courseId
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Course submitted for admin approval", instructorService.submitForApproval(principal.getId(), courseId))
        );
    }

    @PostMapping("/courses/{courseId}/lessons")
    public ResponseEntity<ApiResponse<LessonDto>> addLesson(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long courseId,
        @Valid @RequestBody LessonRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Lesson added", instructorService.addLesson(principal.getId(), courseId, request)));
    }

    @PutMapping("/lessons/{lessonId}")
    public ResponseEntity<ApiResponse<LessonDto>> updateLesson(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long lessonId,
        @Valid @RequestBody LessonRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Lesson updated", instructorService.updateLesson(principal.getId(), lessonId, request)));
    }

    @DeleteMapping("/lessons/{lessonId}")
    public ResponseEntity<ApiResponse<Void>> deleteLesson(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long lessonId
    ) {
        instructorService.deleteLesson(principal.getId(), lessonId);
        return ResponseEntity.ok(ApiResponse.ok("Lesson deleted", null));
    }

    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> getStudents(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Enrolled students retrieved", instructorService.getStudents(principal.getId())));
    }

    @GetMapping("/assignments")
    public ResponseEntity<ApiResponse<List<AssignmentDto>>> getAssignments(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Assignments retrieved", instructorService.getAssignments(principal.getId())));
    }

    @PostMapping("/assignments")
    public ResponseEntity<ApiResponse<AssignmentDto>> createAssignment(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody AssignmentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Assignment created", instructorService.createAssignment(principal.getId(), request)));
    }

    @GetMapping("/submissions")
    public ResponseEntity<ApiResponse<List<SubmissionDto>>> getSubmissions(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Submissions retrieved", instructorService.getSubmissions(principal.getId())));
    }

    @PutMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<ApiResponse<SubmissionDto>> gradeSubmission(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long submissionId,
        @Valid @RequestBody GradeRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Submission graded", instructorService.gradeSubmission(principal.getId(), submissionId, request)));
    }

    @GetMapping("/quizzes")
    public ResponseEntity<ApiResponse<List<QuizInstructorDto>>> getQuizzes(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Quizzes retrieved", instructorService.getQuizzes(principal.getId())));
    }

    @PostMapping("/quizzes")
    public ResponseEntity<ApiResponse<QuizInstructorDto>> createQuiz(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody QuizCreateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Quiz created", instructorService.createQuiz(principal.getId(), request)));
    }

    @PutMapping("/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<QuizInstructorDto>> updateQuiz(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long quizId,
        @Valid @RequestBody QuizCreateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Quiz updated", instructorService.updateQuiz(principal.getId(), quizId, request)));
    }

    @DeleteMapping("/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long quizId
    ) {
        instructorService.deleteQuiz(principal.getId(), quizId);
        return ResponseEntity.ok(ApiResponse.ok("Quiz deleted", null));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Analytics retrieved", instructorService.getAnalytics(principal.getId())));
    }
}
