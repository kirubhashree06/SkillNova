import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiArrowLeft,
  FiAlertCircle,
  FiVideo,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InstructorLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '', rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Instructor email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    const result = await login({
      email: form.email,
      password: form.password,
      expectedRole: 'INSTRUCTOR',
    });
    setSubmitting(false);

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate(result.redirectTo || '/instructor/dashboard', { replace: true });
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <span className="eyebrow">
              <span className="dot" /> Instructor Studio
            </span>
            <h1>
              Lead Creative <span className="text-gradient">Animation Tracks</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Publish lessons, grade student assignments, design interactive quizzes,
              and track studio analytics inside one unified workspace.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-3d.jpg" alt="Instructor course studio preview" />
            </div>
          </div>

          <Link to="/login" className="text-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FiArrowLeft /> Back to Role Selection
          </Link>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <div className="auth-card-header">
              <span className="badge badge-purple" style={{ marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <FiVideo /> Instructor Login
              </span>
              <h2>Sign In as Instructor</h2>
              <p>Access your SkillNova instructor studio and course manager.</p>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {authError && (
                <div className="form-alert error" role="alert">
                  <FiAlertCircle style={{ flexShrink: 0 }} />
                  <span>{authError}</span>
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
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <span className="field-error auth-field-msg" role="alert">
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
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, password: e.target.value }));
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && (
                  <span className="field-error auth-field-msg" role="alert">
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
                <Link to="/login" className="text-link">
                  Switch role
                </Link>
              </div>

              <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
                {submitting ? 'Signing In...' : 'Login to Instructor Dashboard'} <FiArrowRight />
              </Button>
            </form>

            <p className="auth-footer-text">
              <Link to="/login" className="text-link">
                Back to Role Selection
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
