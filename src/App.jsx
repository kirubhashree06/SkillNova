import React, { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { AuthProvider, useAuth, getDashboardRoute } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import RoleSelection from './pages/RoleSelection';
import StudentLogin from './pages/StudentLogin';
import InstructorLogin from './pages/InstructorLogin';
import AdminLogin from './pages/AdminLogin';
import Signup from './pages/Signup';
import StudentDashboard from './pages/dashboard/StudentDashboard';
import InstructorDashboard from './pages/dashboard/InstructorDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Learning from './pages/Learning';
import Explore from './pages/Explore';
import Profile from './pages/Profile';

/** Lightweight animated background particles */
function ParticleBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const palette = [
      'rgba(139, 92, 246, 0.55)',
      'rgba(6, 182, 212, 0.5)',
      'rgba(163, 230, 53, 0.35)',
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(48, Math.max(22, Math.floor(window.innerWidth / 34)));
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      color: palette[idx % palette.length],
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15000) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - distSq / 15000) * 0.11})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    tick();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particles-canvas" aria-hidden="true" />;
}

/** Subtle mouse-follow ambient glow */
function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const handleMove = (e) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return <div ref={glowRef} className="cursor-glow" aria-hidden="true" />;
}

/** Scroll reveal + route scroll reset */
function ScrollEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, hash]);

  return null;
}

function RequireAuth({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();
  if (authLoading) {
    return (
      <div className="app-loader" role="status" aria-label="Checking session">
        <div className="loader-orbit">
          <div className="loader-ring" />
          <div className="loader-ring" />
        </div>
        <div className="loader-text">Verifying Session</div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  return children;
}

function DashboardRedirect() {
  const { isAuthenticated, authLoading, userRole } = useAuth();
  const location = useLocation();
  if (authLoading) {
    return (
      <div className="app-loader" role="status" aria-label="Loading dashboard">
        <div className="loader-orbit">
          <div className="loader-ring" />
          <div className="loader-ring" />
        </div>
        <div className="loader-text">SkillNova Studio</div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  return <Navigate to={getDashboardRoute(userRole)} replace />;
}

function RequireRole({ allowedRoles, children }) {
  const { isAuthenticated, authLoading, userRole } = useAuth();
  const location = useLocation();
  if (authLoading) {
    return (
      <div className="app-loader" role="status" aria-label="Checking session">
        <div className="loader-orbit">
          <div className="loader-ring" />
          <div className="loader-ring" />
        </div>
        <div className="loader-text">Verifying Session</div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }
  if (!allowedRoles.includes(userRole)) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search,
          accessDenied: true,
          requiredRoles: allowedRoles,
          currentRole: userRole,
        }}
        replace
      />
    );
  }
  return children;
}

function AppLayout() {
  const { pathname } = useLocation();
  const isLearningRoute = pathname.startsWith('/learning/');
  const isRoleDashboard =
    pathname === '/dashboard' ||
    pathname.startsWith('/student/') ||
    pathname.startsWith('/instructor/') ||
    pathname.startsWith('/admin/');

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {!isRoleDashboard && <ParticleBackdrop />}
      {!isRoleDashboard && <CursorGlow />}
      <ScrollEffects />
      {!isRoleDashboard && <Navbar />}
      <div id="main-content" tabIndex={-1} className="app-main-region">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<RoleSelection />} />
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/login/instructor" element={<InstructorLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:courseId" element={<CourseDetails />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route
            path="/student/dashboard"
            element={
              <RequireRole allowedRoles={['student']}>
                <StudentDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/instructor/dashboard"
            element={
              <RequireRole allowedRoles={['instructor']}>
                <InstructorDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <RequireRole allowedRoles={['admin']}>
                <AdminDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/learning/:courseId"
            element={
              <RequireAuth>
                <Learning />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {!isLearningRoute && !isRoleDashboard && <Footer />}
    </>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="app-loader" role="status" aria-label="Loading SkillNova">
        <div className="loader-orbit">
          <div className="loader-ring" />
          <div className="loader-ring" />
        </div>
        <div className="loader-text">SkillNova Studio</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
