import React, { useEffect, useState } from 'react';
import { FiCheck, FiX, FiAlertCircle, FiCheckCircle, FiBookOpen, FiUserCheck } from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import Button from '../Button';

export default function AdminApprovalsPanel() {
  const [applications, setApplications] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [apps, courses] = await Promise.all([
          adminService.listApplications(),
          adminService.listCourses({ status: 'PENDING_APPROVAL' }),
        ]);
        if (active) {
          setApplications(Array.isArray(apps) ? apps : []);
          setPendingCourses(Array.isArray(courses) ? courses : []);
        }
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load pending approvals.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleReviewApp = async (appId, status) => {
    setError('');
    setMessage('');
    try {
      const updated = await adminService.reviewApplication(appId, status, '');
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setMessage(`Instructor application ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err?.message || 'Unable to update application status.');
    }
  };

  const handleCourseDecision = async (courseId, status) => {
    setError('');
    setMessage('');
    try {
      await adminService.updateCourseStatus(courseId, status, '');
      setPendingCourses((prev) => prev.filter((c) => c.id !== courseId));
      setMessage(`Course status updated to ${status}.`);
    } catch (err) {
      setError(err?.message || 'Unable to update course status.');
    }
  };

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading approval queues...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {error && (
        <div className="form-alert error" role="alert">
          <FiAlertCircle style={{ flexShrink: 0 }} /> <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="form-alert success" role="status">
          <FiCheckCircle style={{ flexShrink: 0 }} /> <span>{message}</span>
        </div>
      )}

      <section className="sn-panel">
        <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <FiBookOpen aria-hidden="true" /> Pending Course Approvals ({pendingCourses.length})
        </h2>
        {pendingCourses.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No courses waiting for approval.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pendingCourses.map((course) => (
              <article
                key={course.id}
                className="glass-card"
                style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{course.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {course.categoryName} · {course.instructorName}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="primary" size="sm" onClick={() => handleCourseDecision(course.id, 'PUBLISHED')}>
                    <FiCheck /> Approve
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleCourseDecision(course.id, 'REJECTED')}>
                    <FiX /> Reject
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="sn-panel">
        <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <FiUserCheck aria-hidden="true" /> Instructor Applications ({applications.length})
        </h2>
        {applications.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No instructor applications submitted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {applications.map((app) => (
              <article
                key={app.id}
                className="glass-card"
                style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{app.applicantName}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {app.specialization} · {app.qualification}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${app.status === 'APPROVED' ? 'badge-lime' : app.status === 'REJECTED' ? 'badge-purple' : 'badge-cyan'}`}>
                    {app.status}
                  </span>
                  {app.status === 'PENDING' && (
                    <>
                      <Button variant="primary" size="sm" onClick={() => handleReviewApp(app.id, 'APPROVED')}>
                        <FiCheck /> Approve
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleReviewApp(app.id, 'REJECTED')}>
                        <FiX /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
