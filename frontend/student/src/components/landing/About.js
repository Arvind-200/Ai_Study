import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

const About = () => {
  return (
    <div style={{ padding: '80px 32px', maxWidth: 800, margin: '0 auto' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)', marginBottom: 32 }}>
        <FiArrowLeft size={16} /> Back to Home
      </Link>
      <h1 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>About StudyAI</h1>
      <div className="card" style={{ lineHeight: 1.8 }}>
        <p style={{ marginBottom: 16 }}>
          StudyAI is a next-generation AI-powered learning platform designed to help students
          study smarter, not harder. We combine cutting-edge artificial intelligence with proven
          learning methodologies to create an personalized study experience.
        </p>
        <p style={{ marginBottom: 16 }}>
          Our platform features AI chat assistance, intelligent quiz generation, flashcard creation,
          study plan generation, and comprehensive note management — all powered by Google's Gemini AI.
        </p>
        <h3 style={{ fontSize: 20, fontWeight: 600, margin: '24px 0 12px' }}>Our Mission</h3>
        <p style={{ marginBottom: 16 }}>
          To democratize access to AI-powered education tools and help every student reach their
          full potential through personalized, adaptive learning experiences.
        </p>
        <h3 style={{ fontSize: 20, fontWeight: 600, margin: '24px 0 12px' }}>Technology</h3>
        <p>
          Built with React, Angular, Node.js, MongoDB, and Google Gemini AI. Our platform is
            designed for performance, scalability, and an exceptional user experience.
        </p>
      </div>
    </div>
  );
};

export default About;
