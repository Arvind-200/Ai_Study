import React from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiArrowLeft } from 'react-icons/fi';

const Pricing = () => {
  const plans = [
    { name: 'Free', price: '$0', features: ['5 AI Chats/day', '10 Notes', '3 Quizzes', 'Basic Flashcards'], cta: 'Get Started', popular: false },
    { name: 'Pro', price: '$9.99', features: ['Unlimited AI Chats', 'Unlimited Notes', 'Unlimited Quizzes', 'AI Summaries', 'Study Plans', 'Priority Support'], cta: 'Start Free Trial', popular: true },
    { name: 'Team', price: '$29.99', features: ['Everything in Pro', 'Team Collaboration', 'Admin Dashboard', 'Analytics', 'Custom Branding', 'API Access'], cta: 'Contact Sales', popular: false }
  ];

  return (
    <div style={{ padding: '80px 32px' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)', marginBottom: 32 }}>
        <FiArrowLeft size={16} /> Back to Home
      </Link>
      <h1 style={{ fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>Pricing</h1>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 48 }}>
        Choose the plan that fits your learning needs
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, maxWidth: 1000, margin: '0 auto' }}>
        {plans.map((plan, idx) => (
          <div key={idx} className="card" style={{
            padding: 32, textAlign: 'center',
            borderColor: plan.popular ? 'var(--accent)' : 'var(--border-color)',
            transform: plan.popular ? 'scale(1.05)' : 'none'
          }}>
            {plan.popular && (
              <div style={{
                background: 'var(--gradient-primary)', color: 'white',
                padding: '4px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                display: 'inline-block', marginBottom: 12
              }}>Most Popular</div>
            )}
            <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>{plan.name}</h3>
            <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 20, color: 'var(--accent)' }}>
              {plan.price}<span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)' }}>/month</span>
            </div>
            <ul style={{ textAlign: 'left', marginBottom: 24 }}>
              {plan.features.map((f, i) => (
                <li key={i} style={{ padding: '6px 0', fontSize: 14, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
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
  );
};

export default Pricing;
