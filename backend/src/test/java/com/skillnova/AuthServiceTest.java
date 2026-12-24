package com.skillnova;

import com.skillnova.dto.AuthDtos.LoginRequest;
import com.skillnova.dto.AuthDtos.PasswordChangeRequest;
import com.skillnova.dto.AuthDtos.RegisterRequest;
import com.skillnova.entity.AccountStatus;
import com.skillnova.entity.RefreshToken;
import com.skillnova.entity.Role;
import com.skillnova.entity.User;
import com.skillnova.exception.BadRequestException;
import com.skillnova.exception.ForbiddenException;
import com.skillnova.exception.UnauthorizedException;
import com.skillnova.repository.RefreshTokenRepository;
import com.skillnova.repository.UserRepository;
import com.skillnova.security.JwtTokenProvider;
import com.skillnova.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private PasswordEncoder passwordEncoder;
    private JwtTokenProvider jwtTokenProvider;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtTokenProvider = new JwtTokenProvider(
            "SkillNovaUnitTestJwtSecretKeyThatIsLongEnoughForHmacSha256Signing999",
            900000L,
            604800000L
        );
        authService = new AuthService(userRepository, refreshTokenRepository, passwordEncoder, jwtTokenProvider);
    }

    @Test
    void registerCreatesStudentWithHashedPassword() {
        when(userRepository.existsByEmailIgnoreCase("new@skillnova.io")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(42L);
            return u;
        });
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthService.AuthTokensResult result = authService.register(
            new RegisterRequest("New Student", "new@skillnova.io", "Secret123")
        );

        assertNotNull(result.response().accessToken());
        assertNotNull(result.rawRefreshToken());
        assertEquals(Role.STUDENT, result.response().user().role());
        assertEquals("new@skillnova.io", result.response().user().email());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("dup@skillnova.io")).thenReturn(true);
        assertThrows(BadRequestException.class, () ->
            authService.register(new RegisterRequest("Dup User", "dup@skillnova.io", "Secret123"))
        );
    }

    @Test
    void loginRejectsWrongPassword() {
        User user = buildUser(1L, "demo@skillnova.io", Role.STUDENT, AccountStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase("demo@skillnova.io")).thenReturn(Optional.of(user));

        assertThrows(UnauthorizedException.class, () ->
            authService.login(new LoginRequest("demo@skillnova.io", "WrongPass", Role.STUDENT))
        );
    }

    @Test
    void loginRejectsWrongExpectedRole() {
        User user = buildUser(2L, "demo@skillnova.io", Role.STUDENT, AccountStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase("demo@skillnova.io")).thenReturn(Optional.of(user));

        assertThrows(ForbiddenException.class, () ->
            authService.login(new LoginRequest("demo@skillnova.io", "SkillNova123", Role.ADMIN))
        );
    }

    @Test
    void loginRejectsSuspendedAccount() {
        User user = buildUser(3L, "demo@skillnova.io", Role.STUDENT, AccountStatus.SUSPENDED);
        when(userRepository.findByEmailIgnoreCase("demo@skillnova.io")).thenReturn(Optional.of(user));

        assertThrows(ForbiddenException.class, () ->
            authService.login(new LoginRequest("demo@skillnova.io", "SkillNova123", Role.STUDENT))
        );
    }

    @Test
    void loginSucceedsForValidRoleAndCredentials() {
        User user = buildUser(4L, "instructor@skillnova.io", Role.INSTRUCTOR, AccountStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase("instructor@skillnova.io")).thenReturn(Optional.of(user));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthService.AuthTokensResult result = authService.login(
            new LoginRequest("instructor@skillnova.io", "SkillNova123", Role.INSTRUCTOR)
        );

        assertEquals(Role.INSTRUCTOR, result.response().user().role());
        assertTrue(jwtTokenProvider.validateToken(result.response().accessToken()));
    }

    @Test
    void changePasswordUpdatesHashWhenCurrentMatches() {
        User user = buildUser(10L, "demo@skillnova.io", Role.STUDENT, AccountStatus.ACTIVE);
        when(userRepository.findById(10L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        authService.changePassword(10L, new PasswordChangeRequest("SkillNova123", "NewPass456"));

        assertTrue(passwordEncoder.matches("NewPass456", user.getPassword()));
        verify(userRepository).save(user);
    }

    @Test
    void changePasswordRejectsWrongCurrentPassword() {
        User user = buildUser(11L, "demo@skillnova.io", Role.STUDENT, AccountStatus.ACTIVE);
        when(userRepository.findById(11L)).thenReturn(Optional.of(user));

        assertThrows(BadRequestException.class, () ->
            authService.changePassword(11L, new PasswordChangeRequest("WrongOldPass", "NewPass456"))
        );
    }

    @Test
    void changePasswordRejectsSameAsCurrent() {
        User user = buildUser(12L, "demo@skillnova.io", Role.STUDENT, AccountStatus.ACTIVE);
        when(userRepository.findById(12L)).thenReturn(Optional.of(user));

        assertThrows(BadRequestException.class, () ->
            authService.changePassword(12L, new PasswordChangeRequest("SkillNova123", "SkillNova123"))
        );
    }

    private User buildUser(Long id, String email, Role role, AccountStatus status) {
        User u = new User();
        u.setId(id);
        u.setFullName("Test User");
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode("SkillNova123"));
        u.setRole(role);
        u.setAccountStatus(status);
        return u;
    }
}
