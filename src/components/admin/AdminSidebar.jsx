import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiShield,
  FiGrid,
  FiUsers,
  FiUserCheck,
  FiAward,
  FiBookOpen,
  FiTag,
  FiLayers,
  FiBarChart2,
  FiBell,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiX,
} from 'react-icons/fi';

const ADMIN_MENU = [
  { id: 'overview', label: 'Overview', icon: FiGrid },
  { id: 'users', label: 'User Management', icon: FiUsers },
  { id: 'students', label: 'Students', icon: FiUserCheck },
  { id: 'instructors', label: 'Instructors', icon: FiAward },
  { id: 'courses', label: 'Course Management', icon: FiBookOpen },
  { id: 'categories', label: 'Categories', icon: FiTag },
  { id: 'enrollments', label: 'Enrollments', icon: FiLayers },
  { id: 'reports', label: 'Reports & Analytics', icon: FiBarChart2 },
  { id: 'notifications', label: 'Notifications', icon: FiBell },
  { id: 'settings', label: 'Settings', icon: FiSettings },
];

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadNotifications = 0,
  pendingApprovals = 0,
  onLogout,
}) {
  return (
    <>
      <div
        className={`sn-sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        className={`sn-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Admin Navigation"
      >
        <div className="sn-sidebar-brand">
          <Link to="/" className="sn-sidebar-brand-link" title="Back to SkillNova Home">
            <span className="sn-sidebar-logo-mark">
              <FiShield />
            </span>
            <span className="sn-hide-collapsed">
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                Skill<span className="text-gradient">Nova</span>
              </strong>
              <span className="sn-sidebar-role-tag">Admin Console</span>
            </span>
          </Link>

          <button
            type="button"
            className="sn-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="sn-mobile-trigger"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              style={{ display: 'inline-flex', width: 32, height: 32 }}
            >
              <FiX />
            </button>
          )}
        </div>

        <nav className="sn-sidebar-nav">
          {ADMIN_MENU.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'notifications'
                ? unreadNotifications
                : item.id === 'courses'
                ? pendingApprovals
                : 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`sn-sidebar-item ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon />
                <span className="sn-hide-collapsed">{item.label}</span>
                {badgeCount > 0 && (
                  <span className="sn-sidebar-badge sn-hide-collapsed">{badgeCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sn-sidebar-footer">
          <button
            type="button"
            className="sn-sidebar-item logout"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <FiLogOut />
            <span className="sn-hide-collapsed">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
