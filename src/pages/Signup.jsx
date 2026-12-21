import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiInfo,
  FiArrowRight,
  FiAlertCircle,
  FiCheckCircle,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: '#F87171' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#FBBF24' };
  if (score === 3) return { score: 3, label: 'Good', color: '#06B6D4' };
  return { score: 4, label: 'Strong', color: '#A3E635' };
}

function validateSignupField(field, value, form) {
  switch (field) {
    case 'fullName':
      if (!value.trim() || value.trim().length < 2) {
        return 'Please enter your full name (at least 2 characters).';
      }
      return '';
    case 'email':
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Please enter a valid email address.';
      return '';
    case 'password':
      if (!value) return 'Password is required.';
      if (value.length < 6) return 'Password must be at least 6 characters.';
      return '';
    case 'confirmPassword':
      if (!value) return 'Please confirm your password.';
      if (value !== form.password) return 'Passwords do not match.';
      return '';
    case 'agreeTerms':
      return value ? '' : 'Please accept the Terms and Conditions to continue.';
    default:
      return '';
  }
}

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

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);
  const passwordsMatch =
    Boolean(form.confirmPassword) && form.confirmPassword === form.password;

  const validate = () => {
    const next = {};
    ['fullName', 'email', 'password', 'confirmPassword', 'agreeTerms'].forEach((field) => {
      const err = validateSignupField(field, form[field], form);
      if (err) next[field] = err;
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (field === 'password' && errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
    }
  };

  const handleBlur = (field) => {
    const err = validateSignupField(field, form[field], form);
    setErrors((prev) => ({ ...prev, [field]: err }));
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

    navigate('/student/dashboard', { replace: true });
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
            Phase 1 Frontend · Instant local studio workspace (demo auth only)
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
                <strong>Local Demo Account (Phase 1):</strong> Registration stores demo
                data locally in your browser&apos;s <code>localStorage</code> for frontend
                testing only — not real production authentication.
              </span>
            </div>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div className="form-alert error" role="alert">
                  <FiAlertCircle style={{ flexShrink: 0 }} />
                  <span>{submitError}</span>
                </div>
              )}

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
                    onBlur={() => handleBlur('fullName')}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'signup-name-error' : undefined}
                    autoComplete="name"
                  />
                </div>
                {errors.fullName && (
                  <span id="signup-name-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.fullName}
                  </span>
                )}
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
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'signup-email-error' : undefined}
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <span id="signup-email-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.email}
                  </span>
                )}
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
                    onBlur={() => handleBlur('password')}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'signup-password-error' : 'signup-password-strength'}
                    autoComplete="new-password"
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
                {form.password && (
                  <div id="signup-password-strength" className="password-strength-wrap">
                    <div className="password-strength-bars">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className="password-strength-bar"
                          style={{
                            background:
                              step <= strength.score
                                ? strength.color
                                : 'rgba(255, 255, 255, 0.1)',
                          }}
                        />
                      ))}
                    </div>
                    <span className="password-strength-label" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                )}
                {errors.password && (
                  <span id="signup-password-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.password}
                  </span>
                )}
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
                    onBlur={() => handleBlur('confirmPassword')}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'signup-confirm-error' : undefined}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirm}
                    onClick={() => setShowConfirm((prev) => !prev)}
                  >
                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {passwordsMatch && !errors.confirmPassword && (
                  <span className="auth-match-msg">
                    <FiCheckCircle /> Passwords match
                  </span>
                )}
                {errors.confirmPassword && (
                  <span id="signup-confirm-error" className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.confirmPassword}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.agreeTerms}
                    onChange={(e) => handleChange('agreeTerms', e.target.checked)}
                    aria-invalid={Boolean(errors.agreeTerms)}
                  />
                  <span>
                    I agree to the SkillNova{' '}
                    <span style={{ color: 'var(--accent-cyan)' }}>Terms of Service</span> and{' '}
                    <span style={{ color: 'var(--accent-cyan)' }}>Privacy Policy</span>.
                  </span>
                </label>
                {errors.agreeTerms && (
                  <span className="field-error auth-field-msg" role="alert">
                    <FiAlertCircle /> {errors.agreeTerms}
                  </span>
                )}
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
