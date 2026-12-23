package com.skillnova.config;

import com.skillnova.entity.*;
import com.skillnova.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Safe, idempotent development data seeder (@Profile("dev") ONLY).
 * Never runs in production.
 */
@Component
@Profile("dev")
public class DevDataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AssignmentRepository assignmentRepository;
    private final QuizRepository quizRepository;
    private final NotificationRepository notificationRepository;
    private final InstructorApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(
        UserRepository userRepository,
        CategoryRepository categoryRepository,
        CourseRepository courseRepository,
        LessonRepository lessonRepository,
        EnrollmentRepository enrollmentRepository,
        AssignmentRepository assignmentRepository,
        QuizRepository quizRepository,
        NotificationRepository notificationRepository,
        InstructorApplicationRepository applicationRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.quizRepository = quizRepository;
        this.notificationRepository = notificationRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        User admin = ensureUser("Kirubhashree S", "admin@skillnova.io", "SkillNova123", Role.ADMIN, "Platform Operations Lead");
        User instructor = ensureUser("Kaviyapriya S", "instructor@skillnova.io", "SkillNova123", Role.INSTRUCTOR, "Lead 2D & Motion Director");
        User student = ensureUser("Kumar P", "demo@skillnova.io", "SkillNova123", Role.STUDENT, "3D & Motion Graphics Artist");

        Category cat2d = ensureCategory("2D Animation", "Master hand-drawn timing, spacing, arcs, and fluid cel motion.", "/assets/course-2d.jpg", "#8B5CF6");
        Category cat3d = ensureCategory("3D Animation", "Sculpt, light, and choreograph stylized cinematic 3D scenes.", "/assets/course-3d.jpg", "#06B6D4");
        Category catMotion = ensureCategory("Motion Graphics", "Design kinetic typography, broadcast packages, and brand films.", "/assets/course-motion.jpg", "#A3E635");
        ensureCategory("Character Animation", "Bring expressive heroes to life with rigging and acting.", "/assets/course-character.jpg", "#F472B6");
        ensureCategory("UI Animation", "Craft silky micro-interactions, transitions, and Bezier easing.", "/assets/course-ui.jpg", "#38BDF8");
        ensureCategory("Visual Effects (VFX)", "Composite plasma simulations, portals, and photoreal particles.", "/assets/course-vfx.jpg", "#FB7185");
        ensureCategory("Blender Basics", "Go from blank viewport to rendered sci-fi worlds in Blender.", "/assets/course-blender.jpg", "#F59E0B");
        ensureCategory("Adobe After Effects", "Unlock keyframe mastery, expressions, and studio compositing.", "/assets/course-ae.jpg", "#A78BFA");

        if (courseRepository.count() == 0) {
            Course c1 = createCourse("Mastering 2D Frame-by-Frame Animation", "Build rock-solid traditional and digital 2D animation intuition from the ground up.", "Learn the 12 principles of animation with expressive timing charts.", cat2d, instructor, "/assets/course-2d.jpg", CourseLevel.BEGINNER, "8h 40m", new BigDecimal("8.70"), CourseStatus.PUBLISHED);
            Course c2 = createCourse("3D Animation & Stylized Motion Lab", "Refine topology, author iridescent PBR shaders, and polish F-curves.", "Shape, shade, and animate futuristic 3D scenes.", cat3d, instructor, "/assets/course-3d.jpg", CourseLevel.INTERMEDIATE, "11h 15m", new BigDecimal("11.25"), CourseStatus.PUBLISHED);
            Course c3 = createCourse("Kinetic Motion Graphics & Brand Films", "Fuse rhythmic editing, bold typography, and glowing 3D shape layers.", "Turn typography and audio beats into high-impact launches.", catMotion, instructor, "/assets/course-motion.jpg", CourseLevel.INTERMEDIATE, "9h 25m", new BigDecimal("9.40"), CourseStatus.PENDING_APPROVAL);

            addLesson(c1, "Foundations: Timing, Spacing & Bouncing Ball Lab", "Explore frame rate decisions and spacing arcs.", 1, "12:40");
            addLesson(c1, "Squash, Stretch & Anticipation Mechanics", "Exaggerate compression and wind-up frames.", 2, "15:20");
            addLesson(c1, "Smear Frames & Stylized Action Trails", "Master speed lines and kinetic smear arcs.", 3, "18:10");

            addLesson(c2, "Viewport Workflow & Silhouette Design", "Block bold primary forms before detailing.", 1, "14:30");
            addLesson(c2, "Iridescent PBR Materials & Rim Lighting", "Combine thin-film sheen and rim lighting.", 2, "22:10");

            addLesson(c3, "Storyboarding & Beat-Synced Animatics", "Map visual moments to soundtrack risers.", 1, "13:15");

            Enrollment e1 = new Enrollment();
            e1.setStudent(student);
            e1.setCourse(c1);
            enrollmentRepository.save(e1);

            Assignment a1 = new Assignment();
            a1.setCourse(c1);
            a1.setInstructor(instructor);
            a1.setTitle("Bouncing Ball Timing Chart & Arc Lab");
            a1.setDescription("Submit your timing chart notes and breakdown of spacing arcs.");
            a1.setDueDate(LocalDateTime.now().plusDays(10));
            a1.setTotalMarks(100);
            assignmentRepository.save(a1);

            Quiz q1 = new Quiz();
            q1.setCourse(c1);
            q1.setInstructor(instructor);
            q1.setTitle("12 Principles of Animation Check");
            q1.setDescription("Quick mastery check on core animation principles.");
            QuizQuestion qq = new QuizQuestion();
            qq.setQuiz(q1);
            qq.setQuestionText("Which principle gives a character weight and volume during a jump landing?");
            qq.setOptionA("Squash and Stretch");
            qq.setOptionB("Staging");
            qq.setOptionC("Straight Ahead Action");
            qq.setOptionD("Line Boil");
            qq.setCorrectOption("A");
            qq.setMarks(10);
            q1.setQuestions(List.of(qq));
            quizRepository.save(q1);

            Notification n1 = new Notification();
            n1.setUser(admin);
            n1.setTitle("Pending Course Approval");
            n1.setMessage("\"Kinetic Motion Graphics & Brand Films\" is waiting for review.");
            n1.setNotificationType(NotificationType.WARNING);
            notificationRepository.save(n1);

            InstructorApplication app = new InstructorApplication();
            app.setUser(student);
            app.setQualification("B.Des in Animation & Multimedia");
            app.setExperience("3 years stylized motion graphics");
            app.setSpecialization("2D & UI Animation");
            app.setApplicationStatus(ApplicationStatus.PENDING);
            applicationRepository.save(app);
        }
    }

    private User ensureUser(String name, String email, String rawPass, Role role, String spec) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User u = new User();
            u.setFullName(name);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(rawPass));
            u.setRole(role);
            u.setAccountStatus(AccountStatus.ACTIVE);
            u.setSpecialization(spec);
            u.setStreakDays(role == Role.STUDENT ? 9 : 1);
            return userRepository.save(u);
        });
    }

    private Category ensureCategory(String name, String desc, String image, String accent) {
        return categoryRepository.findByNameIgnoreCase(name).orElseGet(() -> {
            Category c = new Category();
            c.setName(name);
            c.setDescription(desc);
            c.setImage(image);
            c.setAccentColor(accent);
            return categoryRepository.save(c);
        });
    }

    private Course createCourse(String title, String desc, String shortDesc, Category cat, User inst, String thumb, CourseLevel lvl, String dur, BigDecimal hours, CourseStatus status) {
        Course c = new Course();
        c.setTitle(title);
        c.setDescription(desc);
        c.setShortDescription(shortDesc);
        c.setCategory(cat);
        c.setInstructor(inst);
        c.setThumbnail(thumb);
        c.setLevel(lvl);
        c.setDuration(dur);
        c.setDurationHours(hours);
        c.setPrice(BigDecimal.ZERO);
        c.setStatus(status);
        return courseRepository.save(c);
    }

    private void addLesson(Course c, String title, String desc, int order, String duration) {
        Lesson l = new Lesson();
        l.setCourse(c);
        l.setTitle(title);
        l.setDescription(desc);
        l.setVideoUrl("https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4");
        l.setLessonOrder(order);
        l.setDuration(duration);
        lessonRepository.save(l);
    }
}
