package com.skillnova;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillnova.entity.*;
import com.skillnova.repository.CategoryRepository;
import com.skillnova.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SkillNovaIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private Category testCategory;

    @BeforeEach
    void setUp() {
        ensureUser("Kirubhashree S", "admin@skillnova.io", Role.ADMIN);
        ensureUser("Kaviyapriya S", "instructor@skillnova.io", Role.INSTRUCTOR);
        ensureUser("Kumar P", "demo@skillnova.io", Role.STUDENT);

        testCategory = categoryRepository.findAll().stream().findFirst().orElseGet(() -> {
            Category c = new Category();
            c.setName("2D Animation");
            c.setDescription("Classic animation principles");
            c.setAccentColor("#8B5CF6");
            return categoryRepository.save(c);
        });
    }

    @Test
    void protectedRoutesRejectUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false));
        mockMvc.perform(get("/api/instructors/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false));
        mockMvc.perform(get("/api/students/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void roleSeparationAndFullLearningLifecycleWork() throws Exception {
        String studentToken = loginAndGetToken("demo@skillnova.io", "SkillNova123", "STUDENT");
        String instructorToken = loginAndGetToken("instructor@skillnova.io", "SkillNova123", "INSTRUCTOR");
        String adminToken = loginAndGetToken("admin@skillnova.io", "SkillNova123", "ADMIN");

        // Student cannot access admin or instructor endpoints
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + studentToken))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/instructors/dashboard").header("Authorization", "Bearer " + studentToken))
            .andExpect(status().isForbidden());

        // Instructor creates a course
        Map<String, Object> courseReq = Map.of(
            "title", "Bounce & Timing Lab",
            "description", "Hands-on timing and spacing course",
            "shortDescription", "Timing basics",
            "categoryId", testCategory.getId(),
            "level", "BEGINNER",
            "duration", "2h 00m",
            "durationHours", new BigDecimal("2.0"),
            "price", BigDecimal.ZERO
        );
        MvcResult createRes = mockMvc.perform(post("/api/instructors/courses")
                .header("Authorization", "Bearer " + instructorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(courseReq)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.status").value("DRAFT"))
            .andReturn();

        long courseId = readData(createRes).get("id").asLong();

        // Instructor adds one lesson
        MvcResult lessonRes = mockMvc.perform(post("/api/instructors/courses/" + courseId + "/lessons")
                .header("Authorization", "Bearer " + instructorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Lesson 1: Squash and Stretch",
                    "description", "Core deformation principle",
                    "videoUrl", "https://example.com/video.mp4",
                    "lessonOrder", 1,
                    "duration", "10:00"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long lessonId = readData(lessonRes).get("id").asLong();

        // Instructor submits course for approval
        mockMvc.perform(post("/api/instructors/courses/" + courseId + "/submit")
                .header("Authorization", "Bearer " + instructorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("PENDING_APPROVAL"));

        // Admin approves and publishes course
        mockMvc.perform(patch("/api/admin/courses/" + courseId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", "PUBLISHED"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        // Instructor creates a quiz
        mockMvc.perform(post("/api/instructors/quizzes")
                .header("Authorization", "Bearer " + instructorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "courseId", courseId,
                    "title", "Timing Check",
                    "description", "Verify understanding",
                    "questions", List.of(Map.of(
                        "questionText", "Which principle gives weight?",
                        "optionA", "Squash and stretch",
                        "optionB", "Random flicker",
                        "optionC", "Hard cut",
                        "optionD", "Static hold",
                        "correctOption", "A",
                        "marks", 10
                    ))
                ))))
            .andExpect(status().isCreated());

        // Student enrolls in published course
        mockMvc.perform(post("/api/students/enrollments/" + courseId)
                .header("Authorization", "Bearer " + studentToken))
            .andExpect(status().isCreated());

        // Student quiz response MUST NOT expose correctOption
        MvcResult quizzesRes = mockMvc.perform(get("/api/students/quizzes")
                .header("Authorization", "Bearer " + studentToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].questions[0].correctOption").doesNotExist())
            .andReturn();

        JsonNode firstQuiz = readData(quizzesRes).get(0);
        long quizId = firstQuiz.get("id").asLong();
        long questionId = firstQuiz.get("questions").get(0).get("id").asLong();

        // Student submits quiz and gets graded
        mockMvc.perform(post("/api/students/quizzes/" + quizId + "/attempts")
                .header("Authorization", "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("answers", Map.of(String.valueOf(questionId), "A")))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.score").value(10))
            .andExpect(jsonPath("$.data.totalMarks").value(10));

        // Student completes the sole lesson -> auto-issues certificate
        mockMvc.perform(post("/api/students/lessons/" + lessonId + "/complete")
                .header("Authorization", "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("notes", "Great lesson!"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.completed").value(true));

        mockMvc.perform(get("/api/students/certificates")
                .header("Authorization", "Bearer " + studentToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    private String loginAndGetToken(String email, String password, String expectedRole) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", email,
                    "password", password,
                    "expectedRole", expectedRole
                ))))
            .andExpect(status().isOk())
            .andReturn();
        return readData(res).get("accessToken").asText();
    }

    private JsonNode readData(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("data");
    }

    private void ensureUser(String name, String email, Role role) {
        if (userRepository.existsByEmailIgnoreCase(email)) return;
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode("SkillNova123"));
        u.setRole(role);
        u.setAccountStatus(AccountStatus.ACTIVE);
        userRepository.save(u);
    }
}
