package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> health() {
        return ResponseEntity.ok(
            ApiResponse.ok("SkillNova API is running", Map.of(
                "status", "UP",
                "service", "skillnova-backend",
                "timestamp", Instant.now().toString()
            ))
        );
    }
}
