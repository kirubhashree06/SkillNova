package com.skillnova.service;

import com.skillnova.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("png", "jpg", "jpeg", "webp", "pdf", "zip");
    private static final Map<String, Set<String>> ALLOWED_MIME_TYPES = Map.of(
        "png", Set.of("image/png"),
        "jpg", Set.of("image/jpeg", "image/jpg"),
        "jpeg", Set.of("image/jpeg", "image/jpg"),
        "webp", Set.of("image/webp"),
        "pdf", Set.of("application/pdf"),
        "zip", Set.of("application/zip", "application/x-zip-compressed", "application/octet-stream")
    );
    private static final long MAX_BYTES = 10L * 1024L * 1024L;
    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory", ex);
        }
    }

    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File must not be empty.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("File size exceeds 10MB limit.");
        }
        String original = file.getOriginalFilename() == null ? "file" : Paths.get(file.getOriginalFilename()).getFileName().toString();
        int dot = original.lastIndexOf('.');
        String ext = dot >= 0 ? original.substring(dot + 1).toLowerCase() : "";
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("Unsupported file type. Allowed: " + ALLOWED_EXTENSIONS);
        }
        String contentType = file.getContentType();
        if (contentType != null && !contentType.isBlank()) {
            String normalizedMime = contentType.split(";")[0].trim().toLowerCase();
            Set<String> validMimes = ALLOWED_MIME_TYPES.getOrDefault(ext, Set.of());
            if (!validMimes.contains(normalizedMime)) {
                throw new BadRequestException("File MIME type '" + normalizedMime + "' does not match extension '." + ext + "'.");
            }
        }

        String safeFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
        if (safeFolder.isBlank()) safeFolder = "misc";

        String filename = UUID.randomUUID() + "." + ext;
        Path targetDir = uploadRoot.resolve(safeFolder).normalize();
        if (!targetDir.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid upload path.");
        }
        try {
            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(filename).normalize();
            if (!targetFile.startsWith(targetDir)) {
                throw new BadRequestException("Invalid file name.");
            }
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + safeFolder + "/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file.", ex);
        }
    }
}
