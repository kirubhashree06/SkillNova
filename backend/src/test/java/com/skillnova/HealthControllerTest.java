package com.skillnova;

import com.skillnova.controller.HealthController;
import com.skillnova.dto.ApiResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class HealthControllerTest {
    @Test
    void healthEndpointReturnsUpStatus() {
        HealthController controller = new HealthController();
        ResponseEntity<ApiResponse<Map<String, Object>>> res = controller.health();
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertTrue(res.getBody().success());
        assertEquals("UP", res.getBody().data().get("status"));
        assertEquals("skillnova-backend", res.getBody().data().get("service"));
        assertNotNull(res.getBody().data().get("timestamp"));
    }
}
