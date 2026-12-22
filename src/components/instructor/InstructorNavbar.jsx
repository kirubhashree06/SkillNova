import React from 'react';
import { FiMenu, FiSearch, FiBell, FiHome } from 'react-icons/fi';
import { Link } from 'react-router-dom';

function getInitials(name = 'IN') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function InstructorNavbar({
  user,
  searchQuery,
  onSearchChange,
  unreadCount = 0,
  onOpenMobile,
  onOpenMessages,
}) {
  return (
    <header className="sn-topbar">
      <div className="sn-topbar-left">
        <button
          type="button"
          className="sn-mobile-trigger"
          onClick={onOpenMobile}
          aria-label="Open instructor menu"
        >
          <FiMenu />
        </button>

        <div className="sn-topbar-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search courses, students, assignments..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search instructor workspace"
          />
        </div>
      </div>

      <div className="sn-topbar-right">
        <Link to="/" className="sn-icon-btn" title="Public Home Page" aria-label="Back to Home">
          <FiHome />
        </Link>

        <button
          type="button"
          className="sn-icon-btn"
          onClick={onOpenMessages}
          aria-label="View unread messages"
          title="Messages & Notifications"
        >
          <FiBell />
          {unreadCount > 0 && <span className="sn-notif-dot" />}
        </button>

        <div className="sn-topbar-profile">
          <span className="sn-topbar-avatar">{getInitials(user?.fullName || 'Kaviyapriya S')}</span>
          <div className="sn-topbar-profile-meta">
            <strong>{user?.fullName || 'Kaviyapriya S'}</strong>
            <span>Instructor · Demo</span>
          </div>
        </div>
      </div>
    </header>
  );
}
