import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiStar,
  FiClock,
  FiBookOpen,
  FiUsers,
  FiCheck,
  FiCheckCircle,
  FiPlay,
  FiAward,
  FiArrowRight,
  FiAlertCircle,
} from 'react-icons/fi';
import { COURSES } from '../data/courses';
import { useAuth } from '../context/AuthContext';
import { courseService } from '../services/courseService';
import { studentService } from '../services/studentService';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';

export default function CourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isEnrolled,
    enrollCourse,
    getCourseProgress,
    isLessonCompleted,
    addToast,
  } = useAuth();

  const localCourse = COURSES.find((c) => c.id === courseId) || null;
  const [course, setCourse] = useState(localCourse);
  const [loading, setLoading] = useState(!localCourse);
  const [apiError, setApiError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    let active = true;
    const isNumericId = /^\d+$/.test(String(courseId || ''));
    if (!isNumericId) {
      setCourse(localCourse);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setApiError('');
    (async () => {
      try {
        const detail = await courseService.getCourseDetail(courseId);
        if (!active || !detail?.course) return;
        const dto = detail.course;
        const lessons = Array.isArray(detail.lessons)
          ? detail.lessons.map((l) => ({
              id: String(l.id),
              title: l.title,
              duration: l.duration || '10:00',
              description: l.description || '',
              videoUrl: l.videoUrl || '',
            }))
          : [];
        setCourse({
          id: String(dto.id),
          title: dto.title,
          category: dto.categoryName || 'Animation',
          level: dto.level || 'Beginner',
          duration: dto.duration || 'Self-paced',
          thumbnail: dto.thumbnail || '/assets/course-2d.jpg',
          rating: 4.8,
          students: Number(dto.enrollmentCount || 0),
          instructor: dto.instructorName || 'SkillNova Instructor',
          instructorInitials: (dto.instructorName || 'SN')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0].toUpperCase())
            .join(''),
          description: dto.description || '',
          shortDesc: dto.shortDescription || '',
          outcomes: [],
          lessons,
          source: 'api',
        });
      } catch (err) {
        if (active) setApiError(err?.message || 'Unable to load course details from server.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [courseId, localCourse]);

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container" style={{ padding: '96px 24px', textAlign: 'center' }}>
          <div className="glass-card empty-state" role="status">
            <h2>Loading course...</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Fetching syllabus and course metadata.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="page-shell">
        <div className="container" style={{ padding: '96px 24px', textAlign: 'center' }}>
          <div className="glass-card empty-state">
            <h2>Course Not Found</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {apiError || 'The animation course you are looking for does not exist or has moved.'}
            </p>
            <Button variant="primary" to="/courses">
              Back to Courses
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const enrolled = isEnrolled(course.id);
  const progress = getCourseProgress(course.id);

  const handleEnrollOrContinue = async () => {
    if (!isAuthenticated) {
      navigate('/login/student', { state: { from: `/courses/${course.id}` } });
      return;
    }
    if (!enrolled) {
      setEnrolling(true);
      setApiError('');
      try {
        if (course.source === 'api' && /^\d+$/.test(String(course.id))) {
          await studentService.enroll(course.id);
          addToast?.(`Enrolled in "${course.title}"!`, 'success');
        }
        enrollCourse(course.id);
      } catch (err) {
        setApiError(err?.message || 'Unable to complete enrollment right now.');
        setEnrolling(false);
        return;
      }
      setEnrolling(false);
    }
    navigate(`/learning/${course.id}`);
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div style={{ paddingTop: 28 }}>
          <Link
            to="/courses"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              fontWeight: 500,
            }}
          >
            <FiArrowLeft /> Back to Course Catalog
          </Link>
        </div>

        {/* BANNER */}
        <section className="course-banner">
          <img src={course.thumbnail} alt="" className="course-banner-bg" aria-hidden="true" />
          <div className="course-banner-overlay">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{course.category}</span>
                <span className="badge badge-cyan">{course.level}</span>
                {enrolled && (
                  <span className="badge badge-lime">
                    <FiCheckCircle /> Enrolled
                  </span>
                )}
              </div>

              <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.9rem)' }}>
                {course.title}
              </h1>

              <p style={{ color: '#D1D5DB', fontSize: '1.03rem', lineHeight: 1.65 }}>
                {course.description}
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  flexWrap: 'wrap',
                  fontSize: '0.9rem',
                  color: '#E5E7EB',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#FDE047', fontWeight: 700 }}>
                  <FiStar style={{ fill: '#FDE047' }} /> {course.rating.toFixed(1)} rating
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FiUsers /> {course.students.toLocaleString()} students
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FiClock /> {course.duration}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FiBookOpen /> {course.lessons.length} lessons
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                <div
                  className="author-avatar"
                  style={{ width: 42, height: 42, fontSize: '0.88rem' }}
                >
                  {course.instructorInitials}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{course.instructor}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {course.instructorRole}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
              {enrolled && (
                <div className="glass-card" style={{ padding: 18, width: '100%' }}>
                  <ProgressBar
                    value={progress.percentage}
                    label={`${progress.completed} of ${progress.total} lessons completed`}
                  />
                </div>
              )}
              <Button variant="primary" size="lg" block onClick={handleEnrollOrContinue}>
                {enrolled ? 'Continue Learning' : 'Enroll & Start Learning'}{' '}
                <FiArrowRight />
              </Button>
            </div>
          </div>
        </section>

        {/* BODY DETAILS */}
        <div className="details-layout">
          <div>
            <div className="glass-card details-section-card">
              <h2>What You Will Learn</h2>
              <div className="outcomes-grid">
                {course.outcomes.map((outcome) => (
                  <div key={outcome} className="outcome-item">
                    <FiCheck size={18} />
                    <span>{outcome}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card details-section-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <h2 style={{ marginBottom: 0 }}>Course Curriculum</h2>
                <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {course.lessons.length} Lessons · {course.duration}
                </span>
              </div>

              <div className="curriculum-list">
                {course.lessons.map((lesson, idx) => {
                  const done = isLessonCompleted(course.id, lesson.id);
                  return (
                    <div key={lesson.id} className="curriculum-item">
                      <div className="curriculum-left">
                        <span className={`lesson-index-badge ${done ? 'done' : ''}`}>
                          {done ? <FiCheck /> : String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                            {lesson.title}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                            {lesson.description}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                        <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {lesson.duration}
                        </span>
                        <Button
                          variant={enrolled ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => {
                            if (!isAuthenticated) {
                              enrollCourse(course.id);
                              navigate('/login', {
                                state: { from: `/learning/${course.id}` },
                              });
                              return;
                            }
                            if (!enrolled) enrollCourse(course.id);
                            navigate(`/learning/${course.id}?lesson=${lesson.id}`);
                          }}
                        >
                          <FiPlay /> {done ? 'Review' : 'Play'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="glass-card sticky-enroll-card">
            <img src={course.thumbnail} alt={course.title} className="sticky-thumb" />
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: 'var(--accent-lime)' }}>
                  Free
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Open Access
                </span>
              </div>
            </div>

            <div className="enroll-meta-list">
              <div className="enroll-meta-row">
                <span><FiClock /> Total Duration</span>
                <strong>{course.duration}</strong>
              </div>
              <div className="enroll-meta-row">
                <span><FiBookOpen /> Lessons</span>
                <strong>{course.lessons.length} modules</strong>
              </div>
              <div className="enroll-meta-row">
                <span><FiAward /> Skill Level</span>
                <strong>{course.level}</strong>
              </div>
              <div className="enroll-meta-row">
                <span><FiUsers /> Enrolled</span>
                <strong>{course.students.toLocaleString()}</strong>
              </div>
            </div>

            {apiError && (
              <div className="form-alert error" role="alert" style={{ marginBottom: 12 }}>
                <FiAlertCircle style={{ flexShrink: 0 }} />
                <span>{apiError}</span>
              </div>
            )}
            <Button variant={enrolled ? 'lime' : 'primary'} size="lg" block disabled={enrolling} onClick={handleEnrollOrContinue}>
              {enrolling ? 'Enrolling...' : enrolled ? 'Resume Course' : 'Enroll Now'} <FiArrowRight />
            </Button>
            <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Track your lesson progress and personal notes inside your workspace
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
