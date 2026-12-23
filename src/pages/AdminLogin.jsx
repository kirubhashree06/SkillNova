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
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'Admin email address is required.';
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
      expectedRole: 'ADMIN',
    });
    setSubmitting(false);

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate(result.redirectTo || '/admin/dashboard', { replace: true });
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <span className="eyebrow">
              <span className="dot" /> Administration Console
            </span>
            <h1>
              Manage <span className="text-gradient">SkillNova Operations</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Review instructor applications, approve courses, manage platform users,
              and monitor system-wide analytics securely.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-2d.jpg" alt="SkillNova platform administration preview" />
            </div>
          </div>

          <Link to="/login" className="text-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FiArrowLeft /> Back to Role Selection
          </Link>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <div className="auth-card-header">
              <span className="badge badge-cyan" style={{ marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <FiShield /> Admin Login
              </span>
              <h2>Sign In as Admin</h2>
              <p>Restricted access. Authenticate with an authorized Admin account.</p>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {authError && (
                <div className="form-alert error" role="alert">
                  <FiAlertCircle style={{ flexShrink: 0 }} />
                  <span>{authError}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="admin-email" className="form-label">
                  Admin Email
                </label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input
                    id="admin-email"
                    type="email"
                    className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                    placeholder="admin@skillnova.io"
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
                <label htmlFor="admin-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="admin-password"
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

              <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
                {submitting ? 'Signing In...' : 'Login to Admin Console'} <FiArrowRight />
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
