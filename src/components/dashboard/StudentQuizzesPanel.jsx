import React, { useEffect, useState } from 'react';
import { FiHelpCircle, FiCheckCircle, FiAlertCircle, FiSend } from 'react-icons/fi';
import { studentService } from '../../services/studentService';
import Button from '../Button';

export default function StudentQuizzesPanel() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [resultMap, setResultMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await studentService.getQuizzes();
        if (active) setQuizzes(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load quizzes.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmitQuiz = async (e, quiz) => {
    e.preventDefault();
    setError('');
    const quizAnswers = {};
    let unanswered = 0;
    (quiz.questions || []).forEach((q) => {
      if (answers[q.id]) {
        quizAnswers[q.id] = answers[q.id];
      } else {
        unanswered += 1;
      }
    });
    if (unanswered > 0) {
      setError(`Please answer all questions (${unanswered} remaining).`);
      return;
    }

    setSubmitting(true);
    try {
      const attempt = await studentService.submitQuizAttempt(quiz.id, quizAnswers);
      setResultMap((prev) => ({ ...prev, [quiz.id]: attempt }));
      setActiveQuizId(null);
    } catch (err) {
      setError(err?.message || 'Unable to submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading quizzes...</p>
      </div>
    );
  }

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Course Quizzes</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Test your understanding of each module and view instant graded scores.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 14 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {quizzes.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          No quizzes available for your enrolled courses yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {quizzes.map((quiz) => {
            const isOpen = activeQuizId === quiz.id;
            const latestResult = resultMap[quiz.id];
            return (
              <article key={quiz.id} className="glass-card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="course-category-label">{quiz.courseTitle}</span>
                    <h3 style={{ fontSize: '1.05rem', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FiHelpCircle aria-hidden="true" /> {quiz.title}
                    </h3>
                    {quiz.description && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 6 }}>
                        {quiz.description}
                      </p>
                    )}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                      {quiz.questions?.length || 0} question{(quiz.questions?.length || 0) === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {latestResult && (
                      <span className="badge badge-lime">
                        <FiCheckCircle /> {latestResult.score}/{latestResult.totalMarks}
                      </span>
                    )}
                    <Button
                      variant={isOpen ? 'ghost' : 'primary'}
                      size="sm"
                      onClick={() => {
                        setActiveQuizId(isOpen ? null : quiz.id);
                        setError('');
                      }}
                    >
                      {isOpen ? 'Close' : latestResult ? 'Retake Quiz' : 'Start Quiz'}
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <form className="form-stack" style={{ marginTop: 16 }} onSubmit={(e) => handleSubmitQuiz(e, quiz)}>
                    {(quiz.questions || []).map((q, idx) => (
                      <fieldset
                        key={q.id}
                        style={{
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 12,
                          padding: 14,
                        }}
                      >
                        <legend style={{ fontWeight: 600, fontSize: '0.94rem', padding: '0 6px' }}>
                          {idx + 1}. {q.questionText} ({q.marks || 1} pts)
                        </legend>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                          {['A', 'B', 'C', 'D'].map((opt) => (
                            <label key={opt} className="checkbox-label">
                              <input
                                type="radio"
                                name={`quiz-${quiz.id}-q-${q.id}`}
                                checked={answers[q.id] === opt}
                                onChange={() => handleSelectOption(q.id, opt)}
                              />
                              <span>
                                <strong>{opt}.</strong> {q[`option${opt}`]}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ))}
                    <div>
                      <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                        <FiSend /> {submitting ? 'Grading...' : 'Submit Quiz'}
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
