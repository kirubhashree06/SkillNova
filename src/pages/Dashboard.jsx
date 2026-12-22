import React from 'react';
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

  const enrolledCourseObjects = enrolledCourses
    .map((id) => COURSES.find((c) => c.id === id))
    .filter(Boolean);

  const completedCourses = enrolledCourseObjects.filter(
    (c) => getCourseProgress(c.id).percentage === 100
  );

  const continueCourses = enrolledCourseObjects.filter(
    (c) => getCourseProgress(c.id).percentage < 100
  );

  const recommendedCourses = COURSES.filter(
    (c) => !enrolledCourses.includes(c.id)
  ).slice(0, 4);

  const firstName = currentUser?.fullName?.split(' ')[0] || 'Creator';
  const primaryContinue = continueCourses[0] || enrolledCourseObjects[0];

  return (
    <div className="page-shell">
      <div className="container dashboard-shell">
        {/* WELCOME BANNER */}
        <section className="dashboard-welcome">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 620 }}>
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
                label="Overall Learning Progress"
                size="lg"
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {primaryContinue && (
              <Button variant="primary" to={`/learning/${primaryContinue.id}`}>
                <FiPlay /> Continue Learning
              </Button>
            )}
            <Button variant="secondary" to="/profile">
              Edit Profile
            </Button>
          </div>
        </section>

        {/* STATS ROW */}
        <section className="stats-grid" aria-label="Learning Statistics">
          <div className="glass-card stat-card">
            <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.18)', color: '#C4B5FD' }}>
              <FiBookOpen />
            </div>
            <div>
              <div className="stat-num">{learningStats.enrolledCount}</div>
              <div className="stat-label">Enrolled Courses</div>
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-icon" style={{ background: 'rgba(163, 230, 53, 0.16)', color: 'var(--accent-lime)' }}>
              <FiCheckCircle />
            </div>
            <div>
              <div className="stat-num">{learningStats.completedCoursesCount}</div>
              <div className="stat-label">Completed Courses</div>
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.18)', color: 'var(--accent-cyan)' }}>
              <FiClock />
            </div>
            <div>
              <div className="stat-num">{learningStats.totalHours}h</div>
              <div className="stat-label">Total Learning Hours</div>
            </div>
          </div>

          <div className="glass-card stat-card">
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
              <div className="dash-panel-header">
                <h2>Continue Learning</h2>
                <Link to="/courses" className="text-link">
                  Browse catalog →
                </Link>
              </div>

              {enrolledCourseObjects.length > 0 ? (
                enrolledCourseObjects.map((course) => {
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
                  <h3>No courses enrolled yet</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Start with a beginner-friendly 2D, UI Animation, or Blender course.
                  </p>
                  <Button variant="primary" size="sm" to="/courses">
                    Explore Courses <FiArrowRight />
                  </Button>
                </div>
              )}
            </div>

            {completedCourses.length > 0 && (
              <div className="glass-card dash-panel">
                <div className="dash-panel-header">
                  <h2>Completed Milestones</h2>
                  <span className="badge badge-lime">
                    {completedCourses.length} Finished
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
                  {completedCourses.map((course) => (
                    <Link
                      key={course.id}
                      to={`/learning/${course.id}`}
                      style={{
                        padding: 16,
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(163, 230, 53, 0.08)',
                        border: '1px solid rgba(163, 230, 53, 0.3)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <span style={{ color: 'var(--accent-lime)', fontSize: '0.78rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <FiAward /> 100% Complete
                      </span>
                      <strong style={{ fontSize: '0.94rem' }}>{course.title}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {course.duration} · {course.category}
                      </span>
                    </Link>
                  ))}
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
