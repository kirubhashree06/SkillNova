import React, { useState } from 'react';
import { FiLock, FiEye, FiEyeOff, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { apiRequest } from '../services/api';
import Button from './Button';

export default function ChangePasswordCard() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.currentPassword) {
      setError('Current password is required.');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      setSuccess('Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err?.message || 'Unable to update password right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="glass-card dash-panel form-stack" onSubmit={handleSubmit} noValidate>
      <div className="dash-panel-header" style={{ marginBottom: 4 }}>
        <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiLock aria-hidden="true" /> Change Password
        </h2>
        <span className="badge badge-purple">Account Security</span>
      </div>

      {error && (
        <div className="form-alert error" role="alert">
          <FiAlertCircle style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="form-alert success" role="status">
          <FiCheckCircle style={{ flexShrink: 0 }} />
          <span>{success}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="cp-current" className="form-label">Current Password</label>
        <div className="input-wrap">
          <FiLock className="input-icon" />
          <input
            id="cp-current"
            type={showCurrent ? 'text' : 'password'}
            className="form-input has-icon has-toggle"
            value={form.currentPassword}
            onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
            autoComplete="current-password"
          />
          <button
            type="button"
            className="input-toggle"
            aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
            onClick={() => setShowCurrent((v) => !v)}
          >
            {showCurrent ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="cp-new" className="form-label">New Password</label>
        <div className="input-wrap">
          <FiLock className="input-icon" />
          <input
            id="cp-new"
            type={showNew ? 'text' : 'password'}
            className="form-input has-icon has-toggle"
            placeholder="At least 6 characters"
            value={form.newPassword}
            onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="input-toggle"
            aria-label={showNew ? 'Hide new password' : 'Show new password'}
            onClick={() => setShowNew((v) => !v)}
          >
            {showNew ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="cp-confirm" className="form-label">Confirm New Password</label>
        <div className="input-wrap">
          <FiLock className="input-icon" />
          <input
            id="cp-confirm"
            type="password"
            className="form-input has-icon"
            placeholder="Re-enter new password"
            value={form.confirmPassword}
            onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            autoComplete="new-password"
          />
        </div>
      </div>

      <Button type="submit" variant="primary" size="sm" disabled={submitting}>
        {submitting ? 'Updating...' : 'Update Password'}
      </Button>
    </form>
  );
}
