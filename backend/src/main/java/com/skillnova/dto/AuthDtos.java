package com.skillnova.dto;

import com.skillnova.entity.AccountStatus;
import com.skillnova.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class AuthDtos {
    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        String fullName,
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,
        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        String password
    ) {}

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,
        @NotBlank(message = "Password is required")
        String password,
        Role expectedRole
    ) {}

    public record UserSummary(
        Long id,
        String fullName,
        String email,
        String phone,
        String profileImage,
        String bio,
        String specialization,
        Role role,
        AccountStatus accountStatus,
        Integer streakDays,
        LocalDateTime createdAt
    ) {}

    public record AuthResponse(
        String accessToken,
        long expiresInMs,
        UserSummary user
    ) {}

    public record ProfileUpdateRequest(
        @Size(min = 2, max = 120) String fullName,
        @Size(max = 30) String phone,
        @Size(max = 600) String bio,
        @Size(max = 160) String specialization,
        @Size(max = 500) String profileImage
    ) {}

    public record PasswordChangeRequest(
        @NotBlank String currentPassword,
        @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}
}
