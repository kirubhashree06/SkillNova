import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBookOpen,
  FiUsers,
  FiDollarSign,
  FiStar,
  FiTrendingUp,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiPlus,
  FiCheckCircle,
  FiSend,
  FiSave,
  FiX,
  FiInfo,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import {
  INITIAL_DEMO_CATEGORIES,
  INITIAL_DEMO_COURSES,
  INITIAL_ASSIGNMENTS,
  INITIAL_QUIZZES,
  INITIAL_MESSAGES,
} from '../../data/demoCourses';
import { INITIAL_DEMO_USERS } from '../../data/demoUsers';
import { ENROLLMENT_TREND } from '../../data/demoEnrollments';
import InstructorSidebar from '../../components/instructor/InstructorSidebar';
import InstructorNavbar from '../../components/instructor/InstructorNavbar';
import ProgressBar from '../../components/ProgressBar';
import Button from '../../components/Button';
import '../../styles/instructor.css';

const STORAGE_KEYS = {
  COURSES: 'skillnova_instructor_courses_v1',
  ASSIGNMENTS: 'skillnova_instructor_assignments_v1',
  QUIZZES: 'skillnova_instructor_quizzes_v1',
  MESSAGES: 'skillnova_instructor_messages_v1',
  SETTINGS: 'skillnova_instructor_settings_v1',
};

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
    // ignore quota errors
  }
}

const EMPTY_COURSE_FORM = {
  title: '',
  description: '',
  category: '2D Animation',
  level: 'Beginner',
  duration: '',
  thumbnail: '/assets/course-2d.jpg',
  objectives: '',
  status: 'Draft',
};

export default function InstructorDashboard({
  embedded = false,
  activeTab: controlledTab,
  onSelectTab: controlledOnSelectTab,
  globalSearch: controlledSearch,
  onUpdateBadges,
}) {
  const { currentUser, logout, addToast } = useAuth();
  const navigate = useNavigate();

  const [internalTab, setInternalTab] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');

  const activeTab = embedded && controlledTab ? controlledTab : internalTab;
  const setActiveTab = (tab) => {
    if (embedded && controlledOnSelectTab) {
      controlledOnSelectTab(tab);
    } else {
      setInternalTab(tab);
    }
  };
  const globalSearch = embedded && controlledSearch !== undefined ? controlledSearch : internalSearch;
  const setGlobalSearch = setInternalSearch;

  // Persisted demo states
  const [courses, setCourses] = useState(() => readLS(STORAGE_KEYS.COURSES, INITIAL_DEMO_COURSES));
  const [assignments, setAssignments] = useState(() => readLS(STORAGE_KEYS.ASSIGNMENTS, INITIAL_ASSIGNMENTS));
  const [quizzes, setQuizzes] = useState(() => readLS(STORAGE_KEYS.QUIZZES, INITIAL_QUIZZES));
  const [messages, setMessages] = useState(() => readLS(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES));
  const [settings, setSettings] = useState(() =>
    readLS(STORAGE_KEYS.SETTINGS, {
      displayName: currentUser?.fullName || 'Kaviyapriya S',
      specialty: currentUser?.specialty || 'Lead 2D & Motion Director',
      bio: currentUser?.bio || 'Teaching expressive animation craft on SkillNova.',
      emailNotifs: true,
      weeklyDigest: true,
    })
  );

  // Local UI state
  const [courseStatusFilter, setCourseStatusFilter] = useState('All');
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE_FORM);
  const [courseFormErrors, setCourseFormErrors] = useState({});
  const [viewingCourse, setViewingCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [studentFilter, setStudentFilter] = useState('All');
  const [reviewAssignmentId, setReviewAssignmentId] = useState(null);

  const [quizForm, setQuizForm] = useState({
    title: '',
    courseTitle: INITIAL_DEMO_COURSES[0].title,
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
  });

  const [selectedMsgId, setSelectedMsgId] = useState(INITIAL_MESSAGES[0]?.id || null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => writeLS(STORAGE_KEYS.COURSES, courses), [courses]);
  useEffect(() => writeLS(STORAGE_KEYS.ASSIGNMENTS, assignments), [assignments]);
  useEffect(() => writeLS(STORAGE_KEYS.QUIZZES, quizzes), [quizzes]);
  useEffect(() => writeLS(STORAGE_KEYS.MESSAGES, messages), [messages]);
  useEffect(() => writeLS(STORAGE_KEYS.SETTINGS, settings), [settings]);

  const unreadCount = messages.filter((m) => m.unread).length;

  useEffect(() => {
    if (embedded && onUpdateBadges) {
      onUpdateBadges({ messages: unreadCount });
    }
  }, [embedded, onUpdateBadges, unreadCount]);
  const studentsList = useMemo(
    () => INITIAL_DEMO_USERS.filter((u) => u.role === 'student'),
    []
  );

  const kpis = useMemo(() => {
    const totalStudents = courses.reduce((sum, c) => sum + (c.students || 0), 0);
    const totalRevenue = courses.reduce((sum, c) => sum + (c.revenueDemo || 0), 0);
    const ratedCourses = courses.filter((c) => c.rating > 0);
    const avgRating = ratedCourses.length
      ? (ratedCourses.reduce((s, c) => s + c.rating, 0) / ratedCourses.length).toFixed(1)
      : '0.0';
    const avgCompletion = courses.length
      ? Math.round(courses.reduce((s, c) => s + (c.completionRate || 0), 0) / courses.length)
      : 0;
    return { totalStudents, totalRevenue, avgRating, avgCompletion };
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return courses.filter((c) => {
      const matchStatus = courseStatusFilter === 'All' || c.status === courseStatusFilter;
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [courses, courseStatusFilter, globalSearch]);

  const filteredStudents = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return studentsList.filter((s) => {
      const statusLabel = s.progress >= 80 ? 'Near Complete' : 'In Progress';
      const matchStatus = studentFilter === 'All' || s.status === studentFilter || statusLabel === studentFilter;
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.specialty.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [studentsList, studentFilter, globalSearch]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleStartEditCourse = (course) => {
    setEditingCourseId(course.id);
    setCourseForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      duration: course.duration,
      thumbnail: course.thumbnail,
      objectives: (course.objectives || []).join('\n'),
      status: course.status,
    });
    setCourseFormErrors({});
    setActiveTab('create');
  };

  const handleLocalThumbnail = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCourseForm((prev) => ({ ...prev, thumbnail: String(reader.result) }));
      addToast('Local thumbnail preview loaded (not uploaded externally).', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCourse = (targetStatus) => {
    const nextErr = {};
    if (courseForm.title.trim().length < 4) {
      nextErr.title = 'Enter a course title (at least 4 characters).';
    }
    if (courseForm.description.trim().length < 10) {
      nextErr.description = 'Enter a brief description (at least 10 characters).';
    }
    if (!courseForm.duration.trim()) {
      nextErr.duration = 'Specify estimated duration (e.g., 6h 30m).';
    }
    setCourseFormErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    const objectivesArr = courseForm.objectives
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (editingCourseId) {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === editingCourseId
            ? {
                ...c,
                ...courseForm,
                status: targetStatus,
                objectives: objectivesArr.length ? objectivesArr : c.objectives,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : c
        )
      );
      addToast(`Updated "${courseForm.title}" (${targetStatus}).`, 'success');
    } else {
      const created = {
        id: `dc-${Date.now()}`,
        ...courseForm,
        status: targetStatus,
        instructor: settings.displayName || 'Kaviyapriya S',
        students: 0,
        rating: 0,
        completionRate: 0,
        revenueDemo: 0,
        objectives: objectivesArr.length
          ? objectivesArr
          : ['Hands-on project workflow', 'Portfolio-ready capstone'],
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setCourses((prev) => [created, ...prev]);
      addToast(`Course saved as ${targetStatus}!`, 'success');
    }

    setEditingCourseId(null);
    setCourseForm(EMPTY_COURSE_FORM);
    setCourseFormErrors({});
    setActiveTab('courses');
  };

  const confirmDeleteCourse = () => {
    if (!deleteTarget) return;
    setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    addToast(`Deleted demo course "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  const handleGradeSubmission = (assignmentId, subId, scoreValue) => {
    setAssignments((prev) =>
      prev.map((asg) => {
        if (asg.id !== assignmentId) return asg;
        const nextSubs = asg.submissions.map((sub) =>
          sub.id === subId
            ? { ...sub, status: 'Graded', score: scoreValue || '90' }
            : sub
        );
        return {
          ...asg,
          submissions: nextSubs,
          gradedCount: nextSubs.filter((s) => s.status === 'Graded').length,
        };
      })
    );
    addToast('Sample submission marked as Graded.', 'success');
  };

  const handleSaveQuiz = (e) => {
    e.preventDefault();
    if (!quizForm.title.trim() || !quizForm.prompt.trim()) {
      addToast('Enter a quiz title and question prompt.', 'info');
      return;
    }
    const cleanOptions = quizForm.options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      addToast('Add at least two answer choices.', 'info');
      return;
    }
    const newQuiz = {
      id: `qz-${Date.now()}`,
      title: quizForm.title.trim(),
      courseTitle: quizForm.courseTitle,
      createdAt: new Date().toISOString().slice(0, 10),
      questions: [
        {
          id: `q-${Date.now()}`,
          prompt: quizForm.prompt.trim(),
          options: cleanOptions,
          correctIndex: Math.min(quizForm.correctIndex, cleanOptions.length - 1),
        },
      ],
    };
    setQuizzes((prev) => [newQuiz, ...prev]);
    setQuizForm({
      title: '',
      courseTitle: courses[0]?.title || INITIAL_DEMO_COURSES[0].title,
      prompt: '',
      options: ['', '', '', ''],
      correctIndex: 0,
    });
    addToast('Demo quiz saved to localStorage!', 'success');
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedMsgId) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === selectedMsgId
          ? {
              ...m,
              unread: false,
              time: 'Just now',
              thread: [...m.thread, { from: 'instructor', text: replyText.trim() }],
            }
          : m
      )
    );
    setReplyText('');
    addToast('Reply sent (demo inbox).', 'success');
  };

  const activeMessage = messages.find((m) => m.id === selectedMsgId) || messages[0];
  const reviewAssignment = assignments.find((a) => a.id === reviewAssignmentId);
  const maxTrend = Math.max(...ENROLLMENT_TREND.map((d) => d.students));

  const mainContent = (
    <main className={embedded ? '' : 'sn-dash-content'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: 24 } : undefined}>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Instructor Studio Overview</h1>
                  <p>Manage courses, review student work, and track engagement metrics.</p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="sn-demo-pill">
                    <FiInfo /> Sample demo metrics (localStorage)
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingCourseId(null);
                      setCourseForm(EMPTY_COURSE_FORM);
                      setActiveTab('create');
                    }}
                  >
                    <FiPlus /> Create Course
                  </Button>
                </div>
              </div>

              <div className="sn-kpi-grid">
                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Courses</span>
                    <span className="sn-kpi-icon"><FiBookOpen /></span>
                  </div>
                  <div className="sn-kpi-value">{courses.length}</div>
                  <span className="badge badge-purple" style={{ width: 'fit-content' }}>
                    {courses.filter((c) => c.status === 'Published').length} Published
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Students</span>
                    <span className="sn-kpi-icon"><FiUsers /></span>
                  </div>
                  <div className="sn-kpi-value">{kpis.totalStudents.toLocaleString()}</div>
                  <span className="badge badge-cyan" style={{ width: 'fit-content' }}>
                    +18% this month (demo)
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Revenue (Sample)</span>
                    <span className="sn-kpi-icon"><FiDollarSign /></span>
                  </div>
                  <div className="sn-kpi-value">${kpis.totalRevenue.toLocaleString()}</div>
                  <span className="badge badge-lime" style={{ width: 'fit-content' }}>
                    Sample Demo Data
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Avg Rating / Completion</span>
                    <span className="sn-kpi-icon"><FiStar /></span>
                  </div>
                  <div className="sn-kpi-value">{kpis.avgRating} ★</div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
                    {kpis.avgCompletion}% avg completion rate
                  </span>
                </div>
              </div>

              <div className="sn-grid-2">
                <section className="sn-panel">
                  <div className="sn-panel-head">
                    <h2>Student Enrollment Statistics (Demo)</h2>
                    <span className="badge badge-cyan"><FiTrendingUp /> Last 6 Months</span>
                  </div>
                  <div className="sn-bar-chart" role="img" aria-label="Monthly enrollment bar chart">
                    {ENROLLMENT_TREND.map((item) => {
                      const heightPct = Math.round((item.students / maxTrend) * 100);
                      return (
                        <div key={item.month} className="sn-bar-col">
                          <span className="sn-bar-val">{item.students}</span>
                          <div className="sn-bar-track">
                            <div
                              className="sn-bar-fill"
                              style={{ height: `${heightPct}%` }}
                              title={`${item.month}: ${item.students} demo enrollments`}
                            />
                          </div>
                          <span className="sn-bar-lbl">{item.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="sn-panel">
                  <div className="sn-panel-head">
                    <h2>Recent Activities</h2>
                  </div>
                  <div className="activity-list">
                    <div className="activity-item">
                      <span className="activity-dot" />
                      <div>
                        <div>Kumar P submitted <strong>Bouncing Ball Timing Chart</strong></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>12 min ago</div>
                      </div>
                    </div>
                    <div className="activity-item">
                      <span className="activity-dot" />
                      <div>
                        <div>14 new demo students joined <strong>2D Frame-by-Frame</strong></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2 hours ago</div>
                      </div>
                    </div>
                    <div className="activity-item">
                      <span className="activity-dot" />
                      <div>
                        <div>Quiz <strong>Kinetic Typography Basics</strong> saved locally</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Yesterday</div>
                      </div>
                    </div>
                    <div className="activity-item">
                      <span className="activity-dot" />
                      <div>
                        <div>Draft course updated: <strong>Cinematic VFX &amp; Compositing</strong></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2 days ago</div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              <section className="sn-panel">
                <div className="sn-panel-head">
                  <h2>Popular Courses</h2>
                  <button type="button" className="text-link" onClick={() => setActiveTab('courses')}>
                    Manage all courses →
                  </button>
                </div>
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Category</th>
                        <th>Students</th>
                        <th>Completion</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...courses]
                        .sort((a, b) => b.students - a.students)
                        .slice(0, 4)
                        .map((c) => (
                          <tr key={c.id}>
                            <td style={{ fontWeight: 600 }}>{c.title}</td>
                            <td>{c.category}</td>
                            <td className="mono">{c.students.toLocaleString()}</td>
                            <td style={{ minWidth: 140 }}>
                              <ProgressBar value={c.completionRate} size="sm" showPercent />
                            </td>
                            <td>
                              <span className={`sn-status ${c.status.toLowerCase()}`}>{c.status}</span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* MY COURSES */}
          {activeTab === 'courses' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>My Courses</h1>
                  <p>Manage drafts, published animation tracks, and course details.</p>
                </div>
                <div className="sn-filter-row">
                  <select
                    className="filter-select"
                    value={courseStatusFilter}
                    onChange={(e) => setCourseStatusFilter(e.target.value)}
                    aria-label="Filter courses by status"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Published">Published</option>
                    <option value="Pending">Pending</option>
                    <option value="Draft">Draft</option>
                  </select>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingCourseId(null);
                      setCourseForm(EMPTY_COURSE_FORM);
                      setActiveTab('create');
                    }}
                  >
                    <FiPlus /> New Course
                  </Button>
                </div>
              </div>

              <div className="sn-course-grid">
                {filteredCourses.map((course) => (
                  <article key={course.id} className="sn-course-item">
                    <img src={course.thumbnail} alt={course.title} />
                    <div className="sn-course-item-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="course-category-label">{course.category}</span>
                        <span className={`sn-status ${course.status.toLowerCase()}`}>{course.status}</span>
                      </div>
                      <h3 style={{ fontSize: '1.02rem' }}>{course.title}</h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{course.students.toLocaleString()} students</span>
                        <span>{course.duration}</span>
                      </div>
                      <div className="sn-table-actions" style={{ marginTop: 'auto', paddingTop: 8 }}>
                        <button type="button" className="sn-chip-btn" onClick={() => setViewingCourse(course)}>
                          <FiEye /> View
                        </button>
                        <button type="button" className="sn-chip-btn" onClick={() => handleStartEditCourse(course)}>
                          <FiEdit3 /> Edit
                        </button>
                        <button type="button" className="sn-chip-btn danger" onClick={() => setDeleteTarget(course)}>
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* CREATE / EDIT COURSE */}
          {activeTab === 'create' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>{editingCourseId ? 'Edit Course' : 'Create New Course'}</h1>
                  <p>Draft or publish a demo course stored locally in your browser.</p>
                </div>
              </div>

              <section className="sn-panel">
                <div className="sn-form-grid">
                  <div className="form-group full">
                    <label htmlFor="ic-title" className="form-label">Course Title *</label>
                    <input
                      id="ic-title"
                      className={`form-input ${courseFormErrors.title ? 'error' : ''}`}
                      placeholder="e.g., Stylized Lighting & Shaders in Blender"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm((p) => ({ ...p, title: e.target.value }))}
                    />
                    {courseFormErrors.title && <span className="field-error">{courseFormErrors.title}</span>}
                  </div>

                  <div className="form-group full">
                    <label htmlFor="ic-desc" className="form-label">Course Description *</label>
                    <textarea
                      id="ic-desc"
                      className={`notes-textarea ${courseFormErrors.description ? 'error' : ''}`}
                      style={{ minHeight: 100 }}
                      placeholder="Describe what students will animate and build..."
                      value={courseForm.description}
                      onChange={(e) => setCourseForm((p) => ({ ...p, description: e.target.value }))}
                    />
                    {courseFormErrors.description && <span className="field-error">{courseFormErrors.description}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="ic-cat" className="form-label">Category</label>
                    <select
                      id="ic-cat"
                      className="form-input"
                      value={courseForm.category}
                      onChange={(e) => setCourseForm((p) => ({ ...p, category: e.target.value }))}
                    >
                      {INITIAL_DEMO_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="ic-lvl" className="form-label">Difficulty Level</label>
                    <select
                      id="ic-lvl"
                      className="form-input"
                      value={courseForm.level}
                      onChange={(e) => setCourseForm((p) => ({ ...p, level: e.target.value }))}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="ic-dur" className="form-label">Course Duration *</label>
                    <input
                      id="ic-dur"
                      className={`form-input ${courseFormErrors.duration ? 'error' : ''}`}
                      placeholder="e.g., 7h 30m"
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm((p) => ({ ...p, duration: e.target.value }))}
                    />
                    {courseFormErrors.duration && <span className="field-error">{courseFormErrors.duration}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="ic-thumb" className="form-label">Thumbnail URL</label>
                    <input
                      id="ic-thumb"
                      className="form-input"
                      placeholder="/assets/course-3d.jpg"
                      value={courseForm.thumbnail}
                      onChange={(e) => setCourseForm((p) => ({ ...p, thumbnail: e.target.value }))}
                    />
                  </div>

                  <div className="form-group full">
                    <label htmlFor="ic-file" className="form-label">
                      Or Preview Local Thumbnail Image (no external upload)
                    </label>
                    <input id="ic-file" type="file" accept="image/*" onChange={handleLocalThumbnail} />
                    {courseForm.thumbnail && (
                      <img src={courseForm.thumbnail} alt="Course thumbnail preview" className="sn-thumb-preview" style={{ marginTop: 10 }} />
                    )}
                  </div>

                  <div className="form-group full">
                    <label htmlFor="ic-obj" className="form-label">Learning Objectives (one per line)</label>
                    <textarea
                      id="ic-obj"
                      className="notes-textarea"
                      style={{ minHeight: 90 }}
                      placeholder="Build clean keyframe curves&#10;Design glowing cel FX loops"
                      value={courseForm.objectives}
                      onChange={(e) => setCourseForm((p) => ({ ...p, objectives: e.target.value }))}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Button variant="primary" onClick={() => handleSaveCourse('Published')}>
                    <FiCheckCircle /> Publish Course
                  </Button>
                  <Button variant="secondary" onClick={() => handleSaveCourse('Draft')}>
                    <FiSave /> Save Draft
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEditingCourseId(null);
                      setCourseForm(EMPTY_COURSE_FORM);
                      setActiveTab('courses');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </section>
            </>
          )}

          {/* STUDENTS */}
          {activeTab === 'students' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Students Roster</h1>
                  <p>Track learner progress and completion across enrolled tracks.</p>
                </div>
                <select
                  className="filter-select"
                  value={studentFilter}
                  onChange={(e) => setStudentFilter(e.target.value)}
                  aria-label="Filter students"
                >
                  <option value="All">All Students</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Near Complete">Near Complete (80%+)</option>
                </select>
              </div>

              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Focus</th>
                        <th>Enrolled</th>
                        <th>Progress</th>
                        <th>Status</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.email}</div>
                          </td>
                          <td>{s.specialty}</td>
                          <td className="mono">{s.enrolledCourses}</td>
                          <td style={{ minWidth: 150 }}>
                            <ProgressBar value={s.progress} size="sm" showPercent />
                          </td>
                          <td>
                            <span className={`sn-status ${s.status.toLowerCase()}`}>{s.status}</span>
                          </td>
                          <td className="mono">{s.registeredAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* ASSIGNMENTS */}
          {activeTab === 'assignments' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Assignments</h1>
                  <p>Review and grade sample student project submissions (demo data).</p>
                </div>
              </div>

              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Assignment</th>
                        <th>Course</th>
                        <th>Submissions</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map((asg) => (
                        <tr key={asg.id}>
                          <td style={{ fontWeight: 600 }}>{asg.title}</td>
                          <td>{asg.courseTitle}</td>
                          <td className="mono">{asg.gradedCount}/{asg.submissionsCount} graded</td>
                          <td className="mono">{asg.dueDate}</td>
                          <td>
                            <span className={`sn-status ${asg.status.toLowerCase()}`}>{asg.status}</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="sn-chip-btn"
                              onClick={() => setReviewAssignmentId(asg.id)}
                            >
                              <FiEye /> Review Submissions
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* QUIZZES */}
          {activeTab === 'quizzes' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Quiz Management</h1>
                  <p>Build multiple-choice knowledge checks saved locally in your browser.</p>
                </div>
              </div>

              <div className="sn-grid-2">
                <form className="sn-panel form-stack" onSubmit={handleSaveQuiz}>
                  <h2 style={{ fontSize: '1.15rem' }}>Create Demo Quiz</h2>
                  <div className="form-group">
                    <label className="form-label" htmlFor="qz-title">Quiz Title</label>
                    <input
                      id="qz-title"
                      className="form-input"
                      placeholder="e.g., Easing Curves Mastery Check"
                      value={quizForm.title}
                      onChange={(e) => setQuizForm((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="qz-course">Course</label>
                    <select
                      id="qz-course"
                      className="form-input"
                      value={quizForm.courseTitle}
                      onChange={(e) => setQuizForm((p) => ({ ...p, courseTitle: e.target.value }))}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.title}>{c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="qz-prompt">Question Prompt</label>
                    <input
                      id="qz-prompt"
                      className="form-input"
                      placeholder="Which curve gives snappy deceleration?"
                      value={quizForm.prompt}
                      onChange={(e) => setQuizForm((p) => ({ ...p, prompt: e.target.value }))}
                    />
                  </div>
                  {quizForm.options.map((opt, idx) => (
                    <div key={idx} className="form-group">
                      <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Option {idx + 1}</span>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="correct-option"
                            checked={quizForm.correctIndex === idx}
                            onChange={() => setQuizForm((p) => ({ ...p, correctIndex: idx }))}
                          />
                          Correct Answer
                        </label>
                      </label>
                      <input
                        className="form-input"
                        placeholder={`Answer choice ${idx + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const next = [...quizForm.options];
                          next[idx] = e.target.value;
                          setQuizForm((p) => ({ ...p, options: next }));
                        }}
                      />
                    </div>
                  ))}
                  <Button type="submit" variant="primary"><FiSave /> Save Demo Quiz</Button>
                </form>

                <section className="sn-panel">
                  <h2 style={{ fontSize: '1.15rem' }}>Saved Quizzes ({quizzes.length})</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {quizzes.map((qz) => (
                      <div
                        key={qz.id}
                        style={{
                          padding: 16,
                          borderRadius: 'var(--radius-md)',
                          background: 'rgba(8, 11, 22, 0.58)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong>{qz.title}</strong>
                          <button
                            type="button"
                            className="sn-chip-btn danger"
                            onClick={() => {
                              setQuizzes((prev) => prev.filter((item) => item.id !== qz.id));
                              addToast('Demo quiz deleted.', 'info');
                            }}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>{qz.courseTitle}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {qz.questions.length} question{qz.questions.length > 1 ? 's' : ''} · Created {qz.createdAt}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* ANALYTICS */}
          {activeTab === 'analytics' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Instructor Analytics</h1>
                  <p>Visual overview of demo enrollment trends and course performance.</p>
                </div>
                <span className="sn-demo-pill"><FiInfo /> Sample demo analytics</span>
              </div>

              <div className="sn-grid-equal">
                <section className="sn-panel">
                  <h2 style={{ fontSize: '1.15rem' }}>Monthly Enrollments</h2>
                  <div className="sn-bar-chart">
                    {ENROLLMENT_TREND.map((item) => (
                      <div key={item.month} className="sn-bar-col">
                        <span className="sn-bar-val">{item.students}</span>
                        <div className="sn-bar-track">
                          <div
                            className="sn-bar-fill"
                            style={{ height: `${Math.round((item.students / maxTrend) * 100)}%` }}
                          />
                        </div>
                        <span className="sn-bar-lbl">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="sn-panel">
                  <h2 style={{ fontSize: '1.15rem' }}>Course Completion Breakdown</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {courses.slice(0, 5).map((c) => (
                      <ProgressBar
                        key={c.id}
                        value={c.completionRate}
                        label={c.title}
                        size="sm"
                      />
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* MESSAGES */}
          {activeTab === 'messages' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Student Messages</h1>
                  <p>Respond to learner questions inside the demo messaging workspace.</p>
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
                        onClick={() => {
                          setSelectedMsgId(m.id);
                          setMessages((prev) =>
                            prev.map((item) => (item.id === m.id ? { ...item, unread: false } : item))
                          );
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{m.sender}</strong>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{m.time}</span>
                        </div>
                        <span style={{ fontSize: '0.76rem', color: 'var(--accent-cyan)' }}>{m.course}</span>
                        {m.unread && <span className="badge badge-lime" style={{ width: 'fit-content' }}>Unread</span>}
                      </button>
                    ))}
                  </div>

                  {activeMessage && (
                    <div className="sn-msg-thread">
                      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 10 }}>
                        <strong>{activeMessage.sender}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{activeMessage.course}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                        {activeMessage.thread.map((bubble, i) => (
                          <div key={i} className={`sn-bubble ${bubble.from}`}>
                            {bubble.text}
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleSendReply} style={{ display: 'flex', gap: 10 }}>
                        <input
                          className="form-input"
                          placeholder="Write a demo reply..."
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
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Instructor Settings</h1>
                  <p>Update studio profile and notification preferences (saved locally).</p>
                </div>
              </div>

              <form
                className="sn-panel form-stack"
                style={{ maxWidth: 680 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  writeLS(STORAGE_KEYS.SETTINGS, settings);
                  addToast('Instructor settings saved to localStorage.', 'success');
                }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="ins-name">Display Name</label>
                  <input
                    id="ins-name"
                    className="form-input"
                    value={settings.displayName}
                    onChange={(e) => setSettings((s) => ({ ...s, displayName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ins-spec">Specialty</label>
                  <input
                    id="ins-spec"
                    className="form-input"
                    value={settings.specialty}
                    onChange={(e) => setSettings((s) => ({ ...s, specialty: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ins-bio">Bio</label>
                  <textarea
                    id="ins-bio"
                    className="notes-textarea"
                    style={{ minHeight: 96 }}
                    value={settings.bio}
                    onChange={(e) => setSettings((s) => ({ ...s, bio: e.target.value }))}
                  />
                </div>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifs}
                    onChange={(e) => setSettings((s) => ({ ...s, emailNotifs: e.target.checked }))}
                  />
                  <span>Receive student submission notifications (demo preference)</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.weeklyDigest}
                    onChange={(e) => setSettings((s) => ({ ...s, weeklyDigest: e.target.checked }))}
                  />
                  <span>Enable weekly analytics summary digest</span>
                </label>
                <div>
                  <Button type="submit" variant="lime"><FiSave /> Save Preferences</Button>
                </div>
              </form>
            </>
          )}

      {/* VIEW COURSE MODAL */}
      {viewingCourse && (
        <div className="modal-backdrop" onClick={() => setViewingCourse(null)} role="dialog" aria-modal="true">
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setViewingCourse(null)} aria-label="Close">
              <FiX />
            </button>
            <img src={viewingCourse.thumbnail} alt={viewingCourse.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
            <div style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="badge badge-purple">{viewingCourse.category}</span>
                <span className="badge badge-cyan">{viewingCourse.level}</span>
                <span className={`sn-status ${viewingCourse.status.toLowerCase()}`}>{viewingCourse.status}</span>
              </div>
              <h2>{viewingCourse.title}</h2>
              <p style={{ color: '#D1D5DB' }}>{viewingCourse.description}</p>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <span>Duration: {viewingCourse.duration}</span>
                <span>Students: {viewingCourse.students.toLocaleString()}</span>
                <span>Completion: {viewingCourse.completionRate}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)} role="dialog" aria-modal="true">
          <div className="modal-dialog" style={{ maxWidth: 460, padding: 28 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>Delete Demo Course?</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Remove <strong>{deleteTarget.title}</strong> from your local demo catalog?
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={confirmDeleteCourse}>Delete Course</Button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNMENT REVIEW MODAL */}
      {reviewAssignment && (
        <div className="modal-backdrop" onClick={() => setReviewAssignmentId(null)} role="dialog" aria-modal="true">
          <div className="modal-dialog" style={{ maxWidth: 620, padding: 26 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setReviewAssignmentId(null)} aria-label="Close">
              <FiX />
            </button>
            <h2 style={{ fontSize: '1.3rem', marginBottom: 4 }}>{reviewAssignment.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 18 }}>
              {reviewAssignment.courseTitle} · Sample Submissions
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {reviewAssignment.submissions.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(8, 11, 22, 0.65)',
                    border: '1px solid var(--border-subtle)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <strong>{sub.studentName}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Submitted {sub.submittedAt}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {sub.status === 'Graded' ? (
                      <span className="sn-status graded">Score: {sub.score}/100</span>
                    ) : (
                      <button
                        type="button"
                        className="sn-chip-btn success"
                        onClick={() => handleGradeSubmission(reviewAssignment.id, sub.id, '94')}
                      >
                        <FiCheckCircle /> Mark Graded (94)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );

  if (embedded) {
    return mainContent;
  }

  return (
    <div className={`sn-dash-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <InstructorSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'create' && activeTab !== 'create') {
            setEditingCourseId(null);
            setCourseForm(EMPTY_COURSE_FORM);
            setCourseFormErrors({});
          }
          setActiveTab(tab);
        }}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadCount={unreadCount}
        onLogout={handleLogout}
      />
      <div className="sn-dash-main">
        <InstructorNavbar
          user={{ fullName: settings.displayName }}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          unreadCount={unreadCount}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenMessages={() => setActiveTab('messages')}
        />
        {mainContent}
      </div>
    </div>
  );
}
