import React, { useState } from 'react';

export default function LoginOverlay({ onLogin, reason }) {
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState(reason || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter your admin password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onLogin(password.trim(), remember);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="auth-overlay" className="auth-overlay">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo-svg-wrap" style={{ background: '#fff', borderRadius: 10, padding: 3, overflow: 'hidden', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src="/assets/tessux-logo.jpg" alt="Tessux Digital Private Limited" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div className="auth-brand-text">
            <h2>TessuxBooks</h2>
            <span className="auth-tag">TESSUX DIGITAL PRIVATE LIMITED</span>
          </div>
        </div>

        <div className="auth-header-desc">
          <h3>Admin Unlock</h3>
          <p>Enter your local admin password to access the studio</p>
        </div>

        {error && <div className="auth-error-box">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="on">
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="auth-password">Admin Password</label>
            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" className="auth-field-icon">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showPwd ? 'text' : 'password'}
                id="auth-password"
                className="input-field auth-input"
                placeholder="Enter admin password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
              <button
                type="button"
                className="btn-toggle-pwd"
                onClick={() => setShowPwd((v) => !v)}
                title="Show / Hide Password"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div className="auth-options-row">
            <label className="auth-checkbox-label">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Remember login on this browser</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setPassword('Admin@87454786');
                setError('');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#38bdf8',
                fontSize: '0.75rem',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Auto-fill pass
            </button>
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span>{submitting ? 'Unlocking...' : 'Unlock Studio'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
