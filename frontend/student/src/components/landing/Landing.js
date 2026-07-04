import React from 'react';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiFileText, FiEdit3, FiLayers, FiCalendar, FiStar } from 'react-icons/fi';

const Landing = () => {
  const features = [
    { icon: FiMessageSquare, title: 'AI Chat', desc: 'Ask questions and get instant AI-powered answers with markdown support' },
    { icon: FiFileText, title: 'Study Notes', desc: 'Upload PDF, DOCX, TXT files and get AI summaries' },
    { icon: FiEdit3, title: 'Quiz Generator', desc: 'Generate custom quizzes on any topic with AI' },
    { icon: FiLayers, title: 'Flashcards', desc: 'Create flashcards with flip animation for active recall' },
    { icon: FiCalendar, title: 'Study Planner', desc: 'AI generates personalized study plans with daily goals' },
    { icon: FiStar, title: 'Smart Analytics', desc: 'Track your progress with beautiful charts and insights' }
  ];

  const pricing = [
    { name: 'Free', price: '$0', features: ['5 AI Chats/day', '10 Notes', '3 Quizzes', 'Basic Flashcards'], cta: 'Get Started', popular: false },
    { name: 'Pro', price: '$9.99', features: ['Unlimited AI Chats', 'Unlimited Notes', 'Unlimited Quizzes', 'AI Summaries', 'Study Plans', 'Priority Support'], cta: 'Start Free Trial', popular: true },
    { name: 'Team', price: '$29.99', features: ['Everything in Pro', 'Team Collaboration', 'Admin Dashboard', 'Analytics', 'Custom Branding', 'API Access'], cta: 'Contact Sales', popular: false }
  ];

  return (
    <div>
      {/* Navigation */}
      <nav style={{
        padding: '16px 32px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', background: 'var(--bg-glass)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-color)', position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 700, fontSize: 16
          }}>AI</div>
          <span style={{ fontSize: 18, fontWeight: 700, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            StudyAI
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '100px 32px 60px', textAlign: 'center',
        background: 'radial-gradient(ellipse at top, rgba(99,102,241,0.1) 0%, transparent 50%)'
      }}>
        <div style={{ maxWidth: 800 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 16px', borderRadius: 20,
            background: 'var(--accent-light)', color: 'var(--accent)',
            fontSize: 13, fontWeight: 500, marginBottom: 24
          }}>
            <FiStar size={14} /> AI-Powered Learning Platform
          </div>
          <h1 style={{
            fontSize: 56, fontWeight: 800, lineHeight: 1.1, marginBottom: 20,
            background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            Study Smarter<br />with AI
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 32px', lineHeight: 1.6 }}>
            Transform your learning experience with AI-powered study tools.
            Generate quizzes, flashcards, study plans, and get instant answers.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Learning Free
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 32px', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 12 }}>
            Everything You Need
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 48, fontSize: 16 }}>
            Powerful tools to accelerate your learning journey
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {features.map((f, idx) => (
              <div key={idx} className="card" style={{ textAlign: 'center', padding: 32 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: 'var(--accent-light)', color: 'var(--accent)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16, fontSize: 24
                }}>
                  <f.icon size={28} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '80px 32px' }} id="pricing">
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 48 }}>
            Simple Pricing
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, alignItems: 'start' }}>
            {pricing.map((plan, idx) => (
              <div key={idx} className="card" style={{
                padding: 32, textAlign: 'center',
                borderColor: plan.popular ? 'var(--accent)' : 'var(--border-color)',
                position: 'relative', transform: plan.popular ? 'scale(1.05)' : 'none'
              }}>
                {plan.popular && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--gradient-primary)', color: 'white',
                    padding: '4px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600
                  }}>
                    Most Popular
                  </div>
                )}
                <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>{plan.name}</h3>
                <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 20, color: 'var(--accent)' }}>
                  {plan.price}
                  <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)' }}>/month</span>
                </div>
                <ul style={{ textAlign: 'left', marginBottom: 24 }}>
                  {plan.features.map((f, i) => (
                    <li key={i} style={{
                      padding: '6px 0', fontSize: 14, color: 'var(--text-secondary)',
                      display: 'flex', alignItems: 'center', gap: 8
                    }}>
                      <FiStar size={12} style={{ color: 'var(--success)' }} /> {f}
                    </li>
                  ))}
                </ul>
                <Link to={plan.name === 'Team' ? '/contact' : '/register'}
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%' }}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '80px 32px', textAlign: 'center',
        background: 'var(--gradient-primary)', color: 'white'
      }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
          Ready to Transform Your Learning?
        </h2>
        <p style={{ fontSize: 16, opacity: 0.9, marginBottom: 24 }}>
          Join thousands of students using AI to study smarter.
        </p>
        <Link to="/register" className="btn btn-lg" style={{
          background: 'white', color: 'var(--accent)', fontWeight: 600
        }}>
          Get Started Free
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '40px 32px', background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)'
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 6,
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 14
              }}>AI</div>
              <span style={{ fontSize: 16, fontWeight: 700 }}>StudyAI</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              AI-Powered Smart Learning Platform
            </p>
          </div>
          <div style={{ display: 'flex', gap: 40 }}>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Product</h4>
              <ul>
                {['Features', 'Pricing', 'About', 'Contact'].map(item => (
                  <li key={item} style={{ marginBottom: 4 }}>
                    <Link to={`/${item.toLowerCase()}`} style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Support</h4>
              <ul>
                {['Help Center', 'Privacy', 'Terms'].map(item => (
                  <li key={item} style={{ marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 32, fontSize: 12, color: 'var(--text-muted)' }}>
          &copy; 2024 StudyAI. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
