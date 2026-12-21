import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiClock,
  FiBookOpen,
  FiStar,
  FiArrowRight,
  FiCheckCircle,
  FiUsers,
  FiPlay,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import ProgressBar from './ProgressBar';
import Button from './Button';

const LEVEL_BADGE_MAP = {
  Beginner: 'badge-lime',
  Intermediate: 'badge-cyan',
  Advanced: 'badge-purple',
};

export default function CourseCard({ course }) {
  const { isEnrolled, enrollCourse, isAuthenticated, getCourseProgress } = useAuth();
  const navigate = useNavigate();
  const enrolled = isEnrolled(course.id);
  const progress = enrolled ? getCourseProgress(course.id) : null;

  const handleEnroll = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      enrollCourse(course.id);
      navigate('/login', { state: { from: `/courses/${course.id}` } });
      return;
    }
    if (enrolled) {
      navigate(`/learning/${course.id}`);
      return;
    }
    const ok = enrollCourse(course.id);
    if (ok) {
      navigate(`/learning/${course.id}`);
    }
  };

  return (
    <article
      className="course-card"
      style={{ '--card-accent': course.accent || 'var(--accent-purple)' }}
    >
      <Link to={`/courses/${course.id}`} className="course-thumb-wrap" aria-label={course.title}>
        <img
          src={course.thumbnail}
          alt={course.title}
          className="course-thumb"
          loading="lazy"
        />
        <div className="course-thumb-overlay">
          <div className="course-thumb-top">
            <span className={`badge ${LEVEL_BADGE_MAP[course.level] || 'badge-dark'}`}>
              {course.level}
            </span>
            <span className="course-rating-pill" aria-label={`Rated ${course.rating.toFixed(1)} out of 5`}>
              <FiStar style={{ fill: '#FDE047' }} /> {course.rating.toFixed(1)}
            </span>
          </div>
          <div className="course-thumb-bottom">
            {enrolled ? (
              <span className="badge badge-lime" style={{ width: 'fit-content' }}>
                <FiCheckCircle /> Enrolled
              </span>
            ) : (
              <span className="course-preview-pill">
                <FiPlay /> View Syllabus
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="course-body">
        <div className="course-label-row">
          <span className="course-category-label">{course.category}</span>
          <span className="course-students-mini">
            <FiUsers /> {course.students.toLocaleString()}
          </span>
        </div>

        <Link to={`/courses/${course.id}`}>
          <h3 className="course-title">{course.title}</h3>
        </Link>

        {course.shortDesc && (
          <p className="course-short-desc">{course.shortDesc}</p>
        )}

        <div className="course-instructor">
          <span className="instructor-dot">{course.instructorInitials}</span>
          <span>{course.instructor}</span>
        </div>

        <div className="course-meta-row">
          <span className="course-meta-item">
            <FiClock /> {course.duration}
          </span>
          <span className="course-meta-item">
            <FiBookOpen /> {course.lessons.length} lessons
          </span>
        </div>

        {enrolled && progress && (
          <ProgressBar
            value={progress.percentage}
            label={`${progress.completed}/${progress.total} completed`}
            size="sm"
          />
        )}

        <div className="course-card-footer">
          <Button
            variant={enrolled ? 'lime' : 'primary'}
            size="sm"
            block
            className="course-cta-btn"
            onClick={handleEnroll}
          >
            {enrolled ? 'Continue' : 'Enroll Now'}{' '}
            <FiArrowRight className="course-cta-arrow" />
          </Button>
          <Button variant="secondary" size="sm" to={`/courses/${course.id}`}>
            Details
          </Button>
        </div>
      </div>
    </article>
  );
}
