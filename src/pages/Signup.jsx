import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiInfo,
  FiArrowRight,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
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
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!form.agreeTerms) {
      next.agreeTerms = 'Please accept the Terms and Conditions to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const result = signup({
      fullName: form.fullName,
      email: form.email,
      password: form.password,
    });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="page-shell">
      <div className="auth-page">
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <span className="eyebrow">
              <span className="dot" /> Free Creator Workspace
            </span>
            <h1>
              Start Your <span className="text-gradient">Animation Journey</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Enroll in 2D, 3D, motion graphics, UI motion, Blender, and VFX tracks.
              Unlock badges and track every completed frame inside your dashboard.
            </p>
            <div className="auth-visual-art">
              <img src="/assets/course-3d.jpg" alt="3D wireframe to ceramic animation art" />
            </div>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            No credit card required · Instant local studio workspace
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="glass-card auth-card">
            <div className="auth-card-header">
              <h2>Create Account</h2>
              <p>Set up your SkillNova learner profile in seconds.</p>
            </div>

            <div className="mock-notice">
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Local Demo Account:</strong> Registration saves securely to
                your browser&apos;s <code>localStorage</code> for Phase 1 frontend testing.
              </span>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {submitError && <div className="form-alert error">{submitError}</div>}

              <div className="form-group">
                <label htmlFor="signup-name" className="form-label">
                  Full Name
                </label>
                <div className="input-wrap">
                  <FiUser className="input-icon" />
                  <input
                    id="signup-name"
                    type="text"
                    className={`form-input has-icon ${errors.fullName ? 'error' : ''}`}
                    placeholder="Aria Vance"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    autoComplete="name"
                  />
                </div>
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="signup-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input
                    id="signup-email"
                    type="email"
                    className={`form-input has-icon ${errors.email ? 'error' : ''}`}
                    placeholder="aria@studio.com"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    autoComplete="email"
                  />
                </div>
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="signup-password" className="form-label">
                  Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input has-icon has-toggle ${errors.password ? 'error' : ''}`}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    autoComplete="new-password"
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

              <div className="form-group">
                <label htmlFor="signup-confirm" className="form-label">
                  Confirm Password
                </label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-input has-icon has-toggle ${
                      errors.confirmPassword ? 'error' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    onClick={() => setShowConfirm((prev) => !prev)}
                  >
                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="field-error">{errors.confirmPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.agreeTerms}
                    onChange={(e) => handleChange('agreeTerms', e.target.checked)}
                  />
                  <span>
                    I agree to the SkillNova{' '}
                    <span style={{ color: 'var(--accent-cyan)' }}>Terms of Service</span> and{' '}
                    <span style={{ color: 'var(--accent-cyan)' }}>Privacy Policy</span>.
                  </span>
                </label>
                {errors.agreeTerms && <span className="field-error">{errors.agreeTerms}</span>}
              </div>

              <Button type="submit" variant="primary" size="lg" block>
                Create Account <FiArrowRight />
              </Button>
            </form>

            <p className="auth-footer-text">
              Already have an account?{' '}
              <Link to="/login" className="text-link">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
