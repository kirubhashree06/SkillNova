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
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field, value) {
  if (field === 'email') {
    if (!value.trim()) return 'Admin email is required.';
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

export default function AdminLogin() {
  const { login, addToast } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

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
    if (!validate()) return;

    const result = login({
      email: form.email,
      password: form.password,
      rememberMe: true,
      expectedRole: 'admin',
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate('/admin/dashboard', { replace: true });
  };

  const handleFillDemo = () => {
    setForm({
      email: 'admin@skillnova.io',
      password: 'SkillNova123',
    });
    setErrors({});
    setAuthError('');
    addToast('Admin demo credentials filled!', 'info');
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel role-visual-admin">
          <div className="auth-visual-content">
            <span className="eyebrow" style={{ borderColor: 'rgba(6, 182, 212, 0.45)', color: '#A5F3FC' }}>
              <FiShield /> Operations Console
            </span>
            <h1>
              Platform Control &amp; <span className="text-gradient">Governance</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Sign in to the Admin Console to manage users, review instructor
              applications, moderate pending courses, and monitor growth reports.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-3d.jpg" alt="SkillNova Admin Operations visual" />
            </div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Admin Console · Phase 1 Frontend Demo Authentication
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <Link to="/login" className="back-role-link">
              <FiArrowLeft /> Back to role selection
            </Link>

            <div className="auth-card-header">
              <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
                Administrator Access
              </span>
              <h2>Admin Login</h2>
              <p>Sign in with your administrator credentials to open the console.</p>
            </div>

            <div className="mock-notice">
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Demo Admin Login:</strong> Validates only Admin accounts stored in{' '}
                <code>localStorage</code>. Backend RBAC will replace this in Phase 2.
              </span>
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
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'admin-email-error' : undefined}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <span id="admin-email-error" className="field-error auth-field-msg" role="alert">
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
                    placeholder="Enter admin password"
                    value={form.password}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, password: e.target.value }));
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    onBlur={() => handleBlur('password')}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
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
                  <span id="admin-password-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.password}
                  </span>
                )}
              </div>

              <Button type="submit" variant="primary" size="lg" block>
                Login as Admin <FiArrowRight />
              </Button>
            </form>

            <div className="demo-creds-box">
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 600 }}>Demo Admin Account</div>
                <div className="mono" style={{ fontSize: '0.75rem' }}>
                  admin@skillnova.io · SkillNova123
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
