import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiInfo, FiArrowRight, FiZap } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

export default function Login() {
  const { login, addToast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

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
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setForgotMessage('');
    if (!validate()) return;

    const result = login({
      email: form.email,
      password: form.password,
      rememberMe: form.rememberMe,
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const handleFillDemo = () => {
    setForm({
      email: 'demo@skillnova.io',
      password: 'SkillNova123',
      rememberMe: true,
    });
    setErrors({});
    setAuthError('');
    addToast('Demo credentials filled! Click Login to explore.', 'info');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setAuthError('');
    setForgotMessage(
      'Demo mode: Password reset emails require a backend server. Use demo@skillnova.io / SkillNova123 or create a new account.'
    );
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <span className="eyebrow">
              <span className="dot" /> Creator Access
            </span>
            <h1>
              Welcome Back to <span className="text-gradient">SkillNova</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Pick up right where you left off — your enrolled courses, lesson
              progress, personal notes, and achievement badges are waiting.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-motion.jpg" alt="Motion graphics ribbons preview" />
            </div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Phase 1 Frontend · Mock authentication backed by browser localStorage
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <div className="auth-card-header">
              <h2>Sign In</h2>
              <p>Access your personalized animation studio dashboard.</p>
            </div>

            <div className="mock-notice">
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Simulated Auth (Phase 1):</strong> Accounts are stored locally
                in your browser via <code>localStorage</code>. Real JWT authentication
                will connect in Phase 2.
              </span>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {authError && <div className="form-alert error">{authError}</div>}
              {forgotMessage && <div className="form-alert success">{forgotMessage}</div>}

              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                    placeholder="you@studio.com"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    autoComplete="email"
                  />
                </div>
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="login-password"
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
                {errors.password && <span className="field-error">{errors.password}</span>}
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
                Login to Studio <FiArrowRight />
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
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
