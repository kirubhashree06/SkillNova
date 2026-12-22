import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiInfo,
  FiArrowLeft,
  FiArrowRight,
  FiZap,
  FiAlertCircle,
  FiCheckCircle,
  FiVideo,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field, value) {
  if (field === 'email') {
    if (!value.trim()) return 'Instructor email is required.';
    if (!EMAIL_REGEX.test(value.trim())) return 'Please enter a valid email address.';
    return '';
  }
  if (field === 'password') {
    if (!value) return 'Password is required.';
    if (value.length < 6) return 'Password must be at least 6 characters.';
    return '';
  }
  return '';
}

export default function InstructorLogin() {
  const { login, addToast } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [applicationNote, setApplicationNote] = useState('');

  const validate = () => {
    const next = {};
    const emailErr = validateField('email', form.email);
    const passErr = validateField('password', form.password);
    if (emailErr) next.email = emailErr;
    if (passErr) next.password = passErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleBlur = (field) => {
    const err = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setApplicationNote('');
    if (!validate()) return;

    const result = login({
      email: form.email,
      password: form.password,
      rememberMe: form.rememberMe,
      expectedRole: 'instructor',
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate('/instructor/dashboard', { replace: true });
  };

  const handleFillDemo = () => {
    setForm({
      email: 'instructor@skillnova.io',
      password: 'SkillNova123',
      rememberMe: true,
    });
    setErrors({});
    setAuthError('');
    setApplicationNote('');
    addToast('Instructor demo credentials filled!', 'info');
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel role-visual-instructor">
          <div className="auth-visual-content">
            <span className="eyebrow">
              <FiVideo /> Instructor Studio
            </span>
            <h1>
              Teach &amp; Inspire <span className="text-gradient">Animators</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Sign in to the Instructor Studio to publish animation courses, grade
              student assignments, author quizzes, and inspect course engagement.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-motion.jpg" alt="Motion graphics instructor studio" />
            </div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Instructor Studio · Phase 1 Frontend Demo Authentication
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <Link to="/login" className="back-role-link">
              <FiArrowLeft /> Back to role selection
            </Link>

            <div className="auth-card-header">
              <span className="badge badge-purple" style={{ marginBottom: 10 }}>
                Instructor Account
              </span>
              <h2>Instructor Login</h2>
              <p>Sign in with your approved instructor credentials.</p>
            </div>

            <div className="mock-notice">
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Demo Instructor Login:</strong> Validates only Instructor accounts
                stored in <code>localStorage</code>.
              </span>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {authError && (
                <div className="form-alert error" role="alert">
                  <FiAlertCircle style={{ flexShrink: 0 }} />
                  <span>{authError}</span>
                </div>
              )}
              {applicationNote && (
                <div className="form-alert success" role="status">
                  <FiCheckCircle style={{ flexShrink: 0 }} />
                  <span>{applicationNote}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="instructor-email" className="form-label">
                  Instructor Email
                </label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input
                    id="instructor-email"
                    type="email"
                    className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                    placeholder="instructor@skillnova.io"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'instructor-email-error' : undefined}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <span id="instructor-email-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.email}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="instructor-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="instructor-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input has-icon has-toggle ${errors.password ? 'error' : ''}`}
                    placeholder="Enter instructor password"
                    value={form.password}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, password: e.target.value }));
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    onBlur={() => handleBlur('password')}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'instructor-password-error' : undefined}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && (
                  <span id="instructor-password-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.password}
                  </span>
                )}
              </div>

              <div className="form-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, rememberMe: e.target.checked }))
                    }
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setAuthError('');
                    setApplicationNote(
                      'Demo info: Instructor applications are reviewed by Admin inside the Admin Console. Use instructor@skillnova.io / SkillNova123 to preview the Instructor Studio.'
                    );
                  }}
                >
                  Apply as Instructor
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" block>
                Login as Instructor <FiArrowRight />
              </Button>
            </form>

            <div className="demo-creds-box">
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 600 }}>Demo Instructor Account</div>
                <div className="mono" style={{ fontSize: '0.75rem' }}>
                  instructor@skillnova.io · SkillNova123
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleFillDemo}>
                <FiZap /> Fill Demo
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
