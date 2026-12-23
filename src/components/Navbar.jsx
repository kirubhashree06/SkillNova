import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiGrid, FiPlay } from 'react-icons/fi';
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
  const { currentUser, isAuthenticated, userRole, logout } = useAuth();
  const dashboardPath = getDashboardRoute(userRole);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleAboutClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById('about');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#about');
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" aria-label="SkillNova Home">
            <span className="brand-mark">
              <FiPlay style={{ marginLeft: 2, fontSize: '1.05rem' }} />
            </span>
            <span className="brand-name">
              Skill<span>Nova</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Courses
            </NavLink>
            <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Explore
            </NavLink>
            <a href="/#about" className="nav-link" onClick={handleAboutClick}>
              About
            </a>
            {isAuthenticated && (
              <NavLink
                to={dashboardPath}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated && currentUser ? (
              <>
                <Link to="/profile" className="nav-user-pill" title="View Profile">
                  <span
                    className="nav-avatar"
                    style={{ background: currentUser.avatarGradient }}
                  >
                    {currentUser.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.fullName}
                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      getInitials(currentUser.fullName)
                    )}
                  </span>
                  <span className="nav-user-name">{currentUser.fullName.split(' ')[0]}</span>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} title="Sign Out">
                  <FiLogOut />
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" to="/login">
                  Login
                </Button>
                <Button variant="primary" size="sm" to="/signup">
                  Sign Up
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </header>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Home
        </NavLink>
        <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Courses
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Explore
        </NavLink>
        <a href="/#about" className="nav-link" onClick={handleAboutClick}>
          About
        </a>
        {isAuthenticated ? (
          <>
            <NavLink to={dashboardPath} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <FiGrid style={{ display: 'inline', marginRight: 8, verticalAlign: '-2px' }} />
              Dashboard
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Profile ({currentUser?.fullName?.split(' ')[0]})
            </NavLink>
            <div className="mobile-drawer-actions">
              <Button variant="danger" block onClick={handleLogout}>
                <FiLogOut /> Sign Out
              </Button>
            </div>
          </>
        ) : (
          <div className="mobile-drawer-actions">
            <Button variant="secondary" block to="/login">
              Login
            </Button>
            <Button variant="primary" block to="/signup">
              Sign Up Free
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
