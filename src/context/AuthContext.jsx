import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { COURSES, ACHIEVEMENT_DEFINITIONS } from '../data/courses';

/**
 * [PHASE 1 MOCK AUTH & PERSISTENCE LAYER]
 * All user accounts, sessions, enrollments, lesson completions, and notes
 * are stored locally in `localStorage` to simulate backend behavior.
 * In Phase 2, swap these helper functions with REST / JWT API calls while
 * keeping the same exported context interface.
 */

const STORAGE_KEYS = {
  USERS: 'skillnova_users_v1',
  SESSION: 'skillnova_session_v1',
  DATA: 'skillnova_user_data_v1',
  ACTIVE_ROLE: 'skillnova_active_role_v1',
};

const VALID_ROLES = ['student', 'instructor', 'admin'];

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  'linear-gradient(135deg, #06B6D4, #A3E635)',
  'linear-gradient(135deg, #F472B6, #8B5CF6)',
  'linear-gradient(135deg, #F59E0B, #EC4899)',
  'linear-gradient(135deg, #38BDF8, #6366F1)',
];

const DEMO_USER_ID = 'demo-student-01';
const DEMO_INSTRUCTOR_ID = 'demo-instructor-01';
const DEMO_ADMIN_ID = 'demo-admin-01';

export function getDashboardRoute(role = 'student') {
  if (role === 'instructor') return '/instructor/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/student/dashboard';
}

const DEFAULT_DEMO_USER = {
  id: DEMO_USER_ID,
  fullName: 'Aria Vance',
  email: 'demo@skillnova.io',
  role: 'student',
  passwordHash: btoa('SkillNova123'), // Demo-only obfuscation; never use in production
  specialty: '3D & Motion Graphics Artist',
  bio: 'Passionate about stylized sci-fi lighting, kinetic typography, and fluid character arcs.',
  avatarGradient: AVATAR_GRADIENTS[0],
  avatarUrl: '',
  joinedAt: '2026-09-14',
};

const DEFAULT_INSTRUCTOR_USER = {
  id: DEMO_INSTRUCTOR_ID,
  fullName: 'Maya Lin',
  email: 'instructor@skillnova.io',
  role: 'instructor',
  passwordHash: btoa('SkillNova123'),
  specialty: 'Lead 2D & Motion Director',
  bio: 'Teaching expressive frame-by-frame animation, timing charts, and studio motion craft.',
  avatarGradient: AVATAR_GRADIENTS[2],
  avatarUrl: '',
  joinedAt: '2026-06-12',
};

const DEFAULT_ADMIN_USER = {
  id: DEMO_ADMIN_ID,
  fullName: 'Alex Mercer',
  email: 'admin@skillnova.io',
  role: 'admin',
  passwordHash: btoa('SkillNova123'),
  specialty: 'Platform Operations Lead',
  bio: 'Managing SkillNova creators, course quality reviews, and platform workflows.',
  avatarGradient: AVATAR_GRADIENTS[1],
  avatarUrl: '',
  joinedAt: '2026-01-08',
};

const SEEDED_DEMO_ACCOUNTS = [
  DEFAULT_DEMO_USER,
  DEFAULT_INSTRUCTOR_USER,
  DEFAULT_ADMIN_USER,
];

const DEFAULT_DEMO_DATA = {
  enrolledCourses: ['mastering-2d-animation', '3d-stylized-motion-lab', 'interactive-ui-motion'],
  completedLessons: {
    'mastering-2d-animation': ['2d-1', '2d-2', '2d-3'],
    '3d-stylized-motion-lab': ['3d-1', '3d-2'],
    'interactive-ui-motion': ['ui-1', 'ui-2', 'ui-3', 'ui-4', 'ui-5'],
  },
  notes: {
    'mastering-2d-animation::2d-1':
      'Key takeaway: Favor fewer frames on fast arcs and cluster breakdowns near ease-in/ease-out extremes.',
  },
  activities: [
    {
      id: 'act-1',
      text: 'Completed "Performance Optimization & Reduced Motion" in Interactive UI Motion',
      time: '2 hours ago',
    },
    {
      id: 'act-2',
      text: 'Unlocked the Render Master achievement badge',
      time: '2 hours ago',
    },
    {
      id: 'act-3',
      text: 'Saved notes on Timing, Spacing & Bouncing Ball Lab',
      time: 'Yesterday',
    },
    {
      id: 'act-4',
      text: 'Enrolled in 3D Animation & Stylized Motion Lab',
      time: '3 days ago',
    },
  ],
  streakDays: 9,
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

function createEmptyUserData() {
  return {
    enrolledCourses: [],
    completedLessons: {},
    notes: {},
    activities: [
      {
        id: `act-${Date.now()}`,
        text: 'Welcome to SkillNova! Your creative studio workspace is ready.',
        time: 'Just now',
      },
    ],
    streakDays: 1,
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.USERS, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      const merged = [...stored];
      SEEDED_DEMO_ACCOUNTS.forEach((seed) => {
        const idx = merged.findIndex((u) => u.email.toLowerCase() === seed.email.toLowerCase());
        if (idx === -1) {
          merged.push(seed);
        } else if (!merged[idx].role) {
          merged[idx] = { ...merged[idx], role: seed.role };
        }
      });
      return merged;
    }
    return SEEDED_DEMO_ACCOUNTS;
  });

  const [activeRole, setActiveRole] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.ACTIVE_ROLE, 'student');
    return VALID_ROLES.includes(stored) ? stored : 'student';
  });

  const [session, setSession] = useState(() => readStorage(STORAGE_KEYS.SESSION, null));

  const [allUserData, setAllUserData] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.DATA, null);
    if (stored && typeof stored === 'object') {
      return stored;
    }
    return { [DEMO_USER_ID]: DEFAULT_DEMO_DATA };
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    if (session) {
      writeStorage(STORAGE_KEYS.SESSION, session);
    } else {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      } catch {
        // ignore
      }
    }
  }, [session]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVE_ROLE, activeRole);
  }, [activeRole]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.DATA, allUserData);
  }, [allUserData]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const currentUser = useMemo(() => {
    const roleMatch = users.find((u) => (u.role || 'student') === activeRole);
    const fallback = roleMatch || users.find((u) => u.id === DEMO_USER_ID) || users[0];
    if (!fallback) return null;
    const { passwordHash: _removed, ...safeUser } = fallback;
    return {
      ...safeUser,
      role: activeRole,
    };
  }, [activeRole, users]);

  const userData = useMemo(() => {
    if (!currentUser) return createEmptyUserData();
    return allUserData[currentUser.id] || createEmptyUserData();
  }, [allUserData, currentUser]);

  const updateCurrentUserData = useCallback(
    (updater) => {
      if (!currentUser) return;
      setAllUserData((prev) => {
        const current = prev[currentUser.id] || createEmptyUserData();
        return {
          ...prev,
          [currentUser.id]: updater(current),
        };
      });
    },
    [currentUser]
  );

  // Mock Auth Actions
  const login = useCallback(
    ({ email, password, rememberMe = false, role }) => {
      const normalized = email.trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === normalized);
      if (!matched) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      if (matched.passwordHash !== btoa(password)) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      const accountRole = matched.role || 'student';
      if (role && role !== accountRole) {
        const expectedLabel =
          accountRole.charAt(0).toUpperCase() + accountRole.slice(1);
        const demoHint =
          role === 'admin'
            ? 'admin@skillnova.io'
            : role === 'instructor'
            ? 'instructor@skillnova.io'
            : 'demo@skillnova.io';
        return {
          ok: false,
          error: `This account is registered as a ${expectedLabel}. Select ${expectedLabel} or sign in with ${demoHint}.`,
        };
      }
      setSession({
        userId: matched.id,
        role: accountRole,
        rememberMe,
        signedInAt: new Date().toISOString(),
      });
      addToast(`Welcome back, ${matched.fullName.split(' ')[0]}!`, 'success');
      return {
        ok: true,
        role: accountRole,
        redirectTo: getDashboardRoute(accountRole),
      };
    },
    [users, addToast]
  );

  const signup = useCallback(
    ({ fullName, email, password }) => {
      const normalized = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser = {
        id: `user-${Date.now()}`,
        fullName: fullName.trim(),
        email: normalized,
        role: 'student',
        passwordHash: btoa(password),
        specialty: 'Animation Explorer',
        bio: 'Learning 2D, 3D, and motion graphics craft on SkillNova.',
        avatarGradient: AVATAR_GRADIENTS[users.length % AVATAR_GRADIENTS.length],
        avatarUrl: '',
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setUsers((prev) => [...prev, newUser]);
      setAllUserData((prev) => ({
        ...prev,
        [newUser.id]: createEmptyUserData(),
      }));
      setSession({
        userId: newUser.id,
        role: 'student',
        rememberMe: true,
        signedInAt: new Date().toISOString(),
      });
      addToast(`Account created! Welcome to SkillNova, ${newUser.fullName.split(' ')[0]}.`, 'success');
      return { ok: true };
    },
    [users, addToast]
  );

  const logout = useCallback(() => {
    setSession(null);
    addToast('Signed out successfully.', 'info');
  }, [addToast]);

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUser) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                fullName: updates.fullName?.trim() || u.fullName,
                specialty: updates.specialty?.trim() ?? u.specialty,
                bio: updates.bio?.trim() ?? u.bio,
                avatarGradient: updates.avatarGradient ?? u.avatarGradient,
                avatarUrl: updates.avatarUrl ?? u.avatarUrl,
              }
            : u
        )
      );
      updateCurrentUserData((data) => ({
        ...data,
        activities: [
          {
            id: `act-${Date.now()}`,
            text: 'Updated profile details',
            time: 'Just now',
          },
          ...data.activities,
        ].slice(0, 10),
      }));
      addToast('Profile changes saved locally.', 'success');
    },
    [currentUser, updateCurrentUserData, addToast]
  );

  const isEnrolled = useCallback(
    (courseId) => Boolean(currentUser && userData.enrolledCourses.includes(courseId)),
    [currentUser, userData.enrolledCourses]
  );

  const enrollCourse = useCallback(
    (courseId) => {
      if (!currentUser) {
        addToast('Please sign in to enroll in a course.', 'info');
        return false;
      }
      const course = COURSES.find((c) => c.id === courseId);
      if (!course) return false;
      if (userData.enrolledCourses.includes(courseId)) return true;

      updateCurrentUserData((data) => ({
        ...data,
        enrolledCourses: [...data.enrolledCourses, courseId],
        activities: [
          {
            id: `act-${Date.now()}`,
            text: `Enrolled in ${course.title}`,
            time: 'Just now',
          },
          ...data.activities,
        ].slice(0, 10),
      }));
      addToast(`Enrolled in "${course.title}"!`, 'success');
      return true;
    },
    [currentUser, userData.enrolledCourses, updateCurrentUserData, addToast]
  );

  const isLessonCompleted = useCallback(
    (courseId, lessonId) =>
      Boolean(userData.completedLessons[courseId]?.includes(lessonId)),
    [userData.completedLessons]
  );

  const toggleLessonComplete = useCallback(
    (courseId, lessonId) => {
      if (!currentUser) return;
      const course = COURSES.find((c) => c.id === courseId);
      const lesson = course?.lessons.find((l) => l.id === lessonId);
      if (!course || !lesson) return;

      updateCurrentUserData((data) => {
        const currentList = data.completedLessons[courseId] || [];
        const alreadyDone = currentList.includes(lessonId);
        const updatedList = alreadyDone
          ? currentList.filter((id) => id !== lessonId)
          : [...currentList, lessonId];
        const enrolledSet = new Set(data.enrolledCourses);
        enrolledSet.add(courseId);

        const nextActivity = alreadyDone
          ? `Marked "${lesson.title}" as incomplete`
          : `Completed "${lesson.title}" in ${course.category}`;

        return {
          ...data,
          enrolledCourses: Array.from(enrolledSet),
          completedLessons: {
            ...data.completedLessons,
            [courseId]: updatedList,
          },
          activities: [
            {
              id: `act-${Date.now()}`,
              text: nextActivity,
              time: 'Just now',
            },
            ...data.activities,
          ].slice(0, 10),
        };
      });
    },
    [currentUser, updateCurrentUserData]
  );

  const getCourseProgress = useCallback(
    (courseId) => {
      const course = COURSES.find((c) => c.id === courseId);
      if (!course) return { completed: 0, total: 0, percentage: 0 };
      const total = course.lessons.length;
      const completed = (userData.completedLessons[courseId] || []).filter((id) =>
        course.lessons.some((l) => l.id === id)
      ).length;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completed, total, percentage };
    },
    [userData.completedLessons]
  );

  const saveLessonNote = useCallback(
    (courseId, lessonId, noteText) => {
      if (!currentUser) return;
      const key = `${courseId}::${lessonId}`;
      updateCurrentUserData((data) => ({
        ...data,
        notes: {
          ...data.notes,
          [key]: noteText,
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            text: 'Saved personal study notes',
            time: 'Just now',
          },
          ...data.activities,
        ].slice(0, 10),
      }));
      addToast('Lesson notes saved.', 'success');
    },
    [currentUser, updateCurrentUserData, addToast]
  );

  const getLessonNote = useCallback(
    (courseId, lessonId) => userData.notes[`${courseId}::${lessonId}`] || '',
    [userData.notes]
  );

  // Derived analytics
  const learningStats = useMemo(() => {
    const enrolledIds = userData.enrolledCourses;
    let totalCompletedLessons = 0;
    let totalLessonsInEnrolled = 0;
    let completedCoursesCount = 0;
    let estimatedHours = 0;

    enrolledIds.forEach((cid) => {
      const course = COURSES.find((c) => c.id === cid);
      if (!course) return;
      const progress = getCourseProgress(cid);
      totalCompletedLessons += progress.completed;
      totalLessonsInEnrolled += progress.total;
      if (progress.total > 0 && progress.completed === progress.total) {
        completedCoursesCount += 1;
      }
      estimatedHours += (course.hours * progress.percentage) / 100;
    });

    const overallProgress =
      totalLessonsInEnrolled > 0
        ? Math.round((totalCompletedLessons / totalLessonsInEnrolled) * 100)
        : 0;

    return {
      enrolledCount: enrolledIds.length,
      completedCoursesCount,
      totalCompletedLessons,
      overallProgress,
      totalHours: Math.round(estimatedHours * 10) / 10,
      streakDays: userData.streakDays || 1,
    };
  }, [userData.enrolledCourses, userData.streakDays, getCourseProgress]);

  const achievements = useMemo(() => {
    const hasNotes = Object.values(userData.notes || {}).some((n) => n && n.trim().length > 0);
    return ACHIEVEMENT_DEFINITIONS.map((def) => {
      let unlocked = false;
      switch (def.id) {
        case 'first-enroll':
          unlocked = learningStats.enrolledCount >= 1;
          break;
        case 'first-lesson':
          unlocked = learningStats.totalCompletedLessons >= 1;
          break;
        case 'five-lessons':
          unlocked = learningStats.totalCompletedLessons >= 5;
          break;
        case 'course-complete':
          unlocked = learningStats.completedCoursesCount >= 1;
          break;
        case 'multi-enroll':
          unlocked = learningStats.enrolledCount >= 3;
          break;
        case 'notes-writer':
          unlocked = hasNotes;
          break;
        default:
          unlocked = false;
      }
      return { ...def, unlocked };
    });
  }, [learningStats, userData.notes]);

  const switchDemoRole = useCallback(
    (nextRole, { silent = false } = {}) => {
      if (!VALID_ROLES.includes(nextRole)) return;
      setActiveRole((prev) => {
        if (prev !== nextRole && !silent) {
          const label = nextRole.charAt(0).toUpperCase() + nextRole.slice(1);
          addToast(`Switched to ${label} Dashboard.`, 'success');
        }
        return nextRole;
      });
    },
    [addToast]
  );

  const value = {
    currentUser,
    isAuthenticated: true,
    userRole: activeRole,
    enrolledCourses: userData.enrolledCourses,
    activities: userData.activities,
    notes: userData.notes,
    learningStats,
    achievements,
    avatarGradients: AVATAR_GRADIENTS,
    login,
    signup,
    logout,
    switchDemoRole,
    updateProfile,
    enrollCourse,
    isEnrolled,
    toggleLessonComplete,
    isLessonCompleted,
    getCourseProgress,
    saveLessonNote,
    getLessonNote,
    addToast,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: toast.type === 'success' ? '#A3E635' : '#06B6D4',
                boxShadow:
                  toast.type === 'success'
                    ? '0 0 10px #A3E635'
                    : '0 0 10px #06B6D4',
                flexShrink: 0,
              }}
            />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
