package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.dto.CourseDtos.CategoryDto;
import com.skillnova.dto.CourseDtos.CourseDetailDto;
import com.skillnova.dto.CourseDtos.CourseDto;
import com.skillnova.entity.CourseLevel;
import com.skillnova.service.PublicCourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PublicCourseController {
    private final PublicCourseService publicCourseService;

    public PublicCourseController(PublicCourseService publicCourseService) {
        this.publicCourseService = publicCourseService;
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok("Categories retrieved", publicCourseService.listCategories()));
    }

    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<CourseDto>>> listCourses(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) CourseLevel level,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(
            ApiResponse.ok("Published courses retrieved", publicCourseService.listPublishedCourses(categoryId, level, search))
        );
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<ApiResponse<CourseDetailDto>> getCourseDetail(@PathVariable Long id) {
        return ResponseEntity.ok(
            ApiResponse.ok("Course details retrieved", publicCourseService.getPublishedCourseDetail(id))
        );
    }
}
