import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { COURSES, ACHIEVEMENT_DEFINITIONS } from '../data/courses';
import { authService } from '../services/authService';
import { refreshAccessToken, setAccessToken } from '../services/api';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  'linear-gradient(135deg, #06B6D4, #A3E635)',
  'linear-gradient(135deg, #F472B6, #8B5CF6)',
  'linear-gradient(135deg, #F59E0B, #EC4899)',
  'linear-gradient(135deg, #38BDF8, #6366F1)',
];

export function getDashboardRoute(role = 'student') {
  const normalized = String(role || 'student').toLowerCase();
  if (normalized === 'instructor') return '/instructor/dashboard';
  if (normalized === 'admin') return '/admin/dashboard';
  return '/student/dashboard';
}

function normalizeUser(apiUser) {
  if (!apiUser) return null;
  const role = String(apiUser.role || 'STUDENT').toLowerCase();
  const gradientIdx = Math.abs(Number(apiUser.id || 0)) % AVATAR_GRADIENTS.length;
  return {
    id: apiUser.id,
    fullName: apiUser.fullName,
    email: apiUser.email,
    phone: apiUser.phone || '',
    role,
    specialty: apiUser.specialization || (
      role === 'admin'
        ? 'Platform Operations Lead'
        : role === 'instructor'
          ? 'Animation Instructor'
          : 'Animation Explorer'
    ),
    bio: apiUser.bio || '',
    avatarGradient: AVATAR_GRADIENTS[gradientIdx],
    avatarUrl: apiUser.profileImage || '',
    streakDays: apiUser.streakDays || 1,
    accountStatus: apiUser.accountStatus || 'ACTIVE',
    joinedAt: apiUser.createdAt ? String(apiUser.createdAt).slice(0, 10) : '',
  };
}

function createEmptyUserData(streakDays = 1) {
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
    streakDays,
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [allUserData, setAllUserData] = useState({});
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  // Restore authenticated session from HttpOnly refresh-token cookie on load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const refreshed = await refreshAccessToken();
        if (active && refreshed?.user) {
          setCurrentUser(normalizeUser(refreshed.user));
        }
      } catch {
        setAccessToken(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const userData = useMemo(() => {
    if (!currentUser) return createEmptyUserData();
    return allUserData[currentUser.id] || createEmptyUserData(currentUser.streakDays || 1);
  }, [allUserData, currentUser]);

  const updateCurrentUserData = useCallback(
    (updater) => {
      if (!currentUser) return;
      setAllUserData((prev) => {
        const current = prev[currentUser.id] || createEmptyUserData(currentUser.streakDays || 1);
        return {
          ...prev,
          [currentUser.id]: updater(current),
        };
      });
    },
    [currentUser]
  );

  // Real Spring Boot JWT Authentication
  const login = useCallback(
    async ({ email, password, expectedRole }) => {
      try {
        const data = await authService.login({
          email: email.trim(),
          password,
          expectedRole,
        });
        const user = normalizeUser(data?.user);
        if (!user) {
          return { ok: false, error: 'Authentication failed. Please try again.' };
        }
        if (expectedRole && user.role !== expectedRole.toLowerCase()) {
          await authService.logout();
          setCurrentUser(null);
          return {
            ok: false,
            error: `This account is registered as ${user.role}, not ${expectedRole}. Please use the ${user.role} Login page.`,
          };
        }
        setCurrentUser(user);
        addToast(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
        return {
          ok: true,
          user,
          role: user.role,
          redirectTo: getDashboardRoute(user.role),
        };
      } catch (err) {
        return {
          ok: false,
          error: err?.message || 'Unable to sign in. Please check your credentials.',
        };
      }
    },
    [addToast]
  );

  // Real Spring Boot Registration (MySQL-backed, assigns STUDENT role)
  const signup = useCallback(
    async ({ fullName, email, password }) => {
      try {
        const data = await authService.register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });
        const user = normalizeUser(data?.user);
        if (!user) {
          return { ok: false, error: 'Registration failed. Please try again.' };
        }
        setCurrentUser(user);
        addToast(`Account created! Welcome to SkillNova, ${user.fullName.split(' ')[0]}.`, 'success');
        return {
          ok: true,
          user,
          role: user.role,
          redirectTo: getDashboardRoute(user.role),
        };
      } catch (err) {
        return {
          ok: false,
          error: err?.message || 'Unable to create account. Please try again.',
        };
      }
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setCurrentUser(null);
      addToast('Signed out successfully.', 'info');
    }
  }, [addToast]);

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUser) return;
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              fullName: updates.fullName?.trim() || prev.fullName,
              specialty: updates.specialty?.trim() ?? prev.specialty,
              bio: updates.bio?.trim() ?? prev.bio,
              avatarGradient: updates.avatarGradient ?? prev.avatarGradient,
              avatarUrl: updates.avatarUrl ?? prev.avatarUrl,
            }
          : prev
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
      addToast('Profile updated.', 'success');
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
      streakDays: currentUser?.streakDays || userData.streakDays || 1,
    };
  }, [userData.enrolledCourses, userData.streakDays, currentUser?.streakDays, getCourseProgress]);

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

  const value = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    authLoading,
    userRole: currentUser?.role || 'student',
    enrolledCourses: userData.enrolledCourses,
    activities: userData.activities,
    notes: userData.notes,
    learningStats,
    achievements,
    avatarGradients: AVATAR_GRADIENTS,
    login,
    signup,
    logout,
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
