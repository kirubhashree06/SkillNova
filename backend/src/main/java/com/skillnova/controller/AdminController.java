package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.AuthDtos.ProfileUpdateRequest;
import com.skillnova.dto.AuthDtos.UserSummary;
import com.skillnova.dto.CourseDtos.CategoryDto;
import com.skillnova.dto.CourseDtos.CategoryRequest;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.dto.LearningDtos.*;
import com.skillnova.entity.*;
import com.skillnova.security.UserPrincipal;
import com.skillnova.service.AdminService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    public record ReviewRequest(@NotNull ApplicationStatus status, String feedback) {}
    public record CourseStatusRequest(@NotNull CourseStatus status, String feedback) {}

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok("Admin dashboard loaded", adminService.getDashboard()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserSummary>>> listUsers(
        @RequestParam(required = false) Role role,
        @RequestParam(required = false) AccountStatus status,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved", adminService.listUsers(role, status, search)));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserSummary>> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("User retrieved", adminService.getUser(id)));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserSummary>> updateUser(
        @PathVariable Long id,
        @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("User updated", adminService.updateUser(id, request)));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserSummary>> updateUserStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @Valid @RequestBody StatusUpdateRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("User status updated", adminService.updateUserStatus(principal.getId(), id, request.status()))
        );
    }

    @GetMapping("/instructors/applications")
    public ResponseEntity<ApiResponse<List<InstructorApplicationDto>>> listApplications() {
        return ResponseEntity.ok(ApiResponse.ok("Instructor applications retrieved", adminService.listInstructorApplications()));
    }

    @PatchMapping("/instructors/applications/{appId}")
    public ResponseEntity<ApiResponse<InstructorApplicationDto>> reviewApplication(
        @PathVariable Long appId,
        @Valid @RequestBody ReviewRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Application reviewed", adminService.reviewApplication(appId, request.status(), request.feedback()))
        );
    }

    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<CourseDto>>> listCourses(
        @RequestParam(required = false) CourseStatus status,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Courses retrieved", adminService.listCourses(status, search)));
    }

    @PatchMapping("/courses/{courseId}/status")
    public ResponseEntity<ApiResponse<CourseDto>> updateCourseStatus(
        @PathVariable Long courseId,
        @Valid @RequestBody CourseStatusRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Course status updated", adminService.updateCourseStatus(courseId, request.status(), request.feedback()))
        );
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok("Categories retrieved", adminService.listCategories()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Category created", adminService.createCategory(request)));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> updateCategory(
        @PathVariable Long id,
        @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated", adminService.updateCategory(id, request)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted", null));
    }

    @GetMapping("/enrollments")
    public ResponseEntity<ApiResponse<List<EnrollmentDto>>> listEnrollments(
        @RequestParam(required = false) Long courseId,
        @RequestParam(required = false) EnrollmentStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Enrollments retrieved", adminService.listEnrollments(courseId, status)));
    }

    @GetMapping("/reports")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReports() {
        return ResponseEntity.ok(ApiResponse.ok("Reports retrieved", adminService.getReports()));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<NotificationDto>>> listNotifications() {
        return ResponseEntity.ok(ApiResponse.ok("Notifications retrieved", adminService.listAllNotifications()));
    }

    @PostMapping("/notifications")
    public ResponseEntity<ApiResponse<List<NotificationDto>>> sendNotification(
        @Valid @RequestBody NotificationBroadcastRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Notification sent", adminService.sendNotification(request)));
    }
}
