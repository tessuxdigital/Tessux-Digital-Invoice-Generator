import React, { useState } from 'react';

export default function SecurityModule({
  currentUsername,
  pgConnected,
  invoiceCount,
  onboardingCount,
  autoLockMinutes,
  onUpdateCredentials,
  onChangeAutoLock,
  onLockNow
}) {
  const [username, setUsername] = useState(currentUsername || '');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateCredentials({
        username: username.trim() || currentUsername || '',
        currentPassword: currentPwd,
        newPassword: newPwd,
        autoLockMinutes
      });
      setCurrentPwd('');
      setNewPwd('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-content-scroll">
      <div className="dash-grid-2">
        <form className="dash-module-card" onSubmit={handleSave}>
          <div className="dash-card-head">
            <h3>Admin Credentials Settings</h3>
          </div>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              required
            />
          </div>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="Required when changing password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="Leave blank to keep current password (min 6 chars)"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} disabled={saving}>
            {saving ? 'Updating...' : 'Update Credentials'}
          </button>
        </form>

        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Session &amp; Vault Protection</h3>
          </div>
          <div className="sec-info-card" style={{ margin: 0 }}>
            <div className="sec-info-row">
              <span style={{ color: 'var(--text-dim)' }}>Signed In As:</span>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{currentUsername || '-'}</span>
            </div>
            <div className="sec-info-row">
              <span style={{ color: 'var(--text-dim)' }}>Auth Mode:</span>
              <span style={{ color: '#059669', fontWeight: 700 }}>
                {pgConnected ? '.NET 8 JWT + PostgreSQL' : 'Local Admin Auth + Browser Vault'}
              </span>
            </div>
            <div className="sec-info-row">
              <span style={{ color: 'var(--text-dim)' }}>Saved Invoices:</span>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{invoiceCount}</span>
            </div>
            <div className="sec-info-row">
              <span style={{ color: 'var(--text-dim)' }}>Saved Onboarding Docs:</span>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{onboardingCount}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Auto-Lock Inactivity Timeout:</span>
            <select
              className="select-field"
              style={{ width: 175 }}
              value={autoLockMinutes}
              onChange={(e) => onChangeAutoLock(parseInt(e.target.value, 10))}
            >
              <option value={15}>15 Minutes</option>
              <option value={30}>30 Minutes</option>
              <option value={60}>1 Hour</option>
              <option value={0}>Disabled (Manual Only)</option>
            </select>
          </div>

          <button type="button" className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start' }} onClick={onLockNow}>
            Lock TessuxBooks Now
          </button>
        </div>
      </div>
    </div>
  );
}
