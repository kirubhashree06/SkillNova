import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import AdminDashboardView from '../admin/AdminDashboard';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [badges, setBadges] = useState({});

  return (
    <DashboardLayout
      role="admin"
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      badges={badges}
      notificationCount={badges.notifications || 0}
      onNotificationClick={() => setActiveTab('notifications')}
    >
      <AdminDashboardView
        embedded
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        globalSearch={searchQuery}
        onUpdateBadges={setBadges}
      />
    </DashboardLayout>
  );
}
