import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiMessageSquare, FiEdit3, FiLayers } from 'react-icons/fi';
import { notesAPI, chatsAPI, quizzesAPI, flashcardsAPI, studyPlansAPI } from '../../services/api';
import { formatRelativeTime, truncateText } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

const Dashboard = () => {
  const [stats, setStats] = useState({ notes: 0, chats: 0, quizzes: 0, flashcards: 0, plans: 0 });
  const [recentNotes, setRecentNotes] = useState([]);
  const [recentChats, setRecentChats] = useState([]);
  const [recentPlans, setRecentPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [notesRes, chatsRes, quizzesRes, flashcardsRes, plansRes] = await Promise.all([
          notesAPI.getAll({ limit: 5 }),
          chatsAPI.getAll(),
          quizzesAPI.getAll(),
          flashcardsAPI.getAll(),
          studyPlansAPI.getAll()
        ]);

        setStats({
          notes: notesRes.data.total || notesRes.data.notes?.length || 0,
          chats: chatsRes.data.length || 0,
          quizzes: quizzesRes.data.length || 0,
          flashcards: flashcardsRes.data.length || 0,
          plans: plansRes.data.length || 0
        });

        setRecentNotes((notesRes.data.notes || []).slice(0, 5));
        setRecentChats((chatsRes.data || []).slice(0, 5));
        setRecentPlans((plansRes.data || []).slice(0, 3));
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Memoized chart data - demonstrates useMemo
  const chartData = useMemo(() => [
    { name: 'Notes', value: stats.notes },
    { name: 'Chats', value: stats.chats },
    { name: 'Quizzes', value: stats.quizzes },
    { name: 'Flashcards', value: stats.flashcards }
  ], [stats]);

  const handleQuickAction = useCallback((action) => {
    toast.success(`Opening ${action}...`);
  }, []);

  // Loading skeleton
  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="stats-grid">
          {[1,2,3,4].map(i => (
            <div key={i} className="card"><div className="skeleton" style={{ height: 80 }} /></div>
          ))}
        </div>
        <div className="dashboard-grid">
          <div className="card"><div className="skeleton" style={{ height: 300 }} /></div>
          <div className="card"><div className="skeleton" style={{ height: 300 }} /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon purple"><FiFileText size={24} /></div>
          <div className="stat-info">
            <h3>{stats.notes}</h3>
            <p>Study Notes</p>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon blue"><FiMessageSquare size={24} /></div>
          <div className="stat-info">
            <h3>{stats.chats}</h3>
            <p>AI Chats</p>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon green"><FiEdit3 size={24} /></div>
          <div className="stat-info">
            <h3>{stats.quizzes}</h3>
            <p>Quizzes</p>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon orange"><FiLayers size={24} /></div>
          <div className="stat-info">
            <h3>{stats.flashcards}</h3>
            <p>Flashcards</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Charts & Activity */}
        <div>
          {/* Activity Chart */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Activity Overview</h2>
            </div>
            <div className="card">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Notes */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Recent Notes</h2>
              <Link to="/notes" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            {recentNotes.length === 0 ? (
              <div className="card empty-state" style={{ padding: 40 }}>
                <p>No notes yet. Create your first note!</p>
              </div>
            ) : (
              recentNotes.map(note => (
                <div key={note._id} className="card" style={{ marginBottom: 8, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600 }}>{note.title}</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {formatRelativeTime(note.createdAt)}
                        {note.fileType && ` · ${note.fileType.toUpperCase()}`}
                      </p>
                    </div>
                    {note.aiSummary && <span className="badge badge-success">Summarized</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Study Progress */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Study Progress</h2>
            </div>
            <div className="card">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={80}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                {chartData.map((item, idx) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[idx] }} />
                    <span style={{ color: 'var(--text-muted)' }}>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Study Plans */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Study Plans</h2>
              <Link to="/study-plan" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            {recentPlans.length === 0 ? (
              <div className="card empty-state" style={{ padding: 24 }}>
                <p>No study plans yet.</p>
              </div>
            ) : (
              recentPlans.map(plan => (
                <div key={plan._id} className="card" style={{ marginBottom: 8, padding: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600 }}>{plan.title}</h4>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {plan.duration} days · {plan.goals?.filter(g => g.isCompleted).length || 0}/{plan.goals?.length || 0} completed
                  </p>
                  <div className="progress-bar" style={{ marginTop: 8 }}>
                    <div className="progress-fill" style={{
                      width: `${plan.goals ? Math.round((plan.goals.filter(g => g.isCompleted).length / plan.goals.length) * 100) : 0}%`
                    }} />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Actions */}
          <div className="dashboard-section">
            <h2 className="section-title" style={{ marginBottom: 16 }}>Quick Actions</h2>
            <div className="quick-actions">
              <Link to="/chat" className="quick-action-btn" onClick={() => handleQuickAction('AI Chat')}>
                <span className="icon">💬</span>
                AI Chat
              </Link>
              <Link to="/notes" className="quick-action-btn" onClick={() => handleQuickAction('Notes')}>
                <span className="icon">📝</span>
                New Note
              </Link>
              <Link to="/quiz" className="quick-action-btn" onClick={() => handleQuickAction('Quiz')}>
                <span className="icon">📋</span>
                Generate Quiz
              </Link>
              <Link to="/flashcards" className="quick-action-btn" onClick={() => handleQuickAction('Flashcards')}>
                <span className="icon">🃏</span>
                Flashcards
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
