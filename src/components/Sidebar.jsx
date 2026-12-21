import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiCircle, FiPlayCircle } from 'react-icons/fi';
import ProgressBar from './ProgressBar';

export default function Sidebar({
  course,
  activeLessonId,
  onSelectLesson,
  completedLessons = [],
  progressPercent = 0,
}) {
  return (
    <aside className="sidebar" aria-label="Course Curriculum">
      <div className="sidebar-header">
        <Link
          to={`/courses/${course.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.82rem',
            color: 'var(--accent-cyan)',
            fontWeight: 600,
          }}
        >
          <FiArrowLeft /> Back to Course
        </Link>
        <h2 style={{ fontSize: '1.06rem', lineHeight: 1.3 }}>{course.title}</h2>
        <ProgressBar
          value={progressPercent}
          label={`${completedLessons.length} of ${course.lessons.length} lessons`}
          size="sm"
        />
      </div>

      <div className="sidebar-lessons">
        {course.lessons.map((lesson, idx) => {
          const isActive = lesson.id === activeLessonId;
          const isDone = completedLessons.includes(lesson.id);

          return (
            <button
              key={lesson.id}
              type="button"
              className={`sidebar-lesson-btn ${isActive ? 'active' : ''} ${
                isDone ? 'completed' : ''
              }`}
              onClick={() => onSelectLesson(lesson.id)}
            >
              <span className="lesson-check">
                {isDone ? (
                  <FiCheckCircle />
                ) : isActive ? (
                  <FiPlayCircle style={{ color: 'var(--accent-cyan)' }} />
                ) : (
                  <FiCircle />
                )}
              </span>
              <div>
                <div className="sidebar-lesson-title">
                  {String(idx + 1).padStart(2, '0')}. {lesson.title}
                </div>
                <div className="sidebar-lesson-meta">
                  {lesson.duration} · {isDone ? 'Completed' : isActive ? 'Playing' : 'Lesson'}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
