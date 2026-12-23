import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEdit3,
  FiSave,
  FiAward,
  FiCheckCircle,
  FiClock,
  FiBookOpen,
  FiZap,
  FiMail,
  FiCalendar,
  FiAlertCircle,
  FiX,
} from 'react-icons/fi';
import { COURSES } from '../data/courses';
import { useAuth } from '../context/AuthContext';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import ChangePasswordCard from '../components/ChangePasswordCard';

const BIO_MAX_LENGTH = 240;

function getInitials(name = 'SN') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function isValidAvatarUrl(value) {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function Profile() {
  const {
    currentUser,
    enrolledCourses,
    learningStats,
    achievements,
    avatarGradients,
    getCourseProgress,
    updateProfile,
  } = useAuth();

  const [editing, setEditing] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const [form, setForm] = useState({
    fullName: currentUser?.fullName || '',
    specialty: currentUser?.specialty || '',
    bio: currentUser?.bio || '',
    avatarGradient: currentUser?.avatarGradient || avatarGradients[0],
    avatarUrl: currentUser?.avatarUrl || '',
  });

  if (!currentUser) return null;

  const enrolledList = enrolledCourses
    .map((id) => COURSES.find((c) => c.id === id))
    .filter(Boolean);
  const completedList = enrolledList.filter(
    (c) => getCourseProgress(c.id).percentage === 100
  );

  const resetFormToUser = () => {
    setForm({
      fullName: currentUser.fullName,
      specialty: currentUser.specialty || '',
      bio: currentUser.bio || '',
      avatarGradient: currentUser.avatarGradient || avatarGradients[0],
      avatarUrl: currentUser.avatarUrl || '',
    });
    setErrors({});
    setImgError(false);
  };

  const validateProfile = () => {
    const next = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (form.specialty.trim().length > 80) {
      next.specialty = 'Keep your creative focus under 80 characters.';
    }
    if (form.bio.length > BIO_MAX_LENGTH) {
      next.bio = `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`;
    }
    if (!isValidAvatarUrl(form.avatarUrl)) {
      next.avatarUrl = 'Enter a valid http:// or https:// image URL.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleFieldChange = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (field === 'avatarUrl') setImgError(false);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (savedMessage) setSavedMessage('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validateProfile()) return;
    updateProfile(form);
    setEditing(false);
    setSavedMessage('Your profile changes have been saved locally.');
  };

  const activeAvatarUrl = editing ? form.avatarUrl : currentUser.avatarUrl;
  const activeGradient = editing ? form.avatarGradient : currentUser.avatarGradient;
  const activeName = editing ? form.fullName : currentUser.fullName;

  return (
    <div className="page-shell">
      <div className="container profile-layout">
        {/* LEFT PROFILE CARD */}
        <aside className="glass-card profile-card">
          <div className="profile-avatar-lg">
            <div
              className="profile-avatar-inner"
              style={{ background: activeGradient }}
            >
              {activeAvatarUrl && !imgError ? (
                <img
                  src={activeAvatarUrl}
                  alt={activeName}
                  onError={() => setImgError(true)}
                />
              ) : (
                getInitials(activeName)
              )}
            </div>
          </div>

          <div>
            <h1 style={{ fontSize: '1.55rem' }}>{currentUser.fullName}</h1>
            <p style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem', fontWeight: 600, marginTop: 4 }}>
              {currentUser.specialty || 'Animation Explorer'}
            </p>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.55 }}>
            {currentUser.bio}
          </p>

          <div className="profile-contact-meta">
            <div className="profile-contact-row">
              <FiMail style={{ color: 'var(--accent-purple)' }} />
              <span>{currentUser.email}</span>
            </div>
            <div className="profile-contact-row">
              <FiCalendar style={{ color: 'var(--accent-cyan)' }} />
              <span>Joined {currentUser.joinedAt}</span>
            </div>
          </div>

          <div className="profile-mini-stats">
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700 }}>
                {learningStats.enrolledCount}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Enrolled</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-lime)' }}>
                {learningStats.completedCoursesCount}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Completed</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                {learningStats.totalHours}h
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Hours</div>
            </div>
          </div>

          <Button
            variant={editing ? 'secondary' : 'primary'}
            block
            onClick={() => {
              resetFormToUser();
              setSavedMessage('');
              setEditing((prev) => !prev);
            }}
          >
            <FiEdit3 /> {editing ? 'Cancel Editing' : 'Edit Profile'}
          </Button>
        </aside>

        {/* RIGHT CONTENT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {savedMessage && !editing && (
            <div className="form-alert success profile-saved-banner" role="status">
              <FiCheckCircle style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{savedMessage}</span>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setSavedMessage('')}
                style={{ color: 'inherit', display: 'grid', placeItems: 'center' }}
              >
                <FiX />
              </button>
            </div>
          )}

          {editing && (
            <form className="glass-card dash-panel form-stack" onSubmit={handleSave} noValidate>
              <div className="dash-panel-header" style={{ marginBottom: 4 }}>
                <h2 style={{ fontSize: '1.3rem' }}>Edit Profile Information</h2>
                <span className="badge badge-cyan">Profile Editor</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  className={`form-input ${errors.fullName ? 'error' : ''}`}
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  required
                />
                {errors.fullName && (
                  <span className="field-error profile-error-inline">
                    <FiAlertCircle /> {errors.fullName}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-specialty">
                  Creative Focus / Title
                </label>
                <input
                  id="prof-specialty"
                  className={`form-input ${errors.specialty ? 'error' : ''}`}
                  placeholder="e.g., 3D Lighting Artist & Motion Designer"
                  value={form.specialty}
                  onChange={(e) => handleFieldChange('specialty', e.target.value)}
                  aria-invalid={Boolean(errors.specialty)}
                />
                {errors.specialty && (
                  <span className="field-error profile-error-inline">
                    <FiAlertCircle /> {errors.specialty}
                  </span>
                )}
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" htmlFor="prof-bio">
                    Bio
                  </label>
                  <span className="mono profile-char-count">
                    {form.bio.length}/{BIO_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="prof-bio"
                  className={`notes-textarea ${errors.bio ? 'error' : ''}`}
                  style={{ minHeight: 96 }}
                  maxLength={BIO_MAX_LENGTH + 20}
                  value={form.bio}
                  onChange={(e) => handleFieldChange('bio', e.target.value)}
                  aria-invalid={Boolean(errors.bio)}
                />
                {errors.bio && (
                  <span className="field-error profile-error-inline">
                    <FiAlertCircle /> {errors.bio}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-avatar">
                  Profile Photo URL (optional)
                </label>
                <div className="profile-url-row">
                  <input
                    id="prof-avatar"
                    type="url"
                    className={`form-input ${errors.avatarUrl ? 'error' : ''}`}
                    placeholder="https://example.com/avatar.jpg"
                    value={form.avatarUrl}
                    onChange={(e) => handleFieldChange('avatarUrl', e.target.value)}
                    aria-invalid={Boolean(errors.avatarUrl)}
                  />
                  {form.avatarUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFieldChange('avatarUrl', '')}
                    >
                      Clear
                    </Button>
                  )}
                </div>
                {errors.avatarUrl && (
                  <span className="field-error profile-error-inline">
                    <FiAlertCircle /> {errors.avatarUrl}
                  </span>
                )}
                {imgError && form.avatarUrl && !errors.avatarUrl && (
                  <span className="field-error profile-error-inline">
                    <FiAlertCircle /> Could not load preview image; showing initials fallback.
                  </span>
                )}
              </div>

              <div className="form-group">
                <span className="form-label">Avatar Gradient Theme</span>
                <div className="avatar-picker">
                  {avatarGradients.map((grad, idx) => (
                    <button
                      key={grad}
                      type="button"
                      className={`avatar-swatch ${form.avatarGradient === grad ? 'selected' : ''}`}
                      style={{ background: grad }}
                      onClick={() => handleFieldChange('avatarGradient', grad)}
                      aria-label={`Choose avatar gradient theme ${idx + 1}`}
                      aria-pressed={form.avatarGradient === grad}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button type="submit" variant="lime">
                  <FiSave /> Save Changes
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    resetFormToUser();
                    setEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* Learning Stats Panel */}
          <div className="glass-card dash-panel">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 18 }}>Learning Statistics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 20 }}>
              <div style={{ padding: 16, borderRadius: 'var(--radius-md)', background: 'rgba(8, 11, 22, 0.56)', border: '1px solid var(--border-subtle)' }}>
                <FiBookOpen style={{ color: 'var(--accent-purple)', marginBottom: 8, fontSize: '1.2rem' }} />
                <div className="stat-num" style={{ fontSize: '1.4rem' }}>{learningStats.totalCompletedLessons}</div>
                <div className="stat-label">Lessons Completed</div>
              </div>
              <div style={{ padding: 16, borderRadius: 'var(--radius-md)', background: 'rgba(8, 11, 22, 0.56)', border: '1px solid var(--border-subtle)' }}>
                <FiZap style={{ color: '#FDE047', marginBottom: 8, fontSize: '1.2rem' }} />
                <div className="stat-num" style={{ fontSize: '1.4rem' }}>{learningStats.streakDays} days</div>
                <div className="stat-label">Current Streak</div>
              </div>
              <div style={{ padding: 16, borderRadius: 'var(--radius-md)', background: 'rgba(8, 11, 22, 0.56)', border: '1px solid var(--border-subtle)' }}>
                <FiClock style={{ color: 'var(--accent-cyan)', marginBottom: 8, fontSize: '1.2rem' }} />
                <div className="stat-num" style={{ fontSize: '1.4rem' }}>{learningStats.totalHours}h</div>
                <div className="stat-label">Hours Logged</div>
              </div>
            </div>
            <ProgressBar
              value={learningStats.overallProgress}
              label="Overall Curriculum Progress"
              size="lg"
            />
          </div>

          {/* Achievements */}
          <div className="glass-card dash-panel">
            <div className="dash-panel-header">
              <h2>Achievements</h2>
              <span className="badge badge-lime">
                {achievements.filter((a) => a.unlocked).length} Unlocked
              </span>
            </div>
            <div className="badges-grid">
              {achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`achievement-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
                >
                  <div className="achievement-icon">
                    <FiAward />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{badge.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {badge.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enrolled & Completed */}
          <div className="glass-card dash-panel">
            <div className="dash-panel-header">
              <h2>Enrolled &amp; Completed Courses</h2>
              <Link to="/courses" className="text-link">
                Add more →
              </Link>
            </div>
            {enrolledList.length > 0 ? (
              enrolledList.map((course) => {
                const prog = getCourseProgress(course.id);
                return (
                  <div key={course.id} className="enrolled-row">
                    <img src={course.thumbnail} alt={course.title} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span className="course-category-label">{course.category}</span>
                        {prog.percentage === 100 && (
                          <span className="badge badge-lime">
                            <FiCheckCircle /> Done
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '0.98rem' }}>{course.title}</h3>
                      <ProgressBar value={prog.percentage} showPercent size="sm" />
                    </div>
                    <Button variant="secondary" size="sm" to={`/learning/${course.id}`}>
                      Open
                    </Button>
                  </div>
                );
              })
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                No courses enrolled yet. Visit the{' '}
                <Link to="/courses" className="text-link">
                  Courses catalog
                </Link>{' '}
                to begin.
              </p>
            )}
            {completedList.length > 0 && (
              <div style={{ marginTop: 14, fontSize: '0.84rem', color: 'var(--accent-lime)' }}>
                <FiCheckCircle style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                {completedList.length} course{completedList.length > 1 ? 's' : ''} completed at 100%
              </div>
            )}
          </div>

          <ChangePasswordCard />
        </div>
      </div>
    </div>
  );
}
