package com.skillnova;

import com.skillnova.repository.RefreshTokenRepository;
import com.skillnova.repository.UserRepository;
import com.skillnova.security.JwtTokenProvider;
import com.skillnova.service.AuthService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefreshTokenCleanupTest {
    @Mock private UserRepository userRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;

    @Test
    void cleanupDeletesExpiredOrRevokedTokens() {
        JwtTokenProvider jwt = new JwtTokenProvider(
            "SkillNovaUnitTestJwtSecretKeyThatIsLongEnoughForHmacSha256Signing999",
            900000L,
            604800000L
        );
        AuthService authService = new AuthService(userRepository, refreshTokenRepository, new BCryptPasswordEncoder(), jwt);
        when(refreshTokenRepository.deleteExpiredOrRevoked(any(LocalDateTime.class))).thenReturn(7);

        int removed = authService.cleanupExpiredOrRevokedTokens();
        assertEquals(7, removed);
    }
}
