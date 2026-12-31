package com.skillnova.service;

import com.skillnova.dto.AuthDtos.*;
import com.skillnova.entity.*;
import com.skillnova.exception.BadRequestException;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.UnauthorizedException;
import com.skillnova.mapper.DtoMapper;
import com.skillnova.repository.RefreshTokenRepository;
import com.skillnova.repository.UserRepository;
import com.skillnova.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
        UserRepository userRepository,
        RefreshTokenRepository refreshTokenRepository,
        PasswordEncoder passwordEncoder,
        JwtTokenProvider jwtTokenProvider
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public record AuthTokensResult(AuthResponse response, String rawRefreshToken) {}

    @Transactional
    public AuthTokensResult register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email().trim())) {
            throw new BadRequestException("An account with this email already exists.");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.STUDENT);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setSpecialization("Animation Explorer");
        user.setBio("Learning animation craft on SkillNova.");
        User saved = userRepository.save(user);
        return issueTokens(saved);
    }

    @Transactional
    public AuthTokensResult login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ForbiddenException("Your account is currently " + user.getAccountStatus() + ". Please contact Admin.");
        }

        if (req.expectedRole() != null && user.getRole() != req.expectedRole()) {
            throw new ForbiddenException(
                "This account is registered as " + user.getRole() + ", not " + req.expectedRole()
                    + ". Please use the " + user.getRole() + " Login page."
            );
        }

        return issueTokens(user);
    }

    @Transactional
    public AuthTokensResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Refresh token missing.");
        }
        String hash = sha256(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHashAndRevokedFalse(hash)
            .orElseThrow(() -> new UnauthorizedException("Invalid or revoked refresh token."));

        if (existing.getExpiresAt().isBefore(LocalDateTime.now())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired.");
        }

        User user = existing.getUser();
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ForbiddenException("Account is no longer active.");
        }

        existing.setRevoked(true);
        refreshTokenRepository.save(existing);
        return issueTokens(user);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) return;
        String hash = sha256(rawRefreshToken);
        refreshTokenRepository.findByTokenHashAndRevokedFalse(hash).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    @Transactional
    public int cleanupExpiredOrRevokedTokens() {
        return refreshTokenRepository.deleteExpiredOrRevoked(LocalDateTime.now());
    }

    public UserSummary getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new UnauthorizedException("User not found."));
        return DtoMapper.toUserSummary(user);
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new UnauthorizedException("User not found."));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (passwordEncoder.matches(req.newPassword(), user.getPassword())) {
            throw new BadRequestException("New password must be different from your current password.");
        }
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    private AuthTokensResult issueTokens(User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        byte[] randomBytes = new byte[48];
        secureRandom.nextBytes(randomBytes);
        String rawRefresh = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setTokenHash(sha256(rawRefresh));
        rt.setExpiresAt(LocalDateTime.now().plusNanos(jwtTokenProvider.getRefreshExpirationMs() * 1_000_000L));
        refreshTokenRepository.save(rt);

        AuthResponse response = new AuthResponse(
            accessToken,
            jwtTokenProvider.getAccessExpirationMs(),
            DtoMapper.toUserSummary(user)
        );
        return new AuthTokensResult(response, rawRefresh);
    }

    private String sha256(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(value.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("SHA-256 not available", ex);
        }
    }
}
