import React, { useEffect, useState } from 'react';
import { FiAward, FiPrinter, FiAlertCircle } from 'react-icons/fi';
import { studentService } from '../../services/studentService';
import Button from '../Button';

export default function StudentCertificatesPanel() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await studentService.getCertificates();
        if (active) setCertificates(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load certificates.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading certificates...</p>
      </div>
    );
  }

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Earned Certificates</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Certificates are automatically issued when you complete 100% of a course.
          </p>
        </div>
        {certificates.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <FiPrinter /> Print Certificates
          </Button>
        )}
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 14 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {certificates.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Complete all lessons in an enrolled course to earn your first SkillNova certificate.
        </p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          {certificates.map((cert) => (
            <article
              key={cert.id}
              className="glass-card"
              style={{
                padding: 22,
                border: '1px solid rgba(163, 230, 53, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--accent-lime)' }}>
                <FiAward style={{ fontSize: '1.5rem' }} aria-hidden="true" />
                <span className="badge badge-lime">Verified Completion</span>
              </div>
              <h3 style={{ fontSize: '1.12rem', margin: 0 }}>{cert.courseTitle}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                Awarded to <strong>{cert.studentName}</strong>
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
                Category: {cert.categoryName} · Instructor: {cert.instructorName}
              </p>
              <div
                className="mono"
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--accent-cyan)',
                  paddingTop: 8,
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                ID: {cert.certificateNumber} · Issued {cert.issuedAt ? String(cert.issuedAt).slice(0, 10) : ''}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
