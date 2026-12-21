import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlay,
  FiGrid,
  FiCompass,
  FiBookOpen,
  FiAward,
  FiBarChart2,
  FiHeart,
  FiMessageSquare,
  FiUser,
  FiSettings,
  FiPlusCircle,
  FiUsers,
  FiClipboard,
  FiHelpCircle,
  FiUserCheck,
  FiTag,
  FiLayers,
  FiBell,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiHome,
} from 'react-icons/fi';

export const ROLE_MENUS = {
  student: [
    { id: 'overview', label: 'Overview', icon: FiGrid },
    { id: 'explore', label: 'Explore Courses', icon: FiCompass },
    { id: 'learning', label: 'My Learning', icon: FiBookOpen },
    { id: 'certificates', label: 'My Certificates', icon: FiAward },
    { id: 'analytics', label: 'Progress & Analytics', icon: FiBarChart2 },
    { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
    { id: 'messages', label: 'Messages', icon: FiMessageSquare },
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ],
  instructor: [
    { id: 'overview', label: 'Overview', icon: FiGrid },
    { id: 'courses', label: 'My Courses', icon: FiBookOpen },
    { id: 'create', label: 'Create Course', icon: FiPlusCircle },
    { id: 'students', label: 'Students', icon: FiUsers },
    { id: 'assignments', label: 'Assignments', icon: FiClipboard },
    { id: 'quizzes', label: 'Quizzes', icon: FiHelpCircle },
    { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
    { id: 'messages', label: 'Messages', icon: FiMessageSquare },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ],
  admin: [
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
  ],
};

const ROLE_LABELS = {
  student: 'Student Portal',
  instructor: 'Instructor Studio',
  admin: 'Admin Console',
};

export default function DashboardSidebar({
  role = 'student',
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  badges = {},
  onLogout,
}) {
  const menuItems = ROLE_MENUS[role] || ROLE_MENUS.student;

  return (
    <>
      <div
        className={`lms-sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`lms-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label={`${role} dashboard navigation`}
      >
        <div className="lms-sidebar-brand">
          <Link to="/" className="lms-brand-link" title="Back to SkillNova Home">
            <span className="lms-logo-mark">
              <FiPlay style={{ marginLeft: 2 }} />
            </span>
            <span className="lms-brand-text lms-hide-collapsed">
              <strong>
                Skill<span className="text-gradient">Nova</span>
              </strong>
              <span className={`lms-brand-role ${role}`}>
                {ROLE_LABELS[role] || 'Workspace'}
              </span>
            </span>
          </Link>

          <button
            type="button"
            className="lms-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="lms-mobile-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              style={{ display: 'inline-flex', width: 32, height: 32 }}
            >
              <FiX />
            </button>
          )}
        </div>

        <span className="lms-sidebar-section-label lms-hide-collapsed">
          Workspace
        </span>

        <nav className="lms-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const count = badges[item.id] || 0;

            return (
              <button
                key={item.id}
                type="button"
                className={`lms-nav-item ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon />
                <span className="lms-hide-collapsed">{item.label}</span>
                {count > 0 && (
                  <span className="lms-nav-badge lms-hide-collapsed">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="lms-sidebar-footer">
          <Link to="/" className="lms-nav-item" title={collapsed ? 'Public Website' : undefined}>
            <FiHome />
            <span className="lms-hide-collapsed">Public Site</span>
          </Link>
          <button
            type="button"
            className="lms-nav-item logout"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <FiLogOut />
            <span className="lms-hide-collapsed">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
