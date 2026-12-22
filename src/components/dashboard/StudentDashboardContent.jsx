import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiHeart,
  FiPlay,
  FiSend,
  FiSave,
  FiTrendingUp,
  FiBookOpen,
  FiClock,
  FiZap,
  FiPrinter,
} from 'react-icons/fi';
import { COURSES, CATEGORIES } from '../../data/courses';
import { useAuth } from '../../context/AuthContext';
import Dashboard from '../../pages/Dashboard';
import Profile from '../../pages/Profile';
import CourseCard from '../CourseCard';
import ProgressBar from '../ProgressBar';
import Button from '../Button';

const WISHLIST_KEY = 'skillnova_student_wishlist_v1';
const STUDENT_MSGS_KEY = 'skillnova_student_messages_v1';
const STUDENT_SETTINGS_KEY = 'skillnova_student_settings_v1';

const DEFAULT_STUDENT_MESSAGES = [
  {
    id: 'sm-1',
    instructor: 'Kaviyapriya S',
    course: 'Mastering 2D Frame-by-Frame Animation',
    time: '1 hour ago',
    thread: [
      {
        from: 'instructor',
        text: 'Welcome to the 2D lab, Kumar! Feel free to ask anything about your bouncing-ball timing charts.',
      },
    ],
  },
  {
    id: 'sm-2',
    instructor: 'David Okafor',
    course: '3D Animation & Stylized Motion Lab',
    time: 'Yesterday',
    thread: [
      {
        from: 'instructor',
        text: 'Tip: keep your F-curve handles horizontal on apex poses for smoother weight.',
      },
    ],
  },
];

function readLS(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota issues
  }
}

export default function StudentDashboardContent({ activeTab, globalSearch = '', onSelectTab }) {
  const {
    currentUser,
    enrolledCourses,
    learningStats,
    achievements,
    getCourseProgress,
    addToast,
  } = useAuth();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [wishlistIds, setWishlistIds] = useState(() =>
    readLS(WISHLIST_KEY, ['kinetic-motion-graphics', 'blender-3d-foundations'])
  );
  const [messages, setMessages] = useState(() =>
    readLS(STUDENT_MSGS_KEY, DEFAULT_STUDENT_MESSAGES)
  );
  const [selectedMsgId, setSelectedMsgId] = useState(DEFAULT_STUDENT_MESSAGES[0].id);
  const [replyText, setReplyText] = useState('');
  const [settings, setSettings] = useState(() =>
    readLS(STUDENT_SETTINGS_KEY, {
      dailyGoalMinutes: 45,
      lessonReminders: true,
      weeklyProgressEmail: true,
      autoplayPreview: true,
    })
  );

  useEffect(() => writeLS(WISHLIST_KEY, wishlistIds), [wishlistIds]);
  useEffect(() => writeLS(STUDENT_MSGS_KEY, messages), [messages]);
  useEffect(() => writeLS(STUDENT_SETTINGS_KEY, settings), [settings]);

  const enrolledCourseObjects = useMemo(
    () => enrolledCourses.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean),
    [enrolledCourses]
  );

  const completedCourses = useMemo(
    () => enrolledCourseObjects.filter((c) => getCourseProgress(c.id).percentage === 100),
    [enrolledCourseObjects, getCourseProgress]
  );

  const filteredCatalog = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return COURSES.filter((course) => {
      const matchCat = categoryFilter === 'All' || course.category === categoryFilter;
      const matchQ =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [categoryFilter, globalSearch]);

  const wishlistedCourses = useMemo(
    () => wishlistIds.map((id) => COURSES.find((c) => c.id === id)).filter(Boolean),
    [wishlistIds]
  );

  const toggleWishlist = (courseId) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(courseId);
      addToast(
        exists ? 'Removed course from wishlist.' : 'Saved course to wishlist!',
        exists ? 'info' : 'success'
      );
      return exists ? prev.filter((id) => id !== courseId) : [...prev, courseId];
    });
  };

  const activeMessage = messages.find((m) => m.id === selectedMsgId) || messages[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeMessage) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id
          ? {
              ...m,
              time: 'Just now',
              thread: [...m.thread, { from: 'instructor', text: replyText.trim() }],
            }
          : m
      )
    );
    setReplyText('');
    addToast('Message sent to instructor (demo inbox).', 'success');
  };

  /* 1. Existing Student Overview — preserved untouched inside unified shell */
  if (activeTab === 'overview') {
    return (
      <div className="lms-embedded-page">
        <Dashboard />
      </div>
    );
  }

  /* 2. Explore Courses */
  if (activeTab === 'explore') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>Explore Courses</h1>
            <p>Discover and enroll in SkillNova animation tracks without leaving your workspace.</p>
          </div>
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter courses by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="courses-grid">
          {filteredCatalog.map((course) => {
            const saved = wishlistIds.includes(course.id);
            return (
              <div key={course.id} style={{ position: 'relative' }}>
                <CourseCard course={course} />
                <button
                  type="button"
                  onClick={() => toggleWishlist(course.id)}
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={saved}
                  title={saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(8, 11, 22, 0.85)',
                    border: `1px solid ${saved ? '#F472B6' : 'rgba(255,255,255,0.2)'}`,
                    color: saved ? '#F472B6' : '#E5E7EB',
                    zIndex: 5,
                  }}
                >
                  <FiHeart style={saved ? { fill: '#F472B6' } : undefined} />
                </button>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  /* 3. My Learning */
  if (activeTab === 'learning') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>My Learning</h1>
            <p>Resume active lessons or review courses you have completed.</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => onSelectTab('explore')}>
            Browse More Courses
          </Button>
        </div>

        <section className="sn-panel">
          {enrolledCourseObjects.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 16px' }}>
              <h3>No courses enrolled yet</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Visit Explore Courses to enroll in your first animation track.
              </p>
              <Button variant="primary" size="sm" onClick={() => onSelectTab('explore')}>
                Explore Courses <FiArrowRight />
              </Button>
            </div>
          ) : (
            enrolledCourseObjects.map((course) => {
              const prog = getCourseProgress(course.id);
              const done = prog.percentage === 100;
              return (
                <div key={course.id} className="enrolled-row">
                  <img src={course.thumbnail} alt={course.title} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="course-category-label">{course.category}</span>
                      {done && (
                        <span className="badge badge-lime">
                          <FiCheckCircle /> Completed
                        </span>
                      )}
                    </div>
                    <Link to={`/courses/${course.id}`}>
                      <h3 style={{ fontSize: '1.05rem' }}>{course.title}</h3>
                    </Link>
                    <ProgressBar
                      value={prog.percentage}
                      label={`${prog.completed}/${prog.total} lessons`}
                      size="sm"
                    />
                  </div>
                  <Button
                    variant={done ? 'secondary' : 'primary'}
                    size="sm"
                    to={`/learning/${course.id}`}
                  >
                    <FiPlay /> {done ? 'Review' : 'Continue'}
                  </Button>
                </div>
              );
            })
          )}
        </section>
      </>
    );
  }

  /* 4. My Certificates */
  if (activeTab === 'certificates') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>My Certificates</h1>
            <p>Download or print completion certificates for finished courses (demo records).</p>
          </div>
          <span className="sn-demo-pill">
            <FiAward /> {completedCourses.length} Earned
          </span>
        </div>

        {completedCourses.length === 0 ? (
          <div className="sn-panel empty-state">
            <FiAward style={{ fontSize: '2.4rem', color: 'var(--accent-cyan)' }} />
            <h3>No certificates unlocked yet</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
              Complete 100% of any enrolled course to generate your SkillNova completion certificate.
            </p>
            <Button variant="primary" size="sm" onClick={() => onSelectTab('learning')}>
              Go to My Learning
            </Button>
          </div>
        ) : (
          <div className="lms-cert-grid">
            {completedCourses.map((course) => (
              <article key={course.id} className="lms-cert-card">
                <span className="lms-cert-badge">
                  <FiAward /> Certificate of Completion
                </span>
                <h2 style={{ fontSize: '1.35rem' }}>{course.title}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Awarded to <strong style={{ color: '#FFFFFF' }}>{currentUser?.fullName}</strong>{' '}
                  for completing all {course.lessons.length} lessons ({course.duration}) in{' '}
                  {course.category}.
                </p>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 8,
                    paddingTop: 14,
                    borderTop: '1px solid var(--border-subtle)',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Instructor: {course.instructor} · Demo ID SN-{course.id.slice(0, 6).toUpperCase()}
                  </span>
                  <Button
                    variant="lime"
                    size="sm"
                    onClick={() => window.print()}
                  >
                    <FiPrinter /> Print Certificate
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </>
    );
  }

  /* 5. Progress & Analytics */
  if (activeTab === 'analytics') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>Progress &amp; Analytics</h1>
            <p>Live learning breakdown calculated from your localStorage course progress.</p>
          </div>
        </div>

        <div className="sn-kpi-grid">
          <div className="sn-kpi-card">
            <div className="sn-kpi-top">
              <span className="sn-kpi-label">Lessons Completed</span>
              <span className="sn-kpi-icon"><FiBookOpen /></span>
            </div>
            <div className="sn-kpi-value">{learningStats.totalCompletedLessons}</div>
          </div>
          <div className="sn-kpi-card">
            <div className="sn-kpi-top">
              <span className="sn-kpi-label">Hours Logged</span>
              <span className="sn-kpi-icon"><FiClock /></span>
            </div>
            <div className="sn-kpi-value">{learningStats.totalHours}h</div>
          </div>
          <div className="sn-kpi-card">
            <div className="sn-kpi-top">
              <span className="sn-kpi-label">Current Streak</span>
              <span className="sn-kpi-icon"><FiZap /></span>
            </div>
            <div className="sn-kpi-value">{learningStats.streakDays}d</div>
          </div>
          <div className="sn-kpi-card">
            <div className="sn-kpi-top">
              <span className="sn-kpi-label">Badges Unlocked</span>
              <span className="sn-kpi-icon"><FiAward /></span>
            </div>
            <div className="sn-kpi-value">
              {achievements.filter((a) => a.unlocked).length}/{achievements.length}
            </div>
          </div>
        </div>

        <section className="sn-panel">
          <div className="sn-panel-head">
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <FiTrendingUp style={{ color: 'var(--accent-cyan)' }} /> Per-Course Mastery
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {enrolledCourseObjects.map((c) => {
              const prog = getCourseProgress(c.id);
              return (
                <ProgressBar
                  key={c.id}
                  value={prog.percentage}
                  label={`${c.title} (${prog.completed}/${prog.total} lessons)`}
                  size="md"
                />
              );
            })}
            {enrolledCourseObjects.length === 0 && (
              <p style={{ color: 'var(--text-secondary)' }}>
                Enroll in a course to see your analytics breakdown.
              </p>
            )}
          </div>
        </section>
      </>
    );
  }

  /* 6. Wishlist */
  if (activeTab === 'wishlist') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>My Wishlist</h1>
            <p>Courses you saved to study next (persisted locally).</p>
          </div>
        </div>

        {wishlistedCourses.length === 0 ? (
          <div className="sn-panel empty-state">
            <FiHeart style={{ fontSize: '2.2rem', color: '#F472B6' }} />
            <h3>Your wishlist is empty</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Tap the heart icon on courses in Explore Courses to bookmark them here.
            </p>
            <Button variant="primary" size="sm" onClick={() => onSelectTab('explore')}>
              Explore Courses
            </Button>
          </div>
        ) : (
          <div className="courses-grid">
            {wishlistedCourses.map((course) => (
              <div key={course.id} style={{ position: 'relative' }}>
                <CourseCard course={course} />
                <button
                  type="button"
                  onClick={() => toggleWishlist(course.id)}
                  aria-label="Remove from wishlist"
                  title="Remove from Wishlist"
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(8, 11, 22, 0.85)',
                    border: '1px solid #F472B6',
                    color: '#F472B6',
                    zIndex: 5,
                  }}
                >
                  <FiHeart style={{ fill: '#F472B6' }} />
                </button>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  /* 7. Messages */
  if (activeTab === 'messages') {
    return (
      <>
        <div className="sn-page-head">
          <div>
            <h1>Instructor Messages</h1>
            <p>Ask course questions and keep feedback threads in one place (demo inbox).</p>
          </div>
        </div>

        <section className="sn-panel">
          <div className="sn-messages-layout">
            <div className="sn-msg-list">
              {messages.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`sn-msg-item ${activeMessage?.id === m.id ? 'active' : ''}`}
                  onClick={() => setSelectedMsgId(m.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{m.instructor}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{m.time}</span>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--accent-cyan)' }}>{m.course}</span>
                </button>
              ))}
            </div>

            {activeMessage && (
              <div className="sn-msg-thread">
                <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 10 }}>
                  <strong>{activeMessage.instructor}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {activeMessage.course}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  {activeMessage.thread.map((msg, i) => (
                    <div
                      key={i}
                      className={`sn-bubble ${msg.from === 'instructor' ? 'instructor' : 'student'}`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 10 }}>
                  <input
                    className="form-input"
                    placeholder="Write a message to your instructor..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <Button type="submit" variant="primary" size="sm">
                    <FiSend /> Send
                  </Button>
                </form>
              </div>
            )}
          </div>
        </section>
      </>
    );
  }

  /* 8. Profile — reuses existing Profile page cleanly inside unified shell */
  if (activeTab === 'profile') {
    return (
      <div className="lms-embedded-page">
        <Profile />
      </div>
    );
  }

  /* 9. Settings */
  return (
    <>
      <div className="sn-page-head">
        <div>
          <h1>Student Settings</h1>
          <p>Customize your study goals and notification preferences (saved locally).</p>
        </div>
      </div>

      <form
        className="sn-panel form-stack"
        style={{ maxWidth: 660 }}
        onSubmit={(e) => {
          e.preventDefault();
          writeLS(STUDENT_SETTINGS_KEY, settings);
          addToast('Student learning preferences saved.', 'success');
        }}
      >
        <div className="form-group">
          <label className="form-label" htmlFor="st-goal">
            Daily Learning Goal (minutes)
          </label>
          <input
            id="st-goal"
            type="number"
            min={10}
            max={240}
            className="form-input"
            value={settings.dailyGoalMinutes}
            onChange={(e) =>
              setSettings((s) => ({ ...s, dailyGoalMinutes: Number(e.target.value) || 30 }))
            }
          />
        </div>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.lessonReminders}
            onChange={(e) => setSettings((s) => ({ ...s, lessonReminders: e.target.checked }))}
          />
          <span>Enable daily streak &amp; lesson reminders (demo preference)</span>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.weeklyProgressEmail}
            onChange={(e) => setSettings((s) => ({ ...s, weeklyProgressEmail: e.target.checked }))}
          />
          <span>Receive weekly progress recap</span>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.autoplayPreview}
            onChange={(e) => setSettings((s) => ({ ...s, autoplayPreview: e.target.checked }))}
          />
          <span>Autoplay studio canvas preview in lessons</span>
        </label>
        <div>
          <Button type="submit" variant="lime">
            <FiSave /> Save Preferences
          </Button>
        </div>
      </form>
    </>
  );
}
