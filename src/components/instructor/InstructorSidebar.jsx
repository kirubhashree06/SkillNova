import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlay,
  FiGrid,
  FiBookOpen,
  FiPlusCircle,
  FiUsers,
  FiClipboard,
  FiHelpCircle,
  FiBarChart2,
  FiMessageSquare,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiX,
} from 'react-icons/fi';

const MENU_ITEMS = [
  { id: 'overview', label: 'Overview', icon: FiGrid },
  { id: 'courses', label: 'My Courses', icon: FiBookOpen },
  { id: 'create', label: 'Create Course', icon: FiPlusCircle },
  { id: 'students', label: 'Students', icon: FiUsers },
  { id: 'assignments', label: 'Assignments', icon: FiClipboard },
  { id: 'quizzes', label: 'Quizzes', icon: FiHelpCircle },
  { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
  { id: 'messages', label: 'Messages', icon: FiMessageSquare },
  { id: 'settings', label: 'Settings', icon: FiSettings },
];

export default function InstructorSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadCount = 0,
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
        aria-label="Instructor Navigation"
      >
        <div className="sn-sidebar-brand">
          <Link to="/" className="sn-sidebar-brand-link" title="Back to SkillNova Home">
            <span className="sn-sidebar-logo-mark">
              <FiPlay style={{ marginLeft: 2 }} />
            </span>
            <span className="sn-hide-collapsed">
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                Skill<span className="text-gradient">Nova</span>
              </strong>
              <span className="sn-sidebar-role-tag">Instructor Studio</span>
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
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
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
                {item.id === 'messages' && unreadCount > 0 && (
                  <span className="sn-sidebar-badge sn-hide-collapsed">{unreadCount}</span>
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
