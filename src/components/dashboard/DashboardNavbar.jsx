import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiMenu,
  FiSearch,
  FiBell,
  FiChevronDown,
  FiUser,
  FiSettings,
  FiHome,
} from 'react-icons/fi';

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'instructor', label: 'Instructor' },
  { id: 'admin', label: 'Admin' },
];

function getInitials(name = 'SN') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

const SEARCH_PLACEHOLDERS = {
  student: 'Search courses, wishlist, messages...',
  instructor: 'Search courses, students, assignments...',
  admin: 'Search users, courses, enrollments...',
};

export default function DashboardNavbar({
  user,
  role = 'student',
  onSwitchRole,
  pageTitle = 'Overview',
  searchQuery = '',
  onSearchChange,
  notificationCount = 0,
  onNotificationClick,
  onSelectProfile,
  onSelectSettings,
  onOpenMobile,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const roleLabel =
    role === 'admin' ? 'Admin' : role === 'instructor' ? 'Instructor' : 'Student';

  return (
    <header className="lms-header">
      <div className="lms-header-left">
        <button
          type="button"
          className="lms-mobile-btn"
          onClick={onOpenMobile}
          aria-label="Open dashboard menu"
        >
          <FiMenu />
        </button>

        <div className="lms-breadcrumb">
          <span className="lms-breadcrumb-trail">
            <span>SkillNova</span>
            <span>/</span>
            <span>{roleLabel}</span>
            <span>/</span>
            <span style={{ color: 'var(--accent-cyan)' }}>{pageTitle}</span>
          </span>
          <span className="lms-breadcrumb-title">{pageTitle}</span>
        </div>

        {onSearchChange && (
          <div className="lms-header-search">
            <FiSearch />
            <input
              type="text"
              placeholder={SEARCH_PLACEHOLDERS[role] || 'Search...'}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={`Search ${roleLabel} workspace`}
            />
          </div>
        )}
      </div>

      <div className="lms-header-right">
        {/* Direct Role Switcher — Zero Login Required */}
        <div
          className="lms-role-switcher"
          role="group"
          aria-label="Switch dashboard role"
        >
          {ROLES.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`lms-role-switch-btn ${active ? 'active' : ''} ${item.id}`}
                aria-pressed={active}
                onClick={() => onSwitchRole?.(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="lms-icon-btn"
          onClick={onNotificationClick}
          aria-label="Notifications"
          title="Notifications & Messages"
        >
          <FiBell />
          {notificationCount > 0 && (
            <span className="lms-notif-badge">{notificationCount}</span>
          )}
        </button>

        <div className="lms-profile-wrap" ref={wrapRef}>
          <button
            type="button"
            className="lms-profile-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span
              className="lms-avatar"
              style={user?.avatarGradient ? { background: user.avatarGradient } : undefined}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} />
              ) : (
                getInitials(user?.fullName || 'SkillNova User')
              )}
            </span>
            <span className="lms-profile-meta">
              <strong>{user?.fullName || 'SkillNova User'}</strong>
              <span>{roleLabel}</span>
            </span>
            <FiChevronDown style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }} />
          </button>

          {menuOpen && (
            <div className="lms-dropdown" role="menu">
              <div className="lms-dropdown-head">
                <strong>{user?.fullName || 'SkillNova User'}</strong>
                <span>{user?.email || ''}</span>
                <span className={`lms-role-chip ${role}`} style={{ marginTop: 6, width: 'fit-content' }}>
                  {roleLabel} View
                </span>
              </div>

              {onSelectProfile && (
                <button
                  type="button"
                  role="menuitem"
                  className="lms-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelectProfile();
                  }}
                >
                  <FiUser /> Profile
                </button>
              )}

              {onSelectSettings && (
                <button
                  type="button"
                  role="menuitem"
                  className="lms-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelectSettings();
                  }}
                >
                  <FiSettings /> Settings
                </button>
              )}

              <Link
                to="/home"
                role="menuitem"
                className="lms-dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                <FiHome /> Public Website
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
