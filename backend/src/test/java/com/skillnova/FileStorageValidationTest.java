package com.skillnova;

import com.skillnova.exception.BadRequestException;
import com.skillnova.service.FileStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageValidationTest {
    @TempDir Path tempDir;

    @Test
    void storeAcceptsValidPngFile() {
        FileStorageService svc = new FileStorageService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "avatar.png", "image/png", new byte[]{1, 2, 3, 4});
        String url = svc.store(file, "avatars");
        assertTrue(url.startsWith("/uploads/avatars/"));
        assertTrue(url.endsWith(".png"));
    }

    @Test
    void storeRejectsMimeTypeMismatch() {
        FileStorageService svc = new FileStorageService(tempDir.toString());
        MockMultipartFile spoofed = new MockMultipartFile("file", "evil.png", "text/html", "<script>".getBytes());
        assertThrows(BadRequestException.class, () -> svc.store(spoofed, "avatars"));
    }

    @Test
    void storeRejectsUnsupportedExtension() {
        FileStorageService svc = new FileStorageService(tempDir.toString());
        MockMultipartFile exe = new MockMultipartFile("file", "run.exe", "application/octet-stream", new byte[]{1, 2});
        assertThrows(BadRequestException.class, () -> svc.store(exe, "misc"));
    }

    @Test
    void storeRejectsEmptyFile() {
        FileStorageService svc = new FileStorageService(tempDir.toString());
        MockMultipartFile empty = new MockMultipartFile("file", "empty.pdf", "application/pdf", new byte[0]);
        assertThrows(BadRequestException.class, () -> svc.store(empty, "assignments"));
    }
}
