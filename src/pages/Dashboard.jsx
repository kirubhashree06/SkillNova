import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiZap,
  FiAward,
  FiPlay,
  FiLayers,
  FiCompass,
  FiEdit3,
  FiTarget,
  FiUser,
  FiTrendingUp,
} from 'react-icons/fi';
import { COURSES } from '../data/courses';
import { useAuth } from '../context/AuthContext';
import ProgressBar from '../components/ProgressBar';
import CourseCard from '../components/CourseCard';
import Button from '../components/Button';

const BADGE_ICONS = {
  rocket: FiZap,
  play: FiPlay,
  layers: FiLayers,
  trophy: FiAward,
  compass: FiCompass,
  note: FiEdit3,
};

export default function Dashboard() {
  const {
    currentUser,
    enrolledCourses,
    activities,
    learningStats,
    achievements,
    getCourseProgress,
  } = useAuth();

  const [courseFilter, setCourseFilter] = useState('all');

  const enrolledCourseObjects = useMemo(
    () => enrolledCourses.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean),
    [enrolledCourses]
  );

  const completedCourses = enrolledCourseObjects.filter(
    (c) => getCourseProgress(c.id).percentage === 100
  );

  const continueCourses = enrolledCourseObjects.filter(
    (c) => getCourseProgress(c.id).percentage < 100
  );

  const displayedEnrolled = useMemo(() => {
    if (courseFilter === 'in-progress') return continueCourses;
    if (courseFilter === 'completed') return completedCourses;
    return enrolledCourseObjects;
  }, [courseFilter, enrolledCourseObjects, continueCourses, completedCourses]);

  const recommendedCourses = COURSES.filter(
    (c) => !enrolledCourses.includes(c.id)
  ).slice(0, 4);

  const firstName = currentUser?.fullName?.split(' ')[0] || 'Creator';
  const primaryContinue = continueCourses[0] || enrolledCourseObjects[0];
  const progressAngle = Math.round((learningStats.overallProgress / 100) * 360);

  return (
    <div className="page-shell">
      <div className="container dashboard-shell">
        {/* WELCOME BANNER */}
        <section className="dashboard-welcome">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 590 }}>
            <span className="eyebrow">
              <span className="dot" /> Student Dashboard
            </span>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.6rem)' }}>
              Welcome back, <span className="text-gradient">{firstName}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
              {currentUser?.specialty || 'Animation Explorer'} · You are on a{' '}
              <strong style={{ color: 'var(--accent-lime)' }}>
                {learningStats.streakDays}-day learning streak
              </strong>
              . Keep animating!
            </p>
            <div style={{ maxWidth: 420, marginTop: 6 }}>
              <ProgressBar
                value={learningStats.overallProgress}
                label={`Overall Progress (${learningStats.totalCompletedLessons} lessons completed)`}
                size="lg"
              />
            </div>
            <div className="dash-quick-links">
              <Link to="/courses" className="dash-quick-link">
                <FiBookOpen /> Courses
              </Link>
              <Link to="/explore" className="dash-quick-link">
                <FiCompass /> Explore
              </Link>
              <Link to="/profile" className="dash-quick-link">
                <FiUser /> Profile
              </Link>
            </div>
          </div>

          <div className="dash-welcome-right">
            <div
              className="dash-progress-ring"
              style={{
                background: `conic-gradient(#A3E635 0deg, #06B6D4 ${Math.max(
                  0,
                  progressAngle * 0.65
                )}deg, #8B5CF6 ${progressAngle}deg, rgba(255,255,255,0.08) ${progressAngle}deg 360deg)`,
              }}
              aria-label={`Overall learning progress ${learningStats.overallProgress}%`}
            >
              <div className="dash-progress-ring-inner">
                <span className="dash-ring-value">{learningStats.overallProgress}%</span>
                <span className="dash-ring-label">Mastery</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {primaryContinue && (
                <Button variant="primary" size="sm" to={`/learning/${primaryContinue.id}`}>
                  <FiPlay /> Continue Learning
                </Button>
              )}
              <Button variant="secondary" size="sm" to="/profile">
                Edit Profile
              </Button>
            </div>
          </div>
        </section>

        {/* STATS ROW */}
        <section className="stats-grid" aria-label="Learning Statistics">
          <div className="glass-card interactive stat-card">
            <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.18)', color: '#C4B5FD' }}>
              <FiBookOpen />
            </div>
            <div>
              <div className="stat-num">{learningStats.enrolledCount}</div>
              <div className="stat-label">Enrolled Courses</div>
            </div>
          </div>

          <div className="glass-card interactive stat-card">
            <div className="stat-icon" style={{ background: 'rgba(163, 230, 53, 0.16)', color: 'var(--accent-lime)' }}>
              <FiCheckCircle />
            </div>
            <div>
              <div className="stat-num">{learningStats.completedCoursesCount}</div>
              <div className="stat-label">Completed Courses</div>
            </div>
          </div>

          <div className="glass-card interactive stat-card">
            <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.18)', color: 'var(--accent-cyan)' }}>
              <FiClock />
            </div>
            <div>
              <div className="stat-num">{learningStats.totalHours}h</div>
              <div className="stat-label">Total Learning Hours</div>
            </div>
          </div>

          <div className="glass-card interactive stat-card">
            <div className="stat-icon" style={{ background: 'rgba(251, 191, 36, 0.16)', color: '#FDE047' }}>
              <FiZap />
            </div>
            <div>
              <div className="stat-num">{learningStats.streakDays}d</div>
              <div className="stat-label">Learning Streak</div>
            </div>
          </div>
        </section>

        {/* MAIN DASHBOARD GRID */}
        <div className="dashboard-grid">
          {/* Enrolled & Continue Learning */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="glass-card dash-panel">
              <div className="dash-panel-header" style={{ flexWrap: 'wrap' }}>
                <h2>My Learning Tracks</h2>
                <div className="dash-filter-tabs" role="tablist" aria-label="Filter enrolled courses">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={courseFilter === 'all'}
                    className={`dash-tab-btn ${courseFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCourseFilter('all')}
                  >
                    All ({enrolledCourseObjects.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={courseFilter === 'in-progress'}
                    className={`dash-tab-btn ${courseFilter === 'in-progress' ? 'active' : ''}`}
                    onClick={() => setCourseFilter('in-progress')}
                  >
                    In Progress ({continueCourses.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={courseFilter === 'completed'}
                    className={`dash-tab-btn ${courseFilter === 'completed' ? 'active' : ''}`}
                    onClick={() => setCourseFilter('completed')}
                  >
                    Completed ({completedCourses.length})
                  </button>
                </div>
              </div>

              {displayedEnrolled.length > 0 ? (
                displayedEnrolled.map((course) => {
                  const prog = getCourseProgress(course.id);
                  const isDone = prog.percentage === 100;
                  return (
                    <div key={course.id} className="enrolled-row">
                      <img src={course.thumbnail} alt={course.title} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="course-category-label">{course.category}</span>
                          {isDone && (
                            <span className="badge badge-lime">
                              <FiCheckCircle /> Completed
                            </span>
                          )}
                        </div>
                        <Link to={`/courses/${course.id}`}>
                          <h3 style={{ fontSize: '1.03rem' }}>{course.title}</h3>
                        </Link>
                        <ProgressBar
                          value={prog.percentage}
                          label={`${prog.completed}/${prog.total} lessons`}
                          size="sm"
                        />
                      </div>
                      <Button
                        variant={isDone ? 'secondary' : 'primary'}
                        size="sm"
                        to={`/learning/${course.id}`}
                      >
                        {isDone ? 'Review' : 'Resume'} <FiArrowRight />
                      </Button>
                    </div>
                  );
                })
              ) : (
                <div className="empty-state" style={{ padding: '36px 16px' }}>
                  <div className="empty-state-icon">
                    <FiTarget />
                  </div>
                  <h3>
                    {courseFilter === 'completed'
                      ? 'No completed courses yet'
                      : courseFilter === 'in-progress'
                      ? 'No active courses in progress'
                      : 'No courses enrolled yet'}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {courseFilter === 'all'
                      ? 'Start with a beginner-friendly 2D, UI Animation, or Blender course.'
                      : 'Switch tabs or continue learning to update your milestones.'}
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={
                      courseFilter === 'all' ? undefined : () => setCourseFilter('all')
                    }
                    to={courseFilter === 'all' ? '/courses' : undefined}
                  >
                    {courseFilter === 'all' ? 'Explore Courses' : 'Show All Enrolled'}{' '}
                    <FiArrowRight />
                  </Button>
                </div>
              )}
            </div>

            {enrolledCourseObjects.length > 0 && (
              <div className="glass-card dash-panel">
                <div className="dash-panel-header">
                  <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <FiTrendingUp style={{ color: 'var(--accent-cyan)' }} /> Track Progress Breakdown
                  </h2>
                </div>
                <div className="dash-breakdown-list">
                  {enrolledCourseObjects.map((course) => {
                    const prog = getCourseProgress(course.id);
                    return (
                      <div key={course.id} className="dash-breakdown-item">
                        <div className="dash-breakdown-meta">
                          <span>{course.category}</span>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                            {prog.completed}/{prog.total} lessons · {course.duration}
                          </span>
                        </div>
                        <ProgressBar value={prog.percentage} showPercent size="sm" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Achievements + Recent Activities */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="glass-card dash-panel">
              <div className="dash-panel-header">
                <h2>Achievement Badges</h2>
                <span className="badge badge-purple">
                  {achievements.filter((a) => a.unlocked).length}/{achievements.length}
                </span>
              </div>
              <div className="badges-grid">
                {achievements.map((badge) => {
                  const Icon = BADGE_ICONS[badge.icon] || FiAward;
                  return (
                    <div
                      key={badge.id}
                      className={`achievement-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
                      title={badge.description}
                    >
                      <div className="achievement-icon">
                        <Icon />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{badge.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          {badge.unlocked ? 'Unlocked' : 'Locked'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="glass-card dash-panel">
              <div className="dash-panel-header">
                <h2>Recent Activity</h2>
              </div>
              <div className="activity-list">
                {activities.slice(0, 6).map((item) => (
                  <div key={item.id} className="activity-item">
                    <span className="activity-dot" />
                    <div>
                      <div style={{ color: '#E5E7EB', lineHeight: 1.4 }}>{item.text}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {item.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RECOMMENDED COURSES */}
        {recommendedCourses.length > 0 && (
          <section style={{ marginTop: 18 }}>
            <div className="section-header row" style={{ marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: '1.65rem' }}>Recommended Next Tracks</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Hand-picked courses to complement your current animation stack.
                </p>
              </div>
              <Button variant="outline" size="sm" to="/courses">
                View All <FiArrowRight />
              </Button>
            </div>
            <div className="courses-grid">
              {recommendedCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
