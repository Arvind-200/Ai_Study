import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { quizzesAPI } from '../../services/api';
import { FiPlay, FiCheck, FiX, FiSave, FiTrash2, FiBarChart2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const QuizGenerator = () => {
  const { quizId } = useParams();
  const [quizzes, setQuizzes] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    loadQuizzes();
  }, []);

  useEffect(() => {
    if (quizId) loadQuiz(quizId);
  }, [quizId]);

  const loadQuizzes = useCallback(async () => {
    try {
      const { data } = await quizzesAPI.getAll();
      setQuizzes(data);
    } catch (err) {
      toast.error('Failed to load quizzes');
    }
  }, []);

  const loadQuiz = useCallback(async (id) => {
    try {
      const { data } = await quizzesAPI.get(id);
      setCurrentQuiz(data);
      setSubmitted(data.isCompleted);
      setShowAnswers(false);
      if (data.userAnswers) {
        setAnswers(data.userAnswers.reduce((acc, ans, idx) => ({ ...acc, [idx]: ans }), {}));
      }
    } catch (err) {
      toast.error('Failed to load quiz');
    }
  }, []);

  const generateQuiz = useCallback(async () => {
    if (!topic.trim()) return toast.error('Please enter a topic');
    if (numQuestions < 1 || numQuestions > 20) return toast.error('Questions must be between 1 and 20');
    try {
      setGenerating(true);
      const { data } = await quizzesAPI.generate({ topic, numQuestions });
      setCurrentQuiz(data);
      setQuizzes(prev => [data, ...prev]);
      setAnswers({});
      setSubmitted(false);
      setShowAnswers(false);
      toast.success('Quiz generated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  }, [topic, numQuestions]);

  const handleAnswer = useCallback((questionIdx, optionIdx) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [questionIdx]: optionIdx }));
  }, [submitted]);

  const submitQuiz = useCallback(async () => {
    if (!currentQuiz) return;
    const answered = Object.keys(answers).length;
    if (answered < currentQuiz.questions.length) {
      return toast.error(`Please answer all questions (${answered}/${currentQuiz.questions.length})`);
    }
    try {
      setLoading(true);
      const { data } = await quizzesAPI.submit(currentQuiz._id, { answers });
      setCurrentQuiz(prev => ({ ...prev, score: data.score, isCompleted: true, userAnswers: Object.values(answers) }));
      setSubmitted(true);
      toast.success(`Score: ${data.score}/${data.totalQuestions} (${data.percentage}%)`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  }, [currentQuiz, answers]);

  const deleteQuiz = useCallback(async (id) => {
    if (!window.confirm('Delete this quiz?')) return;
    try {
      await quizzesAPI.delete(id);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      if (currentQuiz?._id === id) setCurrentQuiz(null);
      toast.success('Quiz deleted');
    } catch (err) {
      toast.error('Failed to delete quiz');
    }
  }, [currentQuiz]);

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h2 className="section-title">Quiz Generator</h2>
      </div>

      {/* Generate Form */}
      {!currentQuiz && (
        <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>📋</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Generate a Quiz</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>AI will create questions based on your topic</p>
          </div>
          <div className="form-group">
            <label className="form-label">Topic</label>
            <input type="text" className="form-input" placeholder="e.g., JavaScript Basics"
              value={topic} onChange={e => setTopic(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Number of Questions (1-20)</label>
            <input type="number" className="form-input" min={1} max={20}
              value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))} />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }}
            onClick={generateQuiz} disabled={generating || !topic.trim()}>
            {generating ? 'Generating...' : <><FiPlay size={16} /> Generate Quiz</>}
          </button>
        </div>
      )}

      {/* Quiz Display */}
      {currentQuiz && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div>
            {/* Quiz Header */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>{currentQuiz.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {currentQuiz.questions.length} questions
                    {submitted && ` · Score: ${currentQuiz.score}/${currentQuiz.totalQuestions}`}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setCurrentQuiz(null); setAnswers({}); setSubmitted(false); }}>
                    <FiBarChart2 size={14} /> New Quiz
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteQuiz(currentQuiz._id)}>
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
              {submitted && (
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                  <div style={{
                    fontSize: 36, fontWeight: 700,
                    color: currentQuiz.score / currentQuiz.totalQuestions >= 0.6 ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {Math.round((currentQuiz.score / currentQuiz.totalQuestions) * 100)}%
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {currentQuiz.score} / {currentQuiz.totalQuestions} correct
                  </p>
                </div>
              )}
            </div>

            {/* Questions */}
            {currentQuiz.questions.map((q, qIdx) => (
              <div key={qIdx} className="card" style={{ marginBottom: 12 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
                  {qIdx + 1}. {q.question}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {q.options.map((opt, oIdx) => {
                    const isSelected = answers[qIdx] === oIdx;
                    const isCorrect = q.correctAnswer === oIdx;
                    const showResult = submitted || showAnswers;

                    let optionStyle = {
                      padding: '10px 14px', borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      cursor: submitted ? 'default' : 'pointer',
                      fontSize: 14, display: 'flex', alignItems: 'center', gap: 8,
                      transition: 'all 0.2s',
                      background: 'transparent'
                    };

                    if (showResult && isCorrect) {
                      optionStyle.background = 'rgba(16, 185, 129, 0.1)';
                      optionStyle.borderColor = 'var(--success)';
                    } else if (showResult && isSelected && !isCorrect) {
                      optionStyle.background = 'rgba(239, 68, 68, 0.1)';
                      optionStyle.borderColor = 'var(--danger)';
                    } else if (isSelected && !showResult) {
                      optionStyle.background = 'var(--accent-light)';
                      optionStyle.borderColor = 'var(--accent)';
                    }

                    return (
                      <div key={oIdx} style={optionStyle}
                        onClick={() => handleAnswer(qIdx, oIdx)}>
                        {showResult && isCorrect && <FiCheck size={14} style={{ color: 'var(--success)' }} />}
                        {showResult && isSelected && !isCorrect && <FiX size={14} style={{ color: 'var(--danger)' }} />}
                        <span style={{ flex: 1 }}>{opt}</span>
                        {oIdx === q.correctAnswer && showResult && (
                          <span className="badge badge-success">Correct Answer</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Submit / Show Answers Buttons */}
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              {!submitted ? (
                <button className="btn btn-primary btn-lg" style={{ flex: 1 }}
                  onClick={submitQuiz} disabled={loading}>
                  {loading ? 'Submitting...' : <><FiCheck size={16} /> Submit Quiz</>}
                </button>
              ) : (
                <button className="btn btn-secondary btn-lg" style={{ flex: 1 }}
                  onClick={() => setShowAnswers(!showAnswers)}>
                  {showAnswers ? 'Hide Answers' : 'Show Answers'}
                </button>
              )}
              <button className="btn btn-primary btn-lg" onClick={() => { setCurrentQuiz(null); setAnswers({}); setSubmitted(false); setShowAnswers(false); }}>
                <FiPlay size={16} /> New Quiz
              </button>
            </div>
          </div>

          {/* Sidebar - Quiz History */}
          <div>
            <h3 className="section-title" style={{ marginBottom: 12 }}>Quiz History</h3>
            {quizzes.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No quizzes yet</p>
              </div>
            ) : (
              quizzes.map(q => (
                <div key={q._id} className="card" style={{
                  marginBottom: 8, padding: 12, cursor: 'pointer',
                  borderColor: currentQuiz?._id === q._id ? 'var(--accent)' : 'var(--border-color)'
                }} onClick={() => loadQuiz(q._id)}>
                  <h4 style={{ fontSize: 13, fontWeight: 600 }}>{q.title}</h4>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {q.isCompleted
                      ? `Score: ${q.score}/${q.totalQuestions}`
                      : `${q.totalQuestions} questions · Not completed`}
                  </p>
                  {q.isCompleted && (
                    <div className="progress-bar" style={{ marginTop: 6 }}>
                      <div className="progress-fill" style={{
                        width: `${q.score ? Math.round((q.score / q.totalQuestions) * 100) : 0}%`,
                        background: q.score / q.totalQuestions >= 0.6
                          ? 'var(--gradient-success)' : 'var(--gradient-danger)'
                      }} />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizGenerator;
