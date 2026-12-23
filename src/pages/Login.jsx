import React from 'react';
import { Link } from 'react-router-dom';
import { FiUser, FiBookOpen, FiShield, FiArrowRight } from 'react-icons/fi';

const ROLE_OPTIONS = [
  {
    key: 'student',
    title: 'Student Login',
    description:
      'Access your enrolled animation courses, track lesson progress, submit assignments, and earn certificates.',
    path: '/login/student',
    icon: FiUser,
    accent: '#8B5CF6',
    buttonLabel: 'Continue as Student',
  },
  {
    key: 'instructor',
    title: 'Instructor Login',
    description:
      'Create and manage courses, publish lessons, review student submissions, build quizzes, and track analytics.',
    path: '/login/instructor',
    icon: FiBookOpen,
    accent: '#06B6D4',
    buttonLabel: 'Continue as Instructor',
  },
  {
    key: 'admin',
    title: 'Admin Login',
    description:
      'Manage platform users, approve courses and instructor applications, oversee enrollments, and view reports.',
    path: '/login/admin',
    icon: FiShield,
    accent: '#A3E635',
    buttonLabel: 'Continue as Admin',
  },
];

export default function Login() {
  return (
    <div className="page-shell">
      <div className="container role-portal-page">
        <div className="role-portal-header">
          <span className="eyebrow">
            <span className="dot" /> SkillNova Access Portal
          </span>
          <h1>
            Welcome to <span className="text-gradient">SkillNova</span>
          </h1>
          <p>Select your account type to continue to your dedicated sign-in page.</p>
        </div>

        <div className="role-portal-grid">
          {ROLE_OPTIONS.map((role) => {
            const Icon = role.icon;
            return (
              <Link
                key={role.key}
                to={role.path}
                className="glass-card role-portal-card"
                style={{ '--role-accent': role.accent }}
              >
                <div className="role-portal-icon">
                  <Icon />
                </div>
                <h2>{role.title}</h2>
                <p>{role.description}</p>
                <span className="role-portal-cta">
                  {role.buttonLabel} <FiArrowRight />
                </span>
              </Link>
            );
          })}
        </div>

        <p className="auth-footer-text" style={{ marginTop: 32 }}>
          New student to SkillNova?{' '}
          <Link to="/signup" className="text-link">
            Create a Student Account
          </Link>
        </p>
      </div>
    </div>
  );
}
