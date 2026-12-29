import React, { useEffect, useState } from 'react';
import { FiSearch, FiAlertCircle, FiCheckCircle, FiUsers } from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import Button from '../Button';

export default function AdminUsersPanel() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadUsers = async (role = roleFilter, query = search) => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.listUsers({
        role: role || undefined,
        search: query.trim() || undefined,
      });
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleStatus = async (user) => {
    setError('');
    setMessage('');
    const nextStatus = user.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const updated = await adminService.updateUserStatus(user.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      setMessage(`${user.fullName} is now ${nextStatus}.`);
    } catch (err) {
      setError(err?.message || 'Unable to update user status.');
    }
  };

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiUsers aria-hidden="true" /> User Management
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Search registered accounts, filter by role, and manage account status.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 12 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} /> <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="form-alert success" role="status" style={{ marginBottom: 12 }}>
          <FiCheckCircle style={{ flexShrink: 0 }} /> <span>{message}</span>
        </div>
      )}

      <form
        style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}
        onSubmit={(e) => {
          e.preventDefault();
          loadUsers(roleFilter, search);
        }}
      >
        <div className="input-wrap" style={{ flex: '1 1 220px' }}>
          <FiSearch className="input-icon" />
          <input
            className="form-input has-icon"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
        </div>
        <select
          className="filter-select"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            loadUsers(e.target.value, search);
          }}
          aria-label="Filter users by role"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="INSTRUCTOR">Instructor</option>
          <option value="ADMIN">Admin</option>
        </select>
        <Button type="submit" variant="secondary" size="sm">
          Apply
        </Button>
      </form>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading users...</p>
      ) : users.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No users matched the current filter.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '10px 8px' }}>Name</th>
                <th style={{ padding: '10px 8px' }}>Email</th>
                <th style={{ padding: '10px 8px' }}>Role</th>
                <th style={{ padding: '10px 8px' }}>Status</th>
                <th style={{ padding: '10px 8px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 500 }}>{user.fullName}</td>
                  <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>{user.email}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <span className="badge badge-purple">{user.role}</span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span className={`badge ${user.accountStatus === 'ACTIVE' ? 'badge-lime' : 'badge-cyan'}`}>
                      {user.accountStatus}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(user)}>
                      {user.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
