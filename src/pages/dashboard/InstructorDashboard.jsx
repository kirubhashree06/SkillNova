import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import InstructorDashboardView from '../instructor/InstructorDashboard';

export default function InstructorDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [badges, setBadges] = useState({});

  return (
    <DashboardLayout
      role="instructor"
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      badges={badges}
      notificationCount={badges.messages || 0}
      onNotificationClick={() => setActiveTab('messages')}
    >
      <InstructorDashboardView
        embedded
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        globalSearch={searchQuery}
        onUpdateBadges={setBadges}
      />
    </DashboardLayout>
  );
}
