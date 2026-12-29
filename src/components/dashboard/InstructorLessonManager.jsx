import React, { useState } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiVideo, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { instructorService } from '../../services/instructorService';
import Button from '../Button';

const EMPTY_FORM = {
  title: '',
  description: '',
  videoUrl: '',
  lessonOrder: '',
  duration: '',
};

export default function InstructorLessonManager({ courseId, initialLessons = [], onChange }) {
  const [lessons, setLessons] = useState(initialLessons);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.title.trim()) {
      setError('Lesson title is required.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      videoUrl: form.videoUrl.trim(),
      lessonOrder: form.lessonOrder ? Number(form.lessonOrder) : null,
      duration: form.duration.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await instructorService.updateLesson(editingId, payload);
        const next = lessons.map((l) => (l.id === editingId ? updated : l));
        setLessons(next);
        onChange?.(next);
        setMessage('Lesson updated.');
      } else {
        const created = await instructorService.addLesson(courseId, payload);
        const next = [...lessons, created];
        setLessons(next);
        onChange?.(next);
        setMessage('Lesson added to course.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      setError(err?.message || 'Unable to save lesson.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (lesson) => {
    setEditingId(lesson.id);
    setForm({
      title: lesson.title || '',
      description: lesson.description || '',
      videoUrl: lesson.videoUrl || '',
      lessonOrder: lesson.lessonOrder ?? '',
      duration: lesson.duration || '',
    });
    setError('');
    setMessage('');
  };

  const handleDelete = async (lessonId) => {
    setError('');
    setMessage('');
    try {
      await instructorService.deleteLesson(lessonId);
      const next = lessons.filter((l) => l.id !== lessonId);
      setLessons(next);
      onChange?.(next);
      setMessage('Lesson removed.');
    } catch (err) {
      setError(err?.message || 'Unable to delete lesson.');
    }
  };

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem' }}>Course Lessons</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Add, edit, or remove lessons for this course.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 12 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} /> <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="form-alert success" role="status" style={{ marginBottom: 12 }}>
          <FiCheckCircle style={{ flexShrink: 0 }} /> <span>{message}</span>
        </div>
      )}

      <form className="glass-card form-stack" style={{ padding: 16, marginBottom: 18 }} onSubmit={handleSubmit}>
        <input
          className="form-input"
          placeholder="Lesson title *"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          aria-label="Lesson title"
        />
        <textarea
          className="notes-textarea"
          rows={2}
          placeholder="Lesson description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
          <input
            className="form-input"
            placeholder="Video URL (https://...)"
            value={form.videoUrl}
            onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
          />
          <input
            className="form-input"
            type="number"
            min="1"
            placeholder="Order"
            value={form.lessonOrder}
            onChange={(e) => setForm((p) => ({ ...p, lessonOrder: e.target.value }))}
          />
          <input
            className="form-input"
            placeholder="Duration (10:30)"
            value={form.duration}
            onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <FiPlus /> {saving ? 'Saving...' : editingId ? 'Update Lesson' : 'Add Lesson'}
          </Button>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel Edit
            </Button>
          )}
        </div>
      </form>

      {lessons.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          No lessons added yet. Use the form above to build the syllabus.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="glass-card"
              style={{
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FiVideo aria-hidden="true" /> {lesson.lessonOrder ? `${lesson.lessonOrder}. ` : ''}{lesson.title}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {lesson.duration || 'Duration not set'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="ghost" size="sm" onClick={() => handleEdit(lesson)} aria-label={`Edit ${lesson.title}`}>
                  <FiEdit2 />
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(lesson.id)} aria-label={`Delete ${lesson.title}`}>
                  <FiTrash2 />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
