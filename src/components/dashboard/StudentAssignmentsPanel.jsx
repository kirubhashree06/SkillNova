import React, { useEffect, useState } from 'react';
import { FiFileText, FiCalendar, FiSend, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { studentService } from '../../services/studentService';
import Button from '../Button';

export default function StudentAssignmentsPanel() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await studentService.getAssignments();
        if (active) setAssignments(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load assignments.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e, assignmentId) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!submissionText.trim() && !attachmentUrl.trim()) {
      setError('Please enter your submission notes or provide an attachment link.');
      return;
    }
    setSubmitting(true);
    try {
      await studentService.submitAssignment(assignmentId, {
        submissionText: submissionText.trim(),
        attachmentUrl: attachmentUrl.trim() || null,
      });
      setFeedback('Assignment submitted successfully.');
      setSubmissionText('');
      setAttachmentUrl('');
      setActiveId(null);
    } catch (err) {
      setError(err?.message || 'Failed to submit assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading assignments...</p>
      </div>
    );
  }

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Course Assignments</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Review due dates and submit your work for enrolled courses.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 14 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="form-alert success" role="status" style={{ marginBottom: 14 }}>
          <FiCheckCircle style={{ flexShrink: 0 }} />
          <span>{feedback}</span>
        </div>
      )}

      {assignments.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          No assignments have been posted for your enrolled courses yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {assignments.map((item) => {
            const isOpen = activeId === item.id;
            return (
              <article key={item.id} className="glass-card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="course-category-label">{item.courseTitle}</span>
                    <h3 style={{ fontSize: '1.05rem', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FiFileText aria-hidden="true" /> {item.title}
                    </h3>
                    {item.description && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                        {item.description}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8 }}>
                      <span><FiCalendar style={{ display: 'inline', verticalAlign: '-2px' }} /> Due: {item.dueDate ? String(item.dueDate).slice(0, 10) : 'TBD'}</span>
                      <span>Total Marks: {item.totalMarks ?? 100}</span>
                    </div>
                  </div>
                  <Button
                    variant={isOpen ? 'ghost' : 'primary'}
                    size="sm"
                    onClick={() => {
                      setActiveId(isOpen ? null : item.id);
                      setError('');
                      setFeedback('');
                    }}
                  >
                    {isOpen ? 'Cancel' : 'Submit Work'}
                  </Button>
                </div>

                {isOpen && (
                  <form className="form-stack" style={{ marginTop: 14 }} onSubmit={(e) => handleSubmit(e, item.id)}>
                    <textarea
                      className="notes-textarea"
                      placeholder="Describe your work or paste project notes..."
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      rows={3}
                    />
                    <input
                      type="url"
                      className="form-input"
                      placeholder="Optional attachment URL (portfolio / drive / video link)"
                      value={attachmentUrl}
                      onChange={(e) => setAttachmentUrl(e.target.value)}
                    />
                    <div>
                      <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                        <FiSend /> {submitting ? 'Submitting...' : 'Send Submission'}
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
