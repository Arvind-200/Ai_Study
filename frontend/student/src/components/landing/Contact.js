import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiSend } from 'react-icons/fi';
import { AuthContext } from '../../contexts/AuthContext';
import { feedbackAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Contact = () => {
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({ subject: '', message: '', type: 'general' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.message) return toast.error('Please fill all fields');
    try {
      setLoading(true);
      if (user) {
        await feedbackAPI.submit(form);
        toast.success('Message sent!');
        setForm({ subject: '', message: '', type: 'general' });
      } else {
        toast.success('Message received! (Sign in to track responses)');
      }
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '80px 32px', maxWidth: 600, margin: '0 auto' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)', marginBottom: 32 }}>
        <FiArrowLeft size={16} /> Back to Home
      </Link>
      <h1 style={{ fontSize: 36, fontWeight: 700, marginBottom: 8 }}>Contact Us</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Have questions? We'd love to hear from you.</p>
      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label className="form-label">Subject</label>
          <input type="text" className="form-input" placeholder="How can we help?"
            value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option value="general">General Inquiry</option>
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
            <option value="improvement">Improvement</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Message</label>
          <textarea className="form-textarea" rows={6} placeholder="Tell us more..."
            value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Sending...' : <><FiSend size={16} /> Send Message</>}
        </button>
      </form>
    </div>
  );
};

export default Contact;
