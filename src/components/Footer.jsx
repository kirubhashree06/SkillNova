import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlay,
  FiYoutube,
  FiInstagram,
  FiTwitter,
  FiGithub,
  FiLinkedin,
} from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              <span className="brand-mark">
                <FiPlay style={{ marginLeft: 2, fontSize: '1.05rem' }} />
              </span>
              <span className="brand-name">
                Skill<span>Nova</span>
              </span>
            </Link>
            <p>
              Learn. Create. Animate. A futuristic creative studio and learning
              platform built for aspiring 2D, 3D, motion graphics, and VFX artists.
            </p>
            <div className="social-links" aria-label="Social Media">
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="YouTube">
                <FiYoutube />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                <FiInstagram />
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Twitter">
                <FiTwitter />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="LinkedIn">
                <FiLinkedin />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="GitHub">
                <FiGithub />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/courses">All Courses</Link></li>
              <li><Link to="/explore">Explore Showcase</Link></li>
              <li><Link to="/dashboard">Student Dashboard</Link></li>
              <li><Link to="/profile">Creator Profile</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Disciplines</h4>
            <ul className="footer-links">
              <li><Link to="/courses?category=2D+Animation">2D Animation</Link></li>
              <li><Link to="/courses?category=3D+Animation">3D Animation</Link></li>
              <li><Link to="/courses?category=Motion+Graphics">Motion Graphics</Link></li>
              <li><Link to="/courses?category=Visual+Effects+%28VFX%29">Visual Effects (VFX)</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <ul className="footer-links">
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/#about">Why SkillNova</Link></li>
              <li><Link to="/courses?category=Blender+Basics">Blender Basics</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SkillNova Studio. All rights reserved.</span>
          <span>Phase 1 Frontend Prototype · Local mock data &amp; localStorage persistence</span>
        </div>
      </div>
    </footer>
  );
}
