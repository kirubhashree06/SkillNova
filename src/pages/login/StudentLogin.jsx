import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  FiBookOpen,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field, value) {
  if (field === 'email') {
    if (!value.trim()) return 'Student email is required.';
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

export default function StudentLogin() {
  const { login, addToast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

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
    setForgotMessage('');
    if (!validate()) return;

    const result = login({
      email: form.email,
      password: form.password,
      rememberMe: form.rememberMe,
      expectedRole: 'student',
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    const fromPath = location.state?.from;
    const isSafeStudentReturn =
      fromPath &&
      !fromPath.startsWith('/instructor/') &&
      !fromPath.startsWith('/admin/');
    navigate(isSafeStudentReturn ? fromPath : '/student/dashboard', { replace: true });
  };

  const handleFillDemo = () => {
    setForm({
      email: 'demo@skillnova.io',
      password: 'SkillNova123',
      rememberMe: true,
    });
    setErrors({});
    setAuthError('');
    setForgotMessage('');
    addToast('Student demo credentials filled!', 'info');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setAuthError('');
    setForgotMessage(
      'Demo mode: Password reset emails require a backend server. Use demo@skillnova.io / SkillNova123 or create a new student account.'
    );
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel role-visual-student">
          <div className="auth-visual-content">
            <span className="eyebrow" style={{ borderColor: 'rgba(163, 230, 53, 0.4)', color: '#D9F99D' }}>
              <FiBookOpen /> Student Portal
            </span>
            <h1>
              Learn, Create &amp; <span className="text-gradient">Animate</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Sign in to your Student workspace to resume video lessons, track
              course completion, save notes, and earn certificates.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-2d.jpg" alt="2D Animation student showcase" />
            </div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Student Portal · Phase 1 Frontend Demo Authentication
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <Link to="/login" className="back-role-link">
              <FiArrowLeft /> Back to role selection
            </Link>

            <div className="auth-card-header">
              <span className="badge badge-lime" style={{ marginBottom: 10 }}>
                Student Account
              </span>
              <h2>Student Login</h2>
              <p>Enter your student credentials to open your learning dashboard.</p>
            </div>

            <div className="mock-notice">
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Demo Student Login:</strong> Validates only Student accounts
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
              {forgotMessage && (
                <div className="form-alert success" role="status">
                  <FiCheckCircle style={{ flexShrink: 0 }} />
                  <span>{forgotMessage}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="student-email" className="form-label">
                  Student Email
                </label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input
                    id="student-email"
                    type="email"
                    className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                    placeholder="demo@skillnova.io"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'student-email-error' : undefined}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <span id="student-email-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.email}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="student-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="student-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input has-icon has-toggle ${errors.password ? 'error' : ''}`}
                    placeholder="Enter student password"
                    value={form.password}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, password: e.target.value }));
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    onBlur={() => handleBlur('password')}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'student-password-error' : undefined}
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
                  <span id="student-password-error" className="field-error auth-field-msg" role="alert">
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
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" block>
                Login as Student <FiArrowRight />
              </Button>
            </form>

            <div className="demo-creds-box">
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 600 }}>Demo Student Account</div>
                <div className="mono" style={{ fontSize: '0.75rem' }}>
                  demo@skillnova.io · SkillNova123
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleFillDemo}>
                <FiZap /> Fill Demo
              </Button>
            </div>

            <p className="auth-footer-text">
              New to SkillNova?{' '}
              <Link to="/signup" className="text-link">
                Create a Student Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
