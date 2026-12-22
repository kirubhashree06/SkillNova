import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers,
  FiUserCheck,
  FiAward,
  FiBookOpen,
  FiLayers,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiPlus,
  FiSave,
  FiInfo,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_DEMO_USERS } from '../../data/demoUsers';
import {
  INITIAL_DEMO_CATEGORIES,
  INITIAL_DEMO_COURSES,
} from '../../data/demoCourses';
import {
  INITIAL_ENROLLMENTS,
  ENROLLMENT_TREND,
  INITIAL_ADMIN_NOTIFICATIONS,
} from '../../data/demoEnrollments';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminNavbar from '../../components/admin/AdminNavbar';
import ProgressBar from '../../components/ProgressBar';
import Button from '../../components/Button';
import '../../styles/instructor.css';
import '../../styles/admin.css';

const STORAGE_KEYS = {
  USERS: 'skillnova_admin_users_v1',
  COURSES: 'skillnova_admin_courses_v1',
  CATEGORIES: 'skillnova_admin_categories_v1',
  ENROLLMENTS: 'skillnova_admin_enrollments_v1',
  NOTIFS: 'skillnova_admin_notifs_v1',
  SETTINGS: 'skillnova_admin_settings_v1',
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
    // ignore quota issues
  }
}

export default function AdminDashboard({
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

  const [users, setUsers] = useState(() => readLS(STORAGE_KEYS.USERS, INITIAL_DEMO_USERS));
  const [courses, setCourses] = useState(() => readLS(STORAGE_KEYS.COURSES, INITIAL_DEMO_COURSES));
  const [categories, setCategories] = useState(() => readLS(STORAGE_KEYS.CATEGORIES, INITIAL_DEMO_CATEGORIES));
  const [enrollments] = useState(() => readLS(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS));
  const [notifications, setNotifications] = useState(() => readLS(STORAGE_KEYS.NOTIFS, INITIAL_ADMIN_NOTIFICATIONS));
  const [settings, setSettings] = useState(() =>
    readLS(STORAGE_KEYS.SETTINGS, {
      adminName: currentUser?.fullName || 'Kirubhashree S',
      platformName: 'SkillNova',
      tagline: 'Learn. Create. Animate.',
      requireCourseApproval: true,
      maintenanceMode: false,
    })
  );

  // Filters & Modals
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  const [courseCatFilter, setCourseCatFilter] = useState('All');
  const [courseInstructorFilter, setCourseInstructorFilter] = useState('All');
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteCourseTarget, setDeleteCourseTarget] = useState(null);

  const [catForm, setCatForm] = useState({ name: '', description: '', accent: '#06B6D4' });
  const [editingCatId, setEditingCatId] = useState(null);

  const [enrollStatusFilter, setEnrollStatusFilter] = useState('All');
  const [notifFilter, setNotifFilter] = useState('all');

  useEffect(() => writeLS(STORAGE_KEYS.USERS, users), [users]);
  useEffect(() => writeLS(STORAGE_KEYS.COURSES, courses), [courses]);
  useEffect(() => writeLS(STORAGE_KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => writeLS(STORAGE_KEYS.NOTIFS, notifications), [notifications]);
  useEffect(() => writeLS(STORAGE_KEYS.SETTINGS, settings), [settings]);

  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);
  const instructors = useMemo(() => users.filter((u) => u.role === 'instructor'), [users]);
  const pendingCourses = useMemo(() => courses.filter((c) => c.status === 'Pending'), [courses]);
  const activeCourses = useMemo(() => courses.filter((c) => c.status === 'Published'), [courses]);
  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  useEffect(() => {
    if (embedded && onUpdateBadges) {
      onUpdateBadges({
        notifications: unreadNotifs,
        courses: pendingCourses.length,
      });
    }
  }, [embedded, onUpdateBadges, unreadNotifs, pendingCourses.length]);

  const uniqueInstructors = useMemo(
    () => Array.from(new Set(courses.map((c) => c.instructor))),
    [courses]
  );

  const filteredUsers = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return users.filter((u) => {
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      return matchRole && matchStatus && matchQuery;
    });
  }, [users, roleFilter, statusFilter, globalSearch]);

  const filteredCourses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return courses.filter((c) => {
      const matchCat = courseCatFilter === 'All' || c.category === courseCatFilter;
      const matchInst = courseInstructorFilter === 'All' || c.instructor === courseInstructorFilter;
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchCat && matchInst && matchQuery;
    });
  }, [courses, courseCatFilter, courseInstructorFilter, globalSearch]);

  const filteredEnrollments = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return enrollments.filter((enr) => {
      const matchStatus = enrollStatusFilter === 'All' || enr.status === enrollStatusFilter;
      const matchQuery =
        !q ||
        enr.studentName.toLowerCase().includes(q) ||
        enr.courseTitle.toLowerCase().includes(q) ||
        enr.instructor.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [enrollments, enrollStatusFilter, globalSearch]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
          : u
      )
    );
    addToast('Demo user status updated.', 'success');
  };

  const handleInstructorDecision = (id, status) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    addToast(`Instructor application ${status.toLowerCase()} (demo).`, status === 'Active' ? 'success' : 'info');
  };

  const handleCourseStatus = (id, status) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    addToast(`Course marked as ${status}.`, status === 'Published' ? 'success' : 'info');
  };

  const handleSaveEditedUser = (e) => {
    e.preventDefault();
    if (!editingUser || !editingUser.name.trim()) return;
    setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? editingUser : u)));
    setEditingUser(null);
    addToast('User details updated in localStorage.', 'success');
  };

  const handleSaveEditedCourse = (e) => {
    e.preventDefault();
    if (!editingCourse || !editingCourse.title.trim()) return;
    setCourses((prev) => prev.map((c) => (c.id === editingCourse.id ? editingCourse : c)));
    setEditingCourse(null);
    addToast('Course details updated in localStorage.', 'success');
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) {
      addToast('Category name is required.', 'info');
      return;
    }
    if (editingCatId) {
      setCategories((prev) =>
        prev.map((cat) => (cat.id === editingCatId ? { ...cat, ...catForm } : cat))
      );
      addToast('Category updated.', 'success');
    } else {
      setCategories((prev) => [
        ...prev,
        { id: `cat-${Date.now()}`, ...catForm },
      ]);
      addToast('Category added.', 'success');
    }
    setCatForm({ name: '', description: '', accent: '#06B6D4' });
    setEditingCatId(null);
  };

  const handleDeleteCategory = (cat) => {
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    addToast(`Deleted category "${cat.name}".`, 'info');
  };

  const maxStudents = Math.max(...ENROLLMENT_TREND.map((d) => d.students));
  const maxInstructors = Math.max(...ENROLLMENT_TREND.map((d) => d.instructors));
  const avgCompletion = courses.length
    ? Math.round(courses.reduce((s, c) => s + (c.completionRate || 0), 0) / courses.length)
    : 0;

  const mainContent = (
    <main className={embedded ? '' : 'sn-dash-content'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: 24 } : undefined}>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Admin Operations Overview</h1>
                  <p>Monitor users, instructor applications, course approvals, and demo analytics.</p>
                </div>
                <span className="sn-demo-pill"><FiInfo /> Frontend demo console (no backend auth)</span>
              </div>

              <div className="sn-kpi-grid">
                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Users</span>
                    <span className="sn-kpi-icon"><FiUsers /></span>
                  </div>
                  <div className="sn-kpi-value">{users.length}</div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {students.length} students · {instructors.length} instructors
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Courses</span>
                    <span className="sn-kpi-icon"><FiBookOpen /></span>
                  </div>
                  <div className="sn-kpi-value">{courses.length}</div>
                  <span className="badge badge-lime" style={{ width: 'fit-content' }}>
                    {activeCourses.length} Active
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Total Enrollments</span>
                    <span className="sn-kpi-icon"><FiLayers /></span>
                  </div>
                  <div className="sn-kpi-value">
                    {courses.reduce((s, c) => s + (c.students || 0), 0).toLocaleString()}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>
                    Sample platform count
                  </span>
                </div>

                <div className="sn-kpi-card">
                  <div className="sn-kpi-top">
                    <span className="sn-kpi-label">Pending Approvals</span>
                    <span className="sn-kpi-icon"><FiClock /></span>
                  </div>
                  <div className="sn-kpi-value">{pendingCourses.length}</div>
                  <span className="badge badge-purple" style={{ width: 'fit-content' }}>
                    Needs review
                  </span>
                </div>
              </div>

              <div className="sn-grid-2">
                <section className="sn-panel">
                  <div className="sn-panel-head">
                    <h2>Pending Course Approvals</h2>
                    <button type="button" className="text-link" onClick={() => setActiveTab('courses')}>
                      View all courses →
                    </button>
                  </div>
                  {pendingCourses.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      All courses have been reviewed.
                    </p>
                  ) : (
                    pendingCourses.map((course) => (
                      <div
                        key={course.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          padding: 14,
                          borderRadius: 'var(--radius-md)',
                          background: 'rgba(8, 11, 22, 0.6)',
                          border: '1px solid var(--border-subtle)',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <strong>{course.title}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {course.instructor} · {course.category}
                          </div>
                        </div>
                        <div className="sn-table-actions">
                          <button
                            type="button"
                            className="sn-chip-btn success"
                            onClick={() => handleCourseStatus(course.id, 'Published')}
                          >
                            <FiCheckCircle /> Approve
                          </button>
                          <button
                            type="button"
                            className="sn-chip-btn danger"
                            onClick={() => handleCourseStatus(course.id, 'Rejected')}
                          >
                            <FiXCircle /> Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </section>

                <section className="sn-panel">
                  <div className="sn-panel-head">
                    <h2>Platform Growth (Demo)</h2>
                  </div>
                  <div className="sn-bar-chart">
                    {ENROLLMENT_TREND.map((item) => (
                      <div key={item.month} className="sn-bar-col">
                        <span className="sn-bar-val">{item.students}</span>
                        <div className="sn-bar-track">
                          <div
                            className="sn-bar-fill secondary"
                            style={{ height: `${Math.round((item.students / maxStudents) * 100)}%` }}
                          />
                        </div>
                        <span className="sn-bar-lbl">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* USER MANAGEMENT */}
          {activeTab === 'users' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>User Management</h1>
                  <p>Search, filter, edit, or activate/deactivate demo SkillNova users.</p>
                </div>
                <div className="sn-filter-row">
                  <select className="filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                    <option value="All">All Roles</option>
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                  </select>
                  <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>User Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Registered</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td style={{ fontWeight: 600 }}>{u.name}</td>
                          <td>{u.email}</td>
                          <td style={{ textTransform: 'capitalize' }}>
                            <span className={`badge ${u.role === 'admin' ? 'badge-lime' : u.role === 'instructor' ? 'badge-purple' : 'badge-cyan'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="mono">{u.registeredAt}</td>
                          <td>
                            <span className={`sn-status ${u.status.toLowerCase()}`}>{u.status}</span>
                          </td>
                          <td>
                            <div className="sn-table-actions">
                              <button type="button" className="sn-chip-btn" onClick={() => setViewingUser(u)} aria-label="View user">
                                <FiEye />
                              </button>
                              <button type="button" className="sn-chip-btn" onClick={() => setEditingUser({ ...u })} aria-label="Edit user">
                                <FiEdit3 />
                              </button>
                              <button
                                type="button"
                                className={`sn-chip-btn ${u.status === 'Active' ? 'danger' : 'success'}`}
                                onClick={() => toggleUserStatus(u.id)}
                              >
                                {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* STUDENTS */}
          {activeTab === 'students' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Students</h1>
                  <p>Overview of learner accounts, enrollments, and progress.</p>
                </div>
              </div>
              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Specialty</th>
                        <th>Enrolled</th>
                        <th>Progress</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.email}</div>
                          </td>
                          <td>{s.specialty}</td>
                          <td className="mono">{s.enrolledCourses}</td>
                          <td style={{ minWidth: 140 }}><ProgressBar value={s.progress || 0} size="sm" /></td>
                          <td><span className={`sn-status ${s.status.toLowerCase()}`}>{s.status}</span></td>
                          <td>
                            <button type="button" className="sn-chip-btn" onClick={() => toggleUserStatus(s.id)}>
                              Toggle Status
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

          {/* INSTRUCTORS */}
          {activeTab === 'instructors' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Instructor Management</h1>
                  <p>Review teaching profiles and approve or reject demo applications.</p>
                </div>
              </div>
              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Instructor</th>
                        <th>Specialty</th>
                        <th>Courses</th>
                        <th>Students</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {instructors.map((inst) => (
                        <tr key={inst.id}>
                          <td>
                            <strong>{inst.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{inst.email}</div>
                          </td>
                          <td>{inst.specialty}</td>
                          <td className="mono">{inst.courseCount || 0}</td>
                          <td className="mono">{(inst.studentsTaught || 0).toLocaleString()}</td>
                          <td><span className={`sn-status ${inst.status.toLowerCase()}`}>{inst.status}</span></td>
                          <td>
                            <div className="sn-table-actions">
                              {inst.status === 'Pending' ? (
                                <>
                                  <button type="button" className="sn-chip-btn success" onClick={() => handleInstructorDecision(inst.id, 'Active')}>
                                    <FiCheckCircle /> Approve
                                  </button>
                                  <button type="button" className="sn-chip-btn danger" onClick={() => handleInstructorDecision(inst.id, 'Rejected')}>
                                    <FiXCircle /> Reject
                                  </button>
                                </>
                              ) : (
                                <button type="button" className="sn-chip-btn" onClick={() => setViewingUser(inst)}>
                                  <FiEye /> Details
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* COURSE MANAGEMENT */}
          {activeTab === 'courses' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Course Management</h1>
                  <p>Approve, edit, moderate, or remove courses across the SkillNova catalog.</p>
                </div>
                <div className="sn-filter-row">
                  <select className="filter-select" value={courseCatFilter} onChange={(e) => setCourseCatFilter(e.target.value)}>
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                  <select className="filter-select" value={courseInstructorFilter} onChange={(e) => setCourseInstructorFilter(e.target.value)}>
                    <option value="All">All Instructors</option>
                    {uniqueInstructors.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Category</th>
                        <th>Instructor</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCourses.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <img src={c.thumbnail} alt="" style={{ width: 52, height: 34, borderRadius: 6, objectFit: 'cover' }} />
                              <strong>{c.title}</strong>
                            </div>
                          </td>
                          <td>{c.category}</td>
                          <td>{c.instructor}</td>
                          <td>
                            <select
                              className="filter-select"
                              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                              value={c.status}
                              onChange={(e) => handleCourseStatus(c.id, e.target.value)}
                              aria-label={`Change status for ${c.title}`}
                            >
                              <option value="Published">Published</option>
                              <option value="Pending">Pending</option>
                              <option value="Draft">Draft</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td>
                            <div className="sn-table-actions">
                              {c.status === 'Pending' && (
                                <button type="button" className="sn-chip-btn success" onClick={() => handleCourseStatus(c.id, 'Published')}>
                                  Approve
                                </button>
                              )}
                              <button type="button" className="sn-chip-btn" onClick={() => setEditingCourse({ ...c })}>
                                <FiEdit3 />
                              </button>
                              <button type="button" className="sn-chip-btn danger" onClick={() => setDeleteCourseTarget(c)}>
                                <FiTrash2 />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Category Management</h1>
                  <p>Create, edit, and organize animation disciplines (demo state).</p>
                </div>
              </div>

              <form className="sn-panel" onSubmit={handleSaveCategory}>
                <div className="sn-form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="cat-name">Category Name</label>
                    <input
                      id="cat-name"
                      className="form-input"
                      placeholder="e.g., Stop Motion"
                      value={catForm.name}
                      onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="cat-accent">Accent Color</label>
                    <input
                      id="cat-accent"
                      type="color"
                      className="form-input"
                      style={{ height: 44, padding: 4 }}
                      value={catForm.accent}
                      onChange={(e) => setCatForm((p) => ({ ...p, accent: e.target.value }))}
                    />
                  </div>
                  <div className="form-group full">
                    <label className="form-label" htmlFor="cat-desc">Description</label>
                    <input
                      id="cat-desc"
                      className="form-input"
                      placeholder="Short description of this animation category..."
                      value={catForm.description}
                      onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <Button type="submit" variant="primary" size="sm">
                    <FiPlus /> {editingCatId ? 'Update Category' : 'Add Category'}
                  </Button>
                  {editingCatId && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatForm({ name: '', description: '', accent: '#06B6D4' });
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>

              <div className="sn-category-grid">
                {categories.map((cat) => (
                  <div key={cat.id} className="sn-cat-manage-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="sn-cat-color-dot" style={{ background: cat.accent }} />
                        <strong>{cat.name}</strong>
                      </div>
                      <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                        {courses.filter((c) => c.category === cat.name).length} courses
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', flex: 1 }}>
                      {cat.description || 'Animation discipline'}
                    </p>
                    <div className="sn-table-actions">
                      <button
                        type="button"
                        className="sn-chip-btn"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setCatForm({ name: cat.name, description: cat.description, accent: cat.accent });
                        }}
                      >
                        <FiEdit3 /> Edit
                      </button>
                      <button type="button" className="sn-chip-btn danger" onClick={() => handleDeleteCategory(cat)}>
                        <FiTrash2 /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ENROLLMENTS */}
          {activeTab === 'enrollments' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Enrollment Management</h1>
                  <p>Track student enrollments across courses and instructors.</p>
                </div>
                <select className="filter-select" value={enrollStatusFilter} onChange={(e) => setEnrollStatusFilter(e.target.value)}>
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Paused">Paused</option>
                </select>
              </div>
              <section className="sn-panel">
                <div className="sn-table-wrap">
                  <table className="sn-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Instructor</th>
                        <th>Enrolled Date</th>
                        <th>Progress</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnrollments.map((enr) => (
                        <tr key={enr.id}>
                          <td style={{ fontWeight: 600 }}>{enr.studentName}</td>
                          <td>{enr.courseTitle}</td>
                          <td>{enr.instructor}</td>
                          <td className="mono">{enr.enrolledAt}</td>
                          <td style={{ minWidth: 130 }}><ProgressBar value={enr.progress} size="sm" /></td>
                          <td><span className={`sn-status ${enr.status.toLowerCase()}`}>{enr.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* REPORTS & ANALYTICS */}
          {activeTab === 'reports' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Reports &amp; Analytics</h1>
                  <p>Growth trends, course popularity, and completion benchmarks.</p>
                </div>
                <span className="sn-demo-pill"><FiInfo /> Sample Demo Data</span>
              </div>

              <div className="sn-grid-equal">
                <section className="sn-panel">
                  <h2 style={{ fontSize: '1.15rem' }}>Student &amp; Instructor Growth</h2>
                  <div className="sn-growth-pair">
                    {ENROLLMENT_TREND.map((item) => (
                      <div key={item.month} className="sn-bar-col">
                        <div className="sn-growth-bars">
                          <span
                            className="sn-growth-bar students"
                            style={{ height: `${Math.round((item.students / maxStudents) * 100)}%` }}
                            title={`${item.students} students`}
                          />
                          <span
                            className="sn-growth-bar instructors"
                            style={{ height: `${Math.round((item.instructors / maxInstructors) * 100)}%` }}
                            title={`${item.instructors} instructors`}
                          />
                        </div>
                        <span className="sn-bar-lbl">{item.month}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span>● Cyan/Purple: Student Growth</span>
                    <span>● Lime: Instructor Growth</span>
                  </div>
                </section>

                <section className="sn-panel">
                  <h2 style={{ fontSize: '1.15rem' }}>Completion &amp; Popularity ({avgCompletion}% avg)</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[...courses]
                      .sort((a, b) => b.students - a.students)
                      .slice(0, 5)
                      .map((c) => (
                        <ProgressBar
                          key={c.id}
                          value={c.completionRate}
                          label={`${c.title} (${c.students.toLocaleString()} learners)`}
                          size="sm"
                        />
                      ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Admin Notifications</h1>
                  <p>Stay on top of pending course reviews and instructor applications.</p>
                </div>
                <div className="sn-filter-row">
                  <select className="filter-select" value={notifFilter} onChange={(e) => setNotifFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="unread">Unread</option>
                  </select>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                      addToast('All notifications marked as read.', 'success');
                    }}
                  >
                    Mark All Read
                  </Button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {notifications
                  .filter((n) => notifFilter === 'all' || !n.read)
                  .map((n) => (
                    <div key={n.id} className={`sn-notif-card ${n.read ? '' : 'unread'}`}>
                      <div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                          <strong>{n.title}</strong>
                          {!n.read && <span className="badge badge-lime">New</span>}
                        </div>
                        <p style={{ fontSize: '0.88rem', color: '#D1D5DB' }}>{n.message}</p>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.time}</span>
                      </div>
                      <div className="sn-table-actions">
                        {!n.read && (
                          <button
                            type="button"
                            className="sn-chip-btn success"
                            onClick={() =>
                              setNotifications((prev) =>
                                prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                              )
                            }
                          >
                            Mark Read
                          </button>
                        )}
                        <button
                          type="button"
                          className="sn-chip-btn danger"
                          onClick={() => setNotifications((prev) => prev.filter((item) => item.id !== n.id))}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <>
              <div className="sn-page-head">
                <div>
                  <h1>Platform Settings</h1>
                  <p>Configure admin profile and demo platform preferences in localStorage.</p>
                </div>
              </div>

              <form
                className="sn-panel form-stack"
                style={{ maxWidth: 680 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  writeLS(STORAGE_KEYS.SETTINGS, settings);
                  addToast('Admin platform settings saved locally.', 'success');
                }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-name">Admin Name</label>
                  <input
                    id="adm-name"
                    className="form-input"
                    value={settings.adminName}
                    onChange={(e) => setSettings((s) => ({ ...s, adminName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-platform">Platform Name</label>
                  <input
                    id="adm-platform"
                    className="form-input"
                    value={settings.platformName}
                    onChange={(e) => setSettings((s) => ({ ...s, platformName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-tagline">Tagline</label>
                  <input
                    id="adm-tagline"
                    className="form-input"
                    value={settings.tagline}
                    onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
                  />
                </div>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.requireCourseApproval}
                    onChange={(e) => setSettings((s) => ({ ...s, requireCourseApproval: e.target.checked }))}
                  />
                  <span>Require admin review before new courses go live (demo flag)</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => setSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))}
                  />
                  <span>Simulate maintenance banner flag</span>
                </label>
                <div>
                  <Button type="submit" variant="lime"><FiSave /> Save Settings</Button>
                </div>
              </form>
            </>
          )}

      {/* VIEW USER MODAL */}
      {viewingUser && (
        <div className="modal-backdrop" onClick={() => setViewingUser(null)} role="dialog" aria-modal="true">
          <div className="modal-dialog" style={{ maxWidth: 480, padding: 26 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setViewingUser(null)} aria-label="Close"><FiX /></button>
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>{viewingUser.name}</h2>
            <p style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem', marginBottom: 14 }}>{viewingUser.specialty}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem', color: '#D1D5DB' }}>
              <div>Email: <strong>{viewingUser.email}</strong></div>
              <div>Role: <strong style={{ textTransform: 'capitalize' }}>{viewingUser.role}</strong></div>
              <div>Status: <span className={`sn-status ${viewingUser.status.toLowerCase()}`}>{viewingUser.status}</span></div>
              <div>Registered: <span className="mono">{viewingUser.registeredAt}</span></div>
              {viewingUser.applicationNote && (
                <div style={{ marginTop: 8, padding: 12, borderRadius: 10, background: 'rgba(8,11,22,0.6)', fontSize: '0.84rem' }}>
                  {viewingUser.applicationNote}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="modal-backdrop" onClick={() => setEditingUser(null)} role="dialog" aria-modal="true">
          <form className="modal-dialog form-stack" style={{ maxWidth: 480, padding: 26 }} onSubmit={handleSaveEditedUser} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.3rem' }}>Edit Demo User</h2>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-input" value={editingUser.name} onChange={(e) => setEditingUser((u) => ({ ...u, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={editingUser.email} onChange={(e) => setEditingUser((u) => ({ ...u, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-input" value={editingUser.role} onChange={(e) => setEditingUser((u) => ({ ...u, role: e.target.value }))}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" size="sm" onClick={() => setEditingUser(null)}>Cancel</Button>
              <Button type="submit" variant="lime" size="sm">Save User</Button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {editingCourse && (
        <div className="modal-backdrop" onClick={() => setEditingCourse(null)} role="dialog" aria-modal="true">
          <form className="modal-dialog form-stack" style={{ maxWidth: 520, padding: 26 }} onSubmit={handleSaveEditedCourse} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.3rem' }}>Edit Course Details</h2>
            <div className="form-group">
              <label className="form-label">Course Title</label>
              <input className="form-input" value={editingCourse.title} onChange={(e) => setEditingCourse((c) => ({ ...c, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Instructor</label>
              <input className="form-input" value={editingCourse.instructor} onChange={(e) => setEditingCourse((c) => ({ ...c, instructor: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={editingCourse.status} onChange={(e) => setEditingCourse((c) => ({ ...c, status: e.target.value }))}>
                <option value="Published">Published</option>
                <option value="Pending">Pending</option>
                <option value="Draft">Draft</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" size="sm" onClick={() => setEditingCourse(null)}>Cancel</Button>
              <Button type="submit" variant="lime" size="sm">Save Course</Button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE COURSE MODAL */}
      {deleteCourseTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteCourseTarget(null)} role="dialog" aria-modal="true">
          <div className="modal-dialog" style={{ maxWidth: 450, padding: 26 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 10 }}>Delete Course?</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Permanently remove <strong>{deleteCourseTarget.title}</strong> from the demo catalog?
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" size="sm" onClick={() => setDeleteCourseTarget(null)}>Cancel</Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setCourses((prev) => prev.filter((c) => c.id !== deleteCourseTarget.id));
                  addToast(`Deleted "${deleteCourseTarget.title}".`, 'info');
                  setDeleteCourseTarget(null);
                }}
              >
                Delete
              </Button>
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
    <div className={`sn-dash-shell sn-admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadNotifications={unreadNotifs}
        pendingApprovals={pendingCourses.length}
        onLogout={handleLogout}
      />
      <div className="sn-dash-main">
        <AdminNavbar
          user={{ fullName: settings.adminName }}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          unreadCount={unreadNotifs}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenNotifications={() => setActiveTab('notifications')}
        />
        {mainContent}
      </div>
    </div>
  );
}
