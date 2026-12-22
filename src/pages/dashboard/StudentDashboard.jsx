import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StudentDashboardContent from '../../components/dashboard/StudentDashboardContent';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <DashboardLayout
      role="student"
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onNotificationClick={() => setActiveTab('messages')}
    >
      <StudentDashboardContent
        activeTab={activeTab}
        globalSearch={searchQuery}
        onSelectTab={setActiveTab}
      />
    </DashboardLayout>
  );
}
