package com.skillnova.controller;

import com.skillnova.dto.ApiResponse;
import com.skillnova.service.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {
    private final FileStorageService fileStorageService;

    public FileUploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, String>>> upload(
        @RequestParam("file") MultipartFile file,
        @RequestParam(defaultValue = "general") String folder
    ) {
        String url = fileStorageService.store(file, folder);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("File uploaded successfully", Map.of("url", url)));
    }
}
