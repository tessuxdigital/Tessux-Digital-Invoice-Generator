import React, { useEffect, useState } from 'react';

export default function LoginOverlay({ onCheckSetupStatus, onSetup, onLogin, reason }) {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState(reason || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await onCheckSetupStatus();
        if (active) setNeedsSetup(Boolean(res?.needsSetup));
      } catch {
        if (active) setNeedsSetup(false);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [onCheckSetupStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (!cleanUser) {
      setError('Please enter your username.');
      return;
    }
    if (!cleanPass) {
      setError('Please enter your password.');
      return;
    }

    if (needsSetup) {
      if (cleanUser.length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
      if (cleanPass.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (cleanPass !== confirmPassword.trim()) {
        setError('Passwords do not match.');
        return;
      }
    }

    setError('');
    setSubmitting(true);
    try {
      if (needsSetup) {
        await onSetup(cleanUser, cleanPass, remember);
        setNeedsSetup(false);
      } else {
        await onLogin(cleanUser, cleanPass, remember);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
      // Re-check setup status in case setup was completed elsewhere
      try {
        const status = await onCheckSetupStatus();
        setNeedsSetup(Boolean(status?.needsSetup));
      } catch {
        // ignore
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="auth-overlay" className="auth-overlay">
      <div className="auth-card">
        <div className="auth-brand">
          <div
            className="auth-logo-svg-wrap"
            style={{
              background: '#fff',
              borderRadius: 10,
              padding: 3,
              overflow: 'hidden',
              width: 48,
              height: 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img
              src="/assets/tessux-logo.jpg"
              alt="Tessux Digital Private Limited"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <div className="auth-brand-text">
            <h2>TessuxBooks</h2>
            <span className="auth-tag">TESSUX DIGITAL PRIVATE LIMITED</span>
          </div>
        </div>

        {checking ? (
          <div style={{ textAlign: 'center', padding: '28px 0', color: '#64748b', fontSize: '0.9rem' }}>
            Checking workspace security status...
          </div>
        ) : (
          <>
            <div className="auth-header-desc">
              <h3>{needsSetup ? 'One-Time Admin Setup' : 'Sign In to TessuxBooks'}</h3>
              <p>
                {needsSetup
                  ? 'Set your admin username and password. This setup closes permanently once saved.'
                  : 'Enter your username and password to access your workspace'}
              </p>
            </div>

            {needsSetup && (
              <div
                style={{
                  background: '#ecfeff',
                  border: '1px solid #a5f3fc',
                  color: '#0e7490',
                  borderRadius: 8,
                  padding: '9px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  marginBottom: 14
                }}
              >
                First-time setup: After saving these credentials, only standard login will be available.
              </div>
            )}

            {error && <div className="auth-error-box">{error}</div>}

            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label htmlFor="auth-username">Username</label>
                <div className="auth-input-wrap">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    width="16"
                    height="16"
                    className="auth-field-icon"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    type="text"
                    id="auth-username"
                    className="input-field auth-input"
                    placeholder={needsSetup ? 'Choose username (min 3 chars)' : 'Enter username'}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: needsSetup ? 14 : 16 }}>
                <label htmlFor="auth-password">Password</label>
                <div className="auth-input-wrap">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    width="16"
                    height="16"
                    className="auth-field-icon"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    id="auth-password"
                    className="input-field auth-input"
                    placeholder={needsSetup ? 'Create strong password (min 6 chars)' : 'Enter password'}
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              {needsSetup && (
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label htmlFor="auth-confirm-password">Confirm Password</label>
                  <div className="auth-input-wrap">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      width="16"
                      height="16"
                      className="auth-field-icon"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      id="auth-confirm-password"
                      className="input-field auth-input"
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-options-row" style={{ justifyContent: 'flex-start' }}>
                <label className="auth-checkbox-label">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  <span>Remember login on this browser</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                <span>
                  {submitting
                    ? needsSetup
                      ? 'Saving Admin Credentials...'
                      : 'Signing In...'
                    : needsSetup
                      ? 'Save Credentials & Enter Studio'
                      : 'Sign In'}
                </span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
