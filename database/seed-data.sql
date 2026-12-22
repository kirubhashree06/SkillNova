-- ============================================================================
-- SkillNova LMS - Development Seed Data (MySQL 8)
-- Note: The Spring Boot backend's DevDataSeeder (@Profile("dev")) also seeds
-- these records idempotently with live BCrypt password hashes for:
--   Admin      : admin@skillnova.io      / SkillNova123  (Kirubhashree S)
--   Instructor : instructor@skillnova.io / SkillNova123  (Kaviyapriya S)
--   Student    : demo@skillnova.io       / SkillNova123  (Kumar P)
-- This SQL script seeds categories cleanly for manual Workbench inspection.
-- ============================================================================

USE skillnova_db;

INSERT IGNORE INTO categories (name, description, image, accent_color) VALUES
  ('2D Animation', 'Master hand-drawn timing, spacing, arcs, and fluid cel motion.', '/assets/course-2d.jpg', '#8B5CF6'),
  ('3D Animation', 'Sculpt, light, and choreograph stylized cinematic 3D scenes.', '/assets/course-3d.jpg', '#06B6D4'),
  ('Motion Graphics', 'Design kinetic typography, broadcast packages, and brand films.', '/assets/course-motion.jpg', '#A3E635'),
  ('Character Animation', 'Bring expressive heroes to life with rigging and acting.', '/assets/course-character.jpg', '#F472B6'),
  ('UI Animation', 'Craft silky micro-interactions, transitions, and Bezier easing.', '/assets/course-ui.jpg', '#38BDF8'),
  ('Visual Effects (VFX)', 'Composite plasma simulations, portals, and photoreal particles.', '/assets/course-vfx.jpg', '#FB7185'),
  ('Blender Basics', 'Go from blank viewport to rendered sci-fi worlds in Blender.', '/assets/course-blender.jpg', '#F59E0B'),
  ('Adobe After Effects', 'Unlock keyframe mastery, expressions, and studio compositing.', '/assets/course-ae.jpg', '#A78BFA');
