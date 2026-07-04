import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { studyPlansAPI } from '../../services/api';
import { FiPlay, FiTrash2, FiCheckCircle, FiCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const StudyPlan = () => {
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [subject, setSubject] = useState('');
  const [duration, setDuration] = useState(7);
  const [topics, setTopics] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = useCallback(async () => {
    try {
      const { data } = await studyPlansAPI.getAll();
      setPlans(data);
    } catch (err) {
      toast.error('Failed to load study plans');
    }
  }, []);

  const generatePlan = useCallback(async () => {
    if (!subject.trim()) return toast.error('Please enter a subject');
    try {
      setGenerating(true);
      const { data } = await studyPlansAPI.generate({
        subject,
        duration,
        topics: topics || undefined
      });
      setCurrentPlan(data);
      setPlans(prev => [data, ...prev]);
      toast.success('Study plan generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate plan');
    } finally {
      setGenerating(false);
    }
  }, [subject, duration, topics]);

  const toggleGoal = useCallback(async (planId, goalId) => {
    try {
      const { data } = await studyPlansAPI.updateGoal(planId, goalId, {});
      setCurrentPlan(data);
      setPlans(prev => prev.map(p => p._id === planId ? data : p));
    } catch (err) {
      toast.error('Failed to update goal');
    }
  }, []);

  const deletePlan = useCallback(async (id) => {
    if (!window.confirm('Delete this study plan?')) return;
    try {
      await studyPlansAPI.delete(id);
      setPlans(prev => prev.filter(p => p._id !== id));
      if (currentPlan?._id === id) setCurrentPlan(null);
      toast.success('Study plan deleted');
    } catch (err) {
      toast.error('Failed to delete');
    }
  }, [currentPlan]);

  // Calculate overall progress
  const progress = useMemo(() => {
    if (!currentPlan?.goals) return 0;
    const completed = currentPlan.goals.filter(g => g.isCompleted).length;
    return Math.round((completed / currentPlan.goals.length) * 100);
  }, [currentPlan]);

  // Group goals by week
  const weeks = useMemo(() => {
    if (!currentPlan?.goals) return [];
    const grouped = {};
    currentPlan.goals.forEach(goal => {
      const week = Math.ceil(goal.day / 7);
      if (!grouped[week]) grouped[week] = [];
      grouped[week].push(goal);
    });
    return Object.entries(grouped).map(([week, goals]) => ({ week: Number(week), goals }));
  }, [currentPlan]);

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h2 className="section-title">Study Planner</h2>
      </div>

      {!currentPlan && (
        <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>📅</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Create Study Plan</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>AI generates a personalized daily schedule</p>
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input type="text" className="form-input" placeholder="e.g., Mathematics"
              value={subject} onChange={e => setSubject(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Duration (days)</label>
            <input type="number" className="form-input" min={1} max={90}
              value={duration} onChange={e => setDuration(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Topics (optional, comma-separated)</label>
            <textarea className="form-textarea"
              placeholder="Algebra, Geometry, Calculus"
              value={topics} onChange={e => setTopics(e.target.value)} rows={2} />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }}
            onClick={generatePlan} disabled={generating || !subject.trim()}>
            {generating ? 'Generating...' : <><FiPlay size={16} /> Generate Study Plan</>}
          </button>
        </div>
      )}

      {currentPlan && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div>
            {/* Plan Header */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>{currentPlan.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {currentPlan.duration} days · {currentPlan.goals?.length || 0} study sessions
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setCurrentPlan(null); }}>
                    New Plan
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deletePlan(currentPlan._id)}>
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Overall Progress */}
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>

            {/* Weekly Goals */}
            {weeks.map(({ week, goals }) => (
              <div key={week} className="card" style={{ marginBottom: 12 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
                  Week {week}
                  <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>
                    ({goals.filter(g => g.isCompleted).length}/{goals.length} completed)
                  </span>
                </h4>
                {goals.map(goal => (
                  <div key={goal._id} style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    padding: '10px 0', borderBottom: '1px solid var(--border-color)',
                    opacity: goal.isCompleted ? 0.6 : 1
                  }}>
                    <div style={{ cursor: 'pointer', marginTop: 2 }}
                      onClick={() => toggleGoal(currentPlan._id, goal._id)}>
                      {goal.isCompleted
                        ? <FiCheckCircle size={18} style={{ color: 'var(--success)' }} />
                        : <FiCircle size={18} style={{ color: 'var(--text-muted)' }} />
                      }
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h5 style={{
                          fontSize: 14, fontWeight: 500,
                          textDecoration: goal.isCompleted ? 'line-through' : 'none'
                        }}>
                          Day {goal.day}: {goal.title}
                        </h5>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {goal.duration} min
                        </span>
                      </div>
                      {goal.description && (
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                          {goal.description}
                        </p>
                      )}
                      {goal.topics?.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                          {goal.topics.map((t, i) => (
                            <span key={i} className="tag" style={{ fontSize: 10, padding: '2px 8px' }}>{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Sidebar - Plans List */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>My Plans</h3>
            {plans.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No study plans</p>
              </div>
            ) : (
              plans.map(plan => (
                <div key={plan._id} className="card" style={{
                  marginBottom: 8, padding: 12, cursor: 'pointer',
                  borderColor: currentPlan?._id === plan._id ? 'var(--accent)' : 'var(--border-color)'
                }} onClick={() => setCurrentPlan(plan)}>
                  <h4 style={{ fontSize: 13, fontWeight: 600 }}>{plan.title}</h4>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {plan.goals?.filter(g => g.isCompleted).length || 0}/{plan.goals?.length || 0} completed
                  </p>
                  <div className="progress-bar" style={{ marginTop: 6 }}>
                    <div className="progress-fill" style={{
                      width: `${plan.goals ? Math.round((plan.goals.filter(g => g.isCompleted).length / plan.goals.length) * 100) : 0}%`
                    }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlan;
