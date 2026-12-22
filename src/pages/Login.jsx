import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiBookOpen,
  FiVideo,
  FiShield,
  FiArrowRight,
  FiAlertCircle,
  FiInfo,
} from 'react-icons/fi';
import Button from '../components/Button';

const ROLE_CARDS = [
  {
    id: 'student',
    title: 'Student Login',
    description:
      'Access enrolled animation courses, track lesson progress, earn certificates, and manage your portfolio profile.',
    route: '/login/student',
    icon: FiBookOpen,
    accentClass: 'student',
    badge: 'Learner Portal',
  },
  {
    id: 'instructor',
    title: 'Instructor Login',
    description:
      'Create and publish animation courses, review student assignments, build quizzes, and track studio analytics.',
    route: '/login/instructor',
    icon: FiVideo,
    accentClass: 'instructor',
    badge: 'Creator Studio',
  },
  {
    id: 'admin',
    title: 'Admin Login',
    description:
      'Manage platform users, approve instructor applications, moderate courses, and oversee analytics.',
    route: '/login/admin',
    icon: FiShield,
    accentClass: 'admin',
    badge: 'Operations Console',
  },
];

export default function Login() {
  const location = useLocation();
  const accessDenied = Boolean(location.state?.accessDenied);
  const requiredRoles = location.state?.requiredRoles || [];
  const currentRole = location.state?.currentRole;

  return (
    <div className="page-shell">
      <section className="role-select-page">
        <div className="container">
          <div className="role-select-header">
            <span className="eyebrow">
              <span className="dot" /> SkillNova Access Portal
            </span>
            <h1 className="role-select-title">
              Welcome to <span className="text-gradient">SkillNova</span>
            </h1>
            <p className="role-select-subtitle">
              Select your account type to continue
            </p>
          </div>

          {accessDenied && (
            <div
              className="form-alert error"
              role="alert"
              style={{ maxWidth: 680, margin: '0 auto 28px' }}
            >
              <FiAlertCircle style={{ flexShrink: 0 }} />
              <span>
                Access denied{currentRole ? ` for ${currentRole}` : ''}. Please sign in with an{' '}
                {requiredRoles.length ? requiredRoles.join(' or ') : 'authorized'} account to
                view that dashboard.
              </span>
            </div>
          )}

          <div className="role-cards-grid">
            {ROLE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.id}
                  className={`glass-card interactive role-login-card ${card.accentClass}`}
                >
                  <div className="role-card-top">
                    <div className={`role-card-icon ${card.accentClass}`}>
                      <Icon />
                    </div>
                    <span className={`badge ${
                      card.id === 'student'
                        ? 'badge-lime'
                        : card.id === 'instructor'
                        ? 'badge-purple'
                        : 'badge-cyan'
                    }`}>
                      {card.badge}
                    </span>
                  </div>

                  <div className="role-card-body">
                    <h2>{card.title}</h2>
                    <p>{card.description}</p>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    block
                    to={card.route}
                    className={`role-card-btn ${card.accentClass}`}
                  >
                    {card.title} <FiArrowRight />
                  </Button>
                </article>
              );
            })}
          </div>

          <div className="role-select-footer">
            <div className="mock-notice" style={{ maxWidth: 640, margin: '0 auto 18px' }}>
              <FiInfo style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-cyan)' }} />
              <span>
                <strong>Phase 1 Frontend Demo:</strong> Each role has its own dedicated login
                page and validates its assigned demo account in <code>localStorage</code>.
              </span>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              New student to SkillNova?{' '}
              <Link to="/signup" className="text-link">
                Create a Student Account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
