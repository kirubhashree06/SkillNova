import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DashboardSidebar, { ROLE_MENUS } from './DashboardSidebar';
import DashboardNavbar from './DashboardNavbar';
import '../../styles/instructor.css';
import '../../styles/dashboard.css';

export default function DashboardLayout({
  role = 'student',
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  badges = {},
  notificationCount = 0,
  onNotificationClick,
  children,
}) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const menu = ROLE_MENUS[role] || ROLE_MENUS.student;
  const activeItem = menu.find((item) => item.id === activeTab) || menu[0];

  return (
    <div className={`lms-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <DashboardSidebar
        role={role}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        badges={badges}
        onLogout={handleLogout}
      />

      <div className="lms-main">
        <DashboardNavbar
          user={currentUser}
          role={role}
          pageTitle={activeItem?.label || 'Overview'}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          notificationCount={notificationCount}
          onNotificationClick={onNotificationClick}
          onSelectProfile={
            menu.some((i) => i.id === 'profile')
              ? () => onSelectTab('profile')
              : () => onSelectTab('settings')
          }
          onSelectSettings={() => onSelectTab('settings')}
          onOpenMobile={() => setMobileOpen(true)}
          onLogout={handleLogout}
        />

        <main className="lms-content">{children}</main>
      </div>
    </div>
  );
}
