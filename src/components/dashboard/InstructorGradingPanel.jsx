import React, { useEffect, useState } from 'react';
import { FiCheckCircle, FiAlertCircle, FiAward, FiExternalLink } from 'react-icons/fi';
import { instructorService } from '../../services/instructorService';
import Button from '../Button';

export default function InstructorGradingPanel() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await instructorService.getSubmissions();
        if (active) setSubmissions(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load submissions.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleGrade = async (e, submissionId) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const numericMarks = Number(marks);
    if (Number.isNaN(numericMarks) || numericMarks < 0) {
      setError('Please enter a valid non-negative marks value.');
      return;
    }

    setSaving(true);
    try {
      const updated = await instructorService.gradeSubmission(submissionId, {
        marks: numericMarks,
        feedback: feedback.trim(),
      });
      setSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
      setActiveId(null);
      setMarks('');
      setFeedback('');
      setSuccess('Submission graded and saved.');
    } catch (err) {
      setError(err?.message || 'Unable to grade submission.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading student submissions...</p>
      </div>
    );
  }

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Assignment Submissions</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Review submitted work, award marks, and share constructive feedback.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 12 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} /> <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="form-alert success" role="status" style={{ marginBottom: 12 }}>
          <FiCheckCircle style={{ flexShrink: 0 }} /> <span>{success}</span>
        </div>
      )}

      {submissions.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          No student submissions waiting for review.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {submissions.map((sub) => {
            const isOpen = activeId === sub.id;
            return (
              <article key={sub.id} className="glass-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="course-category-label">{sub.assignmentTitle}</span>
                    <h3 style={{ fontSize: '1.02rem', marginTop: 4 }}>{sub.studentName}</h3>
                    {sub.submissionText && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                        {sub.submissionText}
                      </p>
                    )}
                    {sub.attachmentUrl && (
                      <a
                        href={sub.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem', marginTop: 6 }}
                      >
                        <FiExternalLink /> View Attachment
                      </a>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`badge ${sub.status === 'GRADED' ? 'badge-lime' : 'badge-cyan'}`}>
                      {sub.status === 'GRADED' ? <><FiAward /> {sub.marks} pts</> : sub.status}
                    </span>
                    <Button
                      variant={isOpen ? 'ghost' : 'primary'}
                      size="sm"
                      onClick={() => {
                        setActiveId(isOpen ? null : sub.id);
                        setMarks(sub.marks != null ? String(sub.marks) : '');
                        setFeedback(sub.feedback || '');
                        setError('');
                        setSuccess('');
                      }}
                    >
                      {isOpen ? 'Cancel' : sub.status === 'GRADED' ? 'Update Grade' : 'Grade'}
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <form className="form-stack" style={{ marginTop: 14 }} onSubmit={(e) => handleGrade(e, sub.id)}>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      placeholder="Marks awarded"
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      required
                    />
                    <textarea
                      className="notes-textarea"
                      rows={2}
                      placeholder="Constructive feedback for the student"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                    />
                    <div>
                      <Button type="submit" variant="primary" size="sm" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Grade'}
                      </Button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
