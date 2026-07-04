import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="auth-container">
      <div className="auth-card glass animate-scale-in" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 80, marginBottom: 16 }}>404</div>
        <h2 className="auth-title">Page Not Found</h2>
        <p className="auth-subtitle">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
