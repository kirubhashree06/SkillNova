/**
 * [PHASE 1 DEMO DATA]
 * Sample enrollments, growth trends, and admin notifications.
 * Clearly labeled as demo data inside the UI.
 */

export const INITIAL_ENROLLMENTS = [
  {
    id: 'enr-1',
    studentName: 'Kumar P',
    courseTitle: 'Mastering 2D Frame-by-Frame Animation',
    instructor: 'Kaviyapriya S',
    enrolledAt: '2026-12-01',
    progress: 50,
    status: 'Active',
  },
  {
    id: 'enr-2',
    studentName: 'Rohan Kulkarni',
    courseTitle: 'Interactive UI Motion & Micro-Interactions',
    instructor: 'Elena Rostova',
    enrolledAt: '2026-11-24',
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'enr-3',
    studentName: 'Chloe Bennett',
    courseTitle: 'Blender 3D Foundations: Zero to Render',
    instructor: 'David Okafor',
    enrolledAt: '2026-12-06',
    progress: 60,
    status: 'Active',
  },
  {
    id: 'enr-4',
    studentName: 'Lina Moreau',
    courseTitle: 'Kinetic Motion Graphics & Brand Films',
    instructor: 'Kaviyapriya S',
    enrolledAt: '2026-11-18',
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'enr-5',
    studentName: 'Ethan Brooks',
    courseTitle: '3D Animation & Stylized Motion Lab',
    instructor: 'David Okafor',
    enrolledAt: '2026-12-12',
    progress: 33,
    status: 'Active',
  },
  {
    id: 'enr-6',
    studentName: 'Aarav Sharma',
    courseTitle: 'Mastering 2D Frame-by-Frame Animation',
    instructor: 'Kaviyapriya S',
    enrolledAt: '2026-10-15',
    progress: 15,
    status: 'Paused',
  },
];

export const ENROLLMENT_TREND = [
  { month: 'Jul', students: 320, instructors: 4 },
  { month: 'Aug', students: 490, instructors: 6 },
  { month: 'Sep', students: 680, instructors: 7 },
  { month: 'Oct', students: 820, instructors: 9 },
  { month: 'Nov', students: 1040, instructors: 11 },
  { month: 'Dec', students: 1290, instructors: 14 },
];

export const INITIAL_ADMIN_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Pending Course Approval',
    message: '"Expressive Character Animation & Rigging" by Kaito Nakamura awaits review.',
    type: 'warning',
    time: '18 min ago',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'New Instructor Application',
    message: 'Sofia Patel submitted credentials for UI Motion Systems Architect.',
    type: 'info',
    time: '1 hour ago',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Milestone Reached (Demo)',
    message: 'Blender 3D Foundations surpassed 3,100 demo enrollments.',
    type: 'success',
    time: '5 hours ago',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'Pending Course Approval',
    message: '"After Effects Studio Workflow & Expressions" submitted by Elena Rostova.',
    type: 'warning',
    time: 'Yesterday',
    read: false,
  },
];
