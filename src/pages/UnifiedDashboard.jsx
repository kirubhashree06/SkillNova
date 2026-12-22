import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StudentDashboardContent from '../components/dashboard/StudentDashboardContent';
import InstructorDashboard from './instructor/InstructorDashboard';
import AdminDashboard from './admin/AdminDashboard';

export default function UnifiedDashboard() {
  const { userRole } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [shellBadges, setShellBadges] = useState({});

  const role = userRole || 'student';

  useEffect(() => {
    setActiveTab('overview');
    setSearchQuery('');
    setShellBadges({});
  }, [role]);

  const handleNotificationClick = () => {
    if (role === 'admin') {
      setActiveTab('notifications');
    } else {
      setActiveTab('messages');
    }
  };

  const notifCount =
    role === 'admin'
      ? shellBadges.notifications || 0
      : shellBadges.messages || 0;

  return (
    <DashboardLayout
      role={role}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      badges={shellBadges}
      notificationCount={notifCount}
      onNotificationClick={handleNotificationClick}
    >
      {role === 'student' && (
        <StudentDashboardContent
          activeTab={activeTab}
          globalSearch={searchQuery}
          onSelectTab={setActiveTab}
        />
      )}

      {role === 'instructor' && (
        <InstructorDashboard
          embedded
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          globalSearch={searchQuery}
          onUpdateBadges={setShellBadges}
        />
      )}

      {role === 'admin' && (
        <AdminDashboard
          embedded
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          globalSearch={searchQuery}
          onUpdateBadges={setShellBadges}
        />
      )}
    </DashboardLayout>
  );
}
