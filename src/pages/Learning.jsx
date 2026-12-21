import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  FiPlay,
  FiPause,
  FiChevronLeft,
  FiChevronRight,
  FiCheckCircle,
  FiCircle,
  FiDownload,
  FiFileText,
  FiSave,
  FiMaximize2,
  FiVolume2,
  FiList,
  FiAward,
} from 'react-icons/fi';
import { COURSES } from '../data/courses';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';

/**
 * Interactive Studio Canvas Preview Player
 * Plays a real-time animated keyframe & Bezier demonstration inside the video stage
 * so every lesson works smoothly even offline or without external video CDNs.
 */
function StudioDemoPlayer({ course, lesson, onCompleteSuggested }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(14);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [lesson.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let t = 0;

    const img = new Image();
    img.src = course.thumbnail;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background studio frame
      ctx.fillStyle = '#070A14';
      ctx.fillRect(0, 0, w, h);

      if (img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        const scale = 1.06 + Math.sin(t * 0.4) * 0.03;
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Vignette overlay
      const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.15, w / 2, h / 2, w * 0.68);
      grad.addColorStop(0, 'rgba(8, 11, 22, 0.2)');
      grad.addColorStop(1, 'rgba(5, 8, 17, 0.92)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle viewport grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Animated Bezier motion curve representing current lesson
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const startX = 120;
      const endX = w - 120;
      const midY = h / 2 + 20;
      const cp1Y = midY - Math.sin(t * 1.1) * 140;
      const cp2Y = midY + Math.cos(t * 0.9) * 140;
      ctx.moveTo(startX, midY);
      ctx.bezierCurveTo(w * 0.35, cp1Y, w * 0.65, cp2Y, endX, midY);
      ctx.stroke();

      // Glowing orbiting keyframe sphere along curve
      const u = (Math.sin(t * 0.9) + 1) / 2;
      const inv = 1 - u;
      const px =
        inv * inv * inv * startX +
        3 * inv * inv * u * (w * 0.35) +
        3 * inv * u * u * (w * 0.65) +
        u * u * u * endX;
      const py =
        inv * inv * inv * midY +
        3 * inv * inv * u * cp1Y +
        3 * inv * u * u * cp2Y +
        u * u * u * midY;

      const glow = ctx.createRadialGradient(px, py, 2, px, py, 42);
      glow.addColorStop(0, 'rgba(163, 230, 53, 0.95)');
      glow.addColorStop(0.35, 'rgba(6, 182, 212, 0.55)');
      glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();

      // Diamond keyframes at anchors
      const drawDiamond = (dx, dy, color) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = color;
        ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
      };
      drawDiamond(startX, midY, '#8B5CF6');
      drawDiamond(endX, midY, '#06B6D4');
      ctx.restore();

      // Center subtle title readout
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 28px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lesson.title, w / 2, h / 2 - 125);

      ctx.fillStyle = 'rgba(163, 230, 53, 0.9)';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(
        `${course.category.toUpperCase()}  ·  INTERACTIVE LESSON PREVIEW  ·  ${speed}X`,
        w / 2,
        h / 2 - 95
      );

      if (playing) {
        t += 0.025 * speed;
      }

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [course, lesson, playing, speed]);

  useEffect(() => {
    if (!playing) return undefined;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onCompleteSuggested?.();
          return 0;
        }
        return Math.min(100, prev + 0.6 * speed);
      });
    }, 300);
    return () => window.clearInterval(interval);
  }, [playing, speed, onCompleteSuggested]);

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setProgress(Math.round(ratio * 100));
  };

  const handleFullscreen = () => {
    if (stageRef.current?.requestFullscreen) {
      stageRef.current.requestFullscreen().catch(() => {});
    }
  };

  const cycleSpeed = () => {
    const speeds = [0.5, 1, 1.5, 2];
    const nextIdx = (speeds.indexOf(speed) + 1) % speeds.length;
    setSpeed(speeds[nextIdx]);
  };

  const totalSec = 760;
  const currentSec = Math.floor((progress / 100) * totalSec);
  const mm = String(Math.floor(currentSec / 60)).padStart(2, '0');
  const ss = String(currentSec % 60).padStart(2, '0');

  return (
    <div className="video-stage" ref={stageRef}>
      <canvas ref={canvasRef} width={1280} height={720} />

      <div className="player-overlay-top">
        <span className="badge badge-dark">
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: playing ? '#A3E635' : '#FBBF24',
              boxShadow: playing ? '0 0 8px #A3E635' : 'none',
            }}
          />
          {playing ? 'LIVE STUDIO PREVIEW' : 'PAUSED'}
        </span>
        <span className="badge badge-purple mono">{lesson.duration}</span>
      </div>

      <div className="player-controls">
        <div
          className="player-scrubber"
          onClick={handleScrub}
          role="slider"
          aria-label="Lesson playback timeline"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="player-scrubber-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="player-buttons-row">
          <div className="player-btn-group">
            <button
              type="button"
              className="player-icon-btn"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause lesson' : 'Play lesson'}
            >
              {playing ? <FiPause /> : <FiPlay style={{ marginLeft: 2 }} />}
            </button>
            <span className="mono" style={{ fontSize: '0.8rem', color: '#E5E7EB' }}>
              {mm}:{ss} / {lesson.duration}
            </span>
          </div>

          <div className="player-btn-group">
            <button
              type="button"
              className="badge badge-dark mono"
              onClick={cycleSpeed}
              title="Change playback speed"
              style={{ cursor: 'pointer' }}
            >
              {speed}x
            </button>
            <span className="player-icon-btn" title="Audio preview placeholder" style={{ pointerEvents: 'none' }}>
              <FiVolume2 />
            </span>
            <button
              type="button"
              className="player-icon-btn"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen"
            >
              <FiMaximize2 />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Learning() {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    enrollCourse,
    isEnrolled,
    toggleLessonComplete,
    isLessonCompleted,
    getCourseProgress,
    getLessonNote,
    saveLessonNote,
    addToast,
  } = useAuth();

  const course = COURSES.find((c) => c.id === courseId);
  const initialLessonId = searchParams.get('lesson') || course?.lessons[0]?.id;
  const [activeLessonId, setActiveLessonId] = useState(initialLessonId);
  const [activeTab, setActiveTab] = useState('overview');
  const [noteDraft, setNoteDraft] = useState('');
  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);

  useEffect(() => {
    if (!course) return;
    if (!isEnrolled(course.id)) {
      enrollCourse(course.id);
    }
  }, [course, isEnrolled, enrollCourse]);

  useEffect(() => {
    if (!course) return;
    const paramLesson = searchParams.get('lesson');
    if (paramLesson && course.lessons.some((l) => l.id === paramLesson)) {
      setActiveLessonId(paramLesson);
    } else if (!course.lessons.some((l) => l.id === activeLessonId)) {
      setActiveLessonId(course.lessons[0].id);
    }
  }, [course, searchParams, activeLessonId]);

  useEffect(() => {
    if (course && activeLessonId) {
      setNoteDraft(getLessonNote(course.id, activeLessonId));
    }
  }, [course, activeLessonId, getLessonNote]);

  if (!course) {
    return (
      <div className="page-shell">
        <div className="container" style={{ padding: '96px 24px', textAlign: 'center' }}>
          <div className="glass-card empty-state">
            <h2>Course Not Found</h2>
            <Button variant="primary" to="/courses">
              Return to Courses
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const lessonIndex = Math.max(
    0,
    course.lessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson = course.lessons[lessonIndex] || course.lessons[0];
  const progress = getCourseProgress(course.id);
  const completedIds = course.lessons
    .filter((l) => isLessonCompleted(course.id, l.id))
    .map((l) => l.id);
  const isCurrentDone = completedIds.includes(activeLesson.id);

  const selectLesson = (lessonId) => {
    setActiveLessonId(lessonId);
    setSearchParams({ lesson: lessonId }, { replace: true });
    setMobileCurriculumOpen(false);
  };

  const handlePrev = () => {
    if (lessonIndex > 0) selectLesson(course.lessons[lessonIndex - 1].id);
  };

  const handleNext = () => {
    if (lessonIndex < course.lessons.length - 1) {
      selectLesson(course.lessons[lessonIndex + 1].id);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.altKey && e.key === 'ArrowRight' && lessonIndex < course.lessons.length - 1) {
        e.preventDefault();
        selectLesson(course.lessons[lessonIndex + 1].id);
      } else if (e.altKey && e.key === 'ArrowLeft' && lessonIndex > 0) {
        e.preventDefault();
        selectLesson(course.lessons[lessonIndex - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleToggleComplete = () => {
    toggleLessonComplete(course.id, activeLesson.id);
    addToast(
      isCurrentDone
        ? 'Lesson marked as incomplete.'
        : 'Lesson completed! Progress updated.',
      isCurrentDone ? 'info' : 'success'
    );
  };

  const handleCompleteAndNext = () => {
    if (!isCurrentDone) {
      toggleLessonComplete(course.id, activeLesson.id);
      addToast('Lesson completed! Moving to the next lesson.', 'success');
    }
    if (lessonIndex < course.lessons.length - 1) {
      selectLesson(course.lessons[lessonIndex + 1].id);
    }
  };

  const handleDownloadPlaceholder = (resource) => {
    addToast(`Demo download queued: ${resource.name} (${resource.size})`, 'info');
  };

  return (
    <div className="page-shell">
      <div className="learning-layout">
        <div className={`learning-sidebar-wrap ${mobileCurriculumOpen ? 'open' : ''}`}>
          <Sidebar
            course={course}
            activeLessonId={activeLesson.id}
            onSelectLesson={selectLesson}
            completedLessons={completedIds}
            progressPercent={progress.percentage}
          />
        </div>

        <main className="learning-main">
          <button
            type="button"
            className="mobile-curriculum-toggle"
            onClick={() => setMobileCurriculumOpen((prev) => !prev)}
            aria-expanded={mobileCurriculumOpen}
          >
            <FiList />
            <span>
              {mobileCurriculumOpen ? 'Hide Lessons' : `Lessons (${completedIds.length}/${course.lessons.length})`}
            </span>
          </button>

          {progress.percentage === 100 && (
            <div className="course-complete-banner" role="status">
              <div className="course-complete-info">
                <div className="course-complete-icon">
                  <FiAward />
                </div>
                <div>
                  <strong>Course Completed! 100% Mastered</strong>
                  <span>Great work finishing every lesson in {course.title}.</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button variant="lime" size="sm" to="/dashboard">
                  View Dashboard
                </Button>
                <Button variant="secondary" size="sm" to="/courses">
                  Next Course
                </Button>
              </div>
            </div>
          )}

          <div className="learning-topbar">
            <div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-cyan">{course.category}</span>
                <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Lesson {lessonIndex + 1} of {course.lessons.length}
                </span>
                <span className="lesson-shortcut-hint mono">Alt + ← / →</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.45rem, 2.5vw, 2rem)' }}>
                {activeLesson.title}
              </h1>
            </div>

            <div style={{ minWidth: 210 }}>
              <ProgressBar
                value={progress.percentage}
                label="Course Completion"
                size="sm"
              />
            </div>
          </div>

          <StudioDemoPlayer course={course} lesson={activeLesson} />

          {/* CONTROLS BAR */}
          <div className="lesson-nav-bar">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePrev}
                disabled={lessonIndex === 0}
              >
                <FiChevronLeft /> Previous Lesson
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleNext}
                disabled={lessonIndex === course.lessons.length - 1}
              >
                Next Lesson <FiChevronRight />
              </Button>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                variant={isCurrentDone ? 'lime' : 'outline'}
                size="sm"
                onClick={handleToggleComplete}
              >
                {isCurrentDone ? <FiCheckCircle /> : <FiCircle />}
                {isCurrentDone ? 'Completed' : 'Mark as Completed'}
              </Button>
              {lessonIndex < course.lessons.length - 1 && (
                <Button variant="primary" size="sm" onClick={handleCompleteAndNext}>
                  {isCurrentDone ? 'Continue Next' : 'Complete & Next'} <FiChevronRight />
                </Button>
              )}
            </div>
          </div>

          {/* TABS */}
          <div className="glass-card" style={{ padding: 26 }}>
            <div className="learning-tabs" role="tablist" aria-label="Lesson Details">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'overview'}
                className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'resources'}
                className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}
                onClick={() => setActiveTab('resources')}
              >
                Resources ({activeLesson.resources.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'notes'}
                className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
                onClick={() => setActiveTab('notes')}
              >
                My Notes
              </button>
            </div>

            <div style={{ paddingTop: 22 }}>
              {activeTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3 style={{ fontSize: '1.15rem' }}>About This Lesson</h3>
                  <p style={{ color: '#D1D5DB', lineHeight: 1.7 }}>
                    {activeLesson.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      gap: 16,
                      flexWrap: 'wrap',
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <span>Instructor: <strong style={{ color: '#FFF' }}>{course.instructor}</strong></span>
                    <span>Duration: <strong style={{ color: '#FFF' }}>{activeLesson.duration}</strong></span>
                    <span>Level: <strong style={{ color: '#FFF' }}>{course.level}</strong></span>
                    <Link to="/dashboard" className="text-link">
                      View Dashboard Progress →
                    </Link>
                  </div>
                </div>
              )}

              {activeTab === 'resources' && (
                <div className="resources-list">
                  {activeLesson.resources.map((res) => (
                    <div key={res.name} className="resource-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="lesson-index-badge">
                          <FiFileText />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{res.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            {res.type} · {res.size}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadPlaceholder(res)}
                      >
                        <FiDownload /> Get
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'notes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    Jot down keyframe notes, shortcuts, or inspiration. Saved directly to{' '}
                    <code>localStorage</code> for this lesson.
                  </p>
                  <textarea
                    className="notes-textarea"
                    placeholder="Write your animation notes, easing values, or timing reminders here..."
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => saveLessonNote(course.id, activeLesson.id, noteDraft)}
                    >
                      <FiSave /> Save Notes
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
