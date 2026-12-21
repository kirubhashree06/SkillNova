import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiArrowRight,
  FiPlay,
  FiStar,
  FiLayers,
  FiBox,
  FiZap,
  FiUsers,
  FiSmartphone,
  FiAperture,
  FiCpu,
  FiSliders,
  FiAward,
  FiTrendingUp,
  FiShield,
  FiVideo,
  FiCompass,
  FiChevronDown,
} from 'react-icons/fi';
import { CATEGORIES, COURSES, TESTIMONIALS } from '../data/courses';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import Button from '../components/Button';

const CATEGORY_ICONS = {
  '2d-animation': FiLayers,
  '3d-animation': FiBox,
  'motion-graphics': FiZap,
  'character-animation': FiUsers,
  'ui-animation': FiSmartphone,
  vfx: FiAperture,
  'blender-basics': FiCpu,
  'after-effects': FiSliders,
};

const WHY_ITEMS = [
  {
    icon: FiVideo,
    title: 'Studio-Grade Curriculum',
    desc: 'Structured directly around real production pipelines — from timing charts to multi-pass renders.',
  },
  {
    icon: FiZap,
    title: 'Learn by Creating',
    desc: 'Every lesson pairs core motion theory with downloadable starter rigs, textures, and project briefs.',
  },
  {
    icon: FiTrendingUp,
    title: 'Dynamic Progress Tracking',
    desc: 'Monitor completed lessons, daily learning streaks, total study hours, and unlocked badges in real time.',
  },
  {
    icon: FiLayers,
    title: 'All Disciplines, One Studio',
    desc: 'Seamlessly cross-train across 2D cel animation, 3D modeling, kinetic typography, UI motion, and VFX.',
  },
  {
    icon: FiAward,
    title: 'Portfolio-Ready Capstones',
    desc: 'Finish each track with a polished showreel asset designed to stand out to creative directors.',
  },
  {
    icon: FiShield,
    title: 'Zero-Distraction Dark UI',
    desc: 'Crafted specifically for animators with balanced dark contrast so colors and lighting pop accurately.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Learn',
    desc: 'Absorb crisp, studio-tested breakdowns covering timing, lighting, rigging, and compositing.',
  },
  {
    step: '02',
    title: 'Practice',
    desc: 'Download starter assets, take timestamped notes, and refine every curve inside your own toolset.',
  },
  {
    step: '03',
    title: 'Create',
    desc: 'Build original loops, character shots, and kinetic brand films guided by clear creative briefs.',
  },
  {
    step: '04',
    title: 'Showcase',
    desc: 'Earn achievement badges, track mastery on your profile, and publish work to inspire the community.',
  },
];

const STUDIO_HIGHLIGHTS = [
  { value: '100%', label: 'Project-First Learning' },
  { value: '8 Tracks', label: '2D, 3D, Motion & VFX' },
  { value: 'Self-Paced', label: 'Studio Dark Workspace' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const featuredCourses = COURSES.filter((c) => c.featured);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (location.hash === '#about') {
      const el = document.getElementById('about');
      if (el) {
        window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.hash]);

  return (
    <div className="page-shell">
      {/* HERO SECTION */}
      <section className="hero" id="top">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />

        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow hero-enter hero-enter-1">
              <span className="dot" /> SkillNova · Learn. Create. Animate.
            </span>
            <h1 className="hero-title hero-enter hero-enter-2">
              Turn Your Imagination <br />
              <span className="text-gradient">Into Animation.</span>
            </h1>
            <p className="hero-subtitle hero-enter hero-enter-3">
              Master 2D frame-by-frame craft, futuristic 3D scenes, kinetic motion
              graphics, character rigging, UI animation, and Hollywood-style VFX
              inside one immersive creative learning platform.
            </p>
            <div className="hero-cta hero-enter hero-enter-4">
              <Button
                variant="primary"
                size="lg"
                className="hero-cta-btn"
                to={isAuthenticated ? '/dashboard' : '/signup'}
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}{' '}
                <FiArrowRight className="btn-hero-arrow" />
              </Button>
              <Button variant="secondary" size="lg" className="hero-cta-btn" to="/courses">
                <FiPlay /> Explore Courses
              </Button>
            </div>

            <div className="hero-stats hero-enter hero-enter-5">
              <div className="hero-stat-item">
                <div className="hero-stat-value">
                  48<span>+</span>
                </div>
                <div className="hero-stat-label">Studio Lessons</div>
              </div>
              <div className="hero-stat-item">
                <div className="hero-stat-value">
                  8<span>×</span>
                </div>
                <div className="hero-stat-label">Creative Tracks</div>
              </div>
              <div className="hero-stat-item">
                <div className="hero-stat-value">
                  4.9<span>★</span>
                </div>
                <div className="hero-stat-label">Student Rating</div>
              </div>
            </div>

            <button
              type="button"
              className="hero-scroll-cue hero-enter hero-enter-5"
              onClick={() => scrollToSection('categories')}
              aria-label="Scroll to popular learning categories"
            >
              <span>Explore disciplines</span>
              <FiChevronDown className="hero-scroll-icon" />
            </button>
          </div>

          <div className="hero-visual hero-enter hero-enter-3">
            <div className="hero-ring hero-ring-1" />
            <div className="hero-ring hero-ring-2" />

            <div className="hero-art-frame">
              <div className="hero-art-inner">
                <img
                  src="/assets/hero-illustration.jpg"
                  alt="Futuristic 3D prism and orbital motion rings representing SkillNova animation studio"
                />
              </div>
            </div>

            <div className="hero-float-card top-left">
              <div className="float-icon purple">
                <FiLayers />
              </div>
              <div>
                <div className="float-title">Bezier Motion Lab</div>
                <div className="float-sub">Interactive curve breakdowns</div>
              </div>
            </div>

            <div className="hero-float-card bottom-right">
              <div className="float-icon cyan">
                <FiCompass />
              </div>
              <div>
                <div className="float-title">Live Progress Sync</div>
                <div className="float-sub">Badges, streaks &amp; notes</div>
              </div>
            </div>

            <div className="hero-float-card bottom-left">
              <div className="float-icon lime">
                <FiZap />
              </div>
              <div>
                <div className="float-title">60 FPS Studio UI</div>
                <div className="float-sub">Designed for creators</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="section anchored-section" id="categories">
        <div className="container">
          <div className="section-header center reveal">
            <span className="eyebrow">Creative Disciplines</span>
            <h2 className="section-title">Popular Learning Categories</h2>
            <p className="section-subtitle">
              Choose your creative lane or blend multiple pipelines to become a
              versatile modern animator.
            </p>
          </div>

          <div className="categories-grid">
            {CATEGORIES.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[cat.id] || FiBox;
              return (
                <Link
                  key={cat.id}
                  to={`/courses?category=${encodeURIComponent(cat.name)}`}
                  className={`glass-card interactive category-card reveal reveal-delay-${
                    (idx % 3) + 1
                  }`}
                  style={{
                    '--cat-color': cat.gradient,
                    '--cat-accent': cat.color,
                  }}
                >
                  <div className="category-icon">
                    <Icon />
                  </div>
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                  <div className="category-meta">
                    <span>{cat.coursesCount} modules</span>
                    <FiArrowRight />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="section anchored-section" id="featured">
        <div className="container">
          <div className="section-header row reveal">
            <div>
              <span className="eyebrow">Curated Tracks</span>
              <h2 className="section-title" style={{ marginTop: 12 }}>
                Featured Animation Courses
              </h2>
              <p className="section-subtitle" style={{ marginTop: 8 }}>
                Hands-on courses crafted with lead artists from 2D, 3D, and VFX studios.
              </p>
            </div>
            <Button variant="outline" to="/courses">
              View All 8 Courses <FiArrowRight />
            </Button>
          </div>

          <div className="courses-grid">
            {featuredCourses.map((course, idx) => (
              <div key={course.id} className={`reveal reveal-delay-${(idx % 3) + 1}`}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE SKILLNOVA */}
      <section className="section anchored-section about-section" id="about">
        <div className="container">
          <div className="section-header center reveal">
            <span className="eyebrow">About SkillNova</span>
            <h2 className="section-title">
              Built Like a Real <span className="text-gradient">Animation Studio</span>
            </h2>
            <p className="section-subtitle">
              We stripped away boring lecture walls and replaced them with an
              inspiring, structured environment engineered for visual thinkers.
            </p>
          </div>

          <div className="about-highlights reveal">
            {STUDIO_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="about-highlight-item">
                <span className="about-highlight-value">{item.value}</span>
                <span className="about-highlight-label">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="features-grid">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`glass-card interactive feature-card reveal reveal-delay-${
                    (idx % 3) + 1
                  }`}
                >
                  <div className="feature-icon">
                    <Icon />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEARNING PROCESS */}
      <section className="section anchored-section" id="process">
        <div className="container">
          <div className="section-header center reveal">
            <span className="eyebrow">How It Works</span>
            <h2 className="section-title">
              Learn → Practice → Create → Showcase
            </h2>
            <p className="section-subtitle">
              A proven four-stage loop that converts raw curiosity into confident
              reel-ready animation craft.
            </p>
          </div>

          <div className="process-grid">
            {PROCESS_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className={`glass-card interactive process-step reveal reveal-delay-${
                  (idx % 3) + 1
                }`}
              >
                <div className="process-num">STEP {item.step}</div>
                <h3 style={{ fontSize: '1.35rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {item.desc}
                </p>
                {idx < PROCESS_STEPS.length - 1 && (
                  <span className="process-arrow" aria-hidden="true">
                    <FiArrowRight />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container">
          <div className="section-header center reveal">
            <span className="eyebrow">Creator Stories</span>
            <h2 className="section-title">Loved by Aspiring Animators</h2>
            <p className="section-subtitle">
              See how students around the world use SkillNova to level up their
              portfolios and ship breathtaking motion.
            </p>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, idx) => (
              <article
                key={t.id}
                className={`glass-card interactive testimonial-card reveal reveal-delay-${
                  idx + 1
                }`}
              >
                <div className="testimonial-stars" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <FiStar key={i} style={{ fill: '#FDE047' }} />
                  ))}
                </div>
                <p className="testimonial-quote">“{t.quote}”</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{t.initials}</div>
                  <div>
                    <div className="author-name">{t.name}</div>
                    <div className="author-role">{t.role}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="section-compact" style={{ paddingBottom: 96 }}>
        <div className="container">
          <div className="cta-banner reveal">
            <span className="eyebrow">
              <span className="dot" /> Start Creating Today
            </span>
            <h2>
              Ready to Bring Your Next{' '}
              <span className="text-gradient">Frame to Life?</span>
            </h2>
            <p>
              Create your free local workspace, enroll in flagship animation courses,
              track every completed lesson, and build momentum one keyframe at a time.
            </p>
            <div className="hero-cta" style={{ justifyContent: 'center' }}>
              <Button
                variant="lime"
                size="lg"
                className="hero-cta-btn"
                to={isAuthenticated ? '/courses' : '/signup'}
              >
                {isAuthenticated ? 'Browse Courses' : 'Launch Free Account'}{' '}
                <FiArrowRight className="btn-hero-arrow" />
              </Button>
              <Button variant="secondary" size="lg" className="hero-cta-btn" to="/explore">
                Explore Student Projects
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
