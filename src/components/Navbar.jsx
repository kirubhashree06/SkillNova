import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiPlay,
  FiHome,
  FiBookOpen,
  FiCompass,
  FiInfo,
  FiUser,
} from 'react-icons/fi';
import { useAuth, getDashboardRoute } from '../context/AuthContext';
import Button from './Button';

function getInitials(name = 'SN') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [aboutActive, setAboutActive] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 18);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(ratio);

      if (location.pathname === '/') {
        const aboutEl = document.getElementById('about');
        if (aboutEl) {
          const rect = aboutEl.getBoundingClientRect();
          setAboutActive(rect.top <= 160 && rect.bottom >= 140);
          return;
        }
      }
      setAboutActive(false);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleAboutClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/home') {
      const target = document.getElementById('about');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/home#about');
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const isHomeActive = location.pathname === '/' && !aboutActive;

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div
          className="navbar-scroll-progress"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />

        <div className="container navbar-inner">
          <Link to="/home" className="brand-logo" aria-label="SkillNova Home">
            <span className="brand-mark">
              <FiPlay style={{ marginLeft: 2, fontSize: '1.05rem' }} />
            </span>
            <span className="brand-name">
              Skill<span>Nova</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            <NavLink
              to="/home"
              className={({ isActive }) => `nav-link ${isActive && !aboutActive ? 'active' : ''}`}
            >
              Home
            </NavLink>
            <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Courses
            </NavLink>
            <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Explore
            </NavLink>
            <a
              href="/home#about"
              className={`nav-link ${aboutActive ? 'active' : ''}`}
              onClick={handleAboutClick}
            >
              About
            </a>
            <NavLink
              to={getDashboardRoute(currentUser?.role)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Dashboard
            </NavLink>
          </nav>

          <div className="nav-actions">
            <Button variant="primary" size="sm" to={getDashboardRoute(currentUser?.role)}>
              Open Dashboard
            </Button>
          </div>

          <button
            type="button"
            className={`mobile-menu-btn ${mobileOpen ? 'is-open' : ''}`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </header>

      <div
        className={`mobile-drawer-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <nav
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-drawer-links">
          <NavLink
            to="/home"
            className={({ isActive }) => `nav-link mobile-nav-item ${isActive && !aboutActive ? 'active' : ''}`}
          >
            <FiHome /> <span>Home</span>
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link mobile-nav-item ${isActive ? 'active' : ''}`}>
            <FiBookOpen /> <span>Courses</span>
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `nav-link mobile-nav-item ${isActive ? 'active' : ''}`}>
            <FiCompass /> <span>Explore</span>
          </NavLink>
          <a
            href="/home#about"
            className={`nav-link mobile-nav-item ${aboutActive ? 'active' : ''}`}
            onClick={handleAboutClick}
          >
            <FiInfo /> <span>About</span>
          </a>
          <NavLink to={getDashboardRoute(currentUser?.role)} className={({ isActive }) => `nav-link mobile-nav-item ${isActive ? 'active' : ''}`}>
            <FiGrid /> <span>Dashboard</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `nav-link mobile-nav-item ${isActive ? 'active' : ''}`}>
            <FiUser /> <span>Profile ({currentUser?.fullName?.split(' ')[0]})</span>
          </NavLink>
        </div>

        <div className="mobile-drawer-actions">
          <Button variant="primary" block to={getDashboardRoute(currentUser?.role)}>
            Open Dashboard
          </Button>
        </div>
      </nav>
    </>
  );
}
