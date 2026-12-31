package com.skillnova;

import com.skillnova.dto.ApiResponse;
import com.skillnova.exception.GlobalExceptionHandler;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void dataIntegrityReturnsConflictWithoutLeakingDetails() {
        ResponseEntity<ApiResponse<Void>> res = handler.handleDataIntegrity(
            new DataIntegrityViolationException("SQL [insert into users] constraint secret_idx")
        );
        assertEquals(HttpStatus.CONFLICT, res.getStatusCode());
        assertNotNull(res.getBody());
        assertFalse(res.getBody().success());
        assertFalse(res.getBody().message().contains("secret_idx"));
    }

    @Test
    void constraintViolationReturnsBadRequest() {
        ResponseEntity<ApiResponse<Void>> res = handler.handleConstraintViolation(
            new ConstraintViolationException("must be positive", Set.of())
        );
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertFalse(res.getBody().success());
    }

    @Test
    void unreadableJsonReturnsBadRequest() {
        ResponseEntity<ApiResponse<Void>> res = handler.handleUnreadableBody(
            new HttpMessageNotReadableException("bad json", null, null)
        );
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertEquals("Malformed or unreadable JSON request body.", res.getBody().message());
    }
}
