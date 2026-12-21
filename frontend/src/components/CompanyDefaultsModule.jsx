import React, { useState } from 'react';

export default function CompanyDefaultsModule({ profile, onSaveProfile, onExportJson, onShowToast }) {
  const [form, setForm] = useState({ ...profile });
  const [saving, setSaving] = useState(false);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleFile = (file, field, label) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setField(field, e.target.result);
      onShowToast(`${label} updated`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-content-scroll">
      <form className="dash-grid-2" onSubmit={handleSubmit}>
        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Owner Company Profile (TESSUX DIGITAL PRIVATE LIMITED)</h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12, background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={form.logo || '/assets/tessux-logo.jpg'}
                alt="Company Logo"
                style={{ width: 52, height: 52, borderRadius: 8, background: '#fff', padding: 3, objectFit: 'contain' }}
              />
              <div>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>Official Company Logo</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>Used across Invoices &amp; Onboarding Forms</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <label className="btn btn-secondary btn-sm" style={{ margin: 0, cursor: 'pointer' }}>
                Upload
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files?.[0], 'logo', 'Company logo')} />
              </label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setField('logo', '/assets/tessux-logo.jpg')}>
                Reset
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Legal Company Name</label>
              <input type="text" className="input-field" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Tagline / Services</label>
              <input type="text" className="input-field" value={form.tagline || ''} onChange={(e) => setField('tagline', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Official Email</label>
              <input type="email" className="input-field" value={form.email || ''} onChange={(e) => setField('email', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="text" className="input-field" value={form.phone || ''} onChange={(e) => setField('phone', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Registered Office Address</label>
            <input type="text" className="input-field" value={form.address || ''} onChange={(e) => setField('address', e.target.value)} />
          </div>

          <div className="form-row-3">
            <div className="form-group">
              <label>City</label>
              <input type="text" className="input-field" value={form.city || ''} onChange={(e) => setField('city', e.target.value)} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input type="text" className="input-field" value={form.state || ''} onChange={(e) => setField('state', e.target.value)} />
            </div>
            <div className="form-group">
              <label>PIN / Zip</label>
              <input type="text" className="input-field" value={form.zip || ''} onChange={(e) => setField('zip', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>GSTIN (Optional)</label>
              <input type="text" className="input-field" value={form.gstin || ''} onChange={(e) => setField('gstin', e.target.value)} />
            </div>
            <div className="form-group">
              <label>PAN (Optional)</label>
              <input type="text" className="input-field" value={form.pan || ''} onChange={(e) => setField('pan', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Bank Wire, UPI QR &amp; Authorized Signatory</h3>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bank Name</label>
              <input type="text" className="input-field" value={form.bankName || ''} onChange={(e) => setField('bankName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Account Holder</label>
              <input type="text" className="input-field" value={form.accName || ''} onChange={(e) => setField('accName', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Account Number</label>
              <input type="text" className="input-field" value={form.accNumber || ''} onChange={(e) => setField('accNumber', e.target.value)} />
            </div>
            <div className="form-group">
              <label>IFSC Code</label>
              <input type="text" className="input-field" value={form.ifsc || ''} onChange={(e) => setField('ifsc', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>UPI ID (VPA)</label>
              <input type="text" className="input-field" value={form.upiId || ''} onChange={(e) => setField('upiId', e.target.value)} />
            </div>
            <div className="form-group">
              <label>GPay / PhonePe No</label>
              <input type="text" className="input-field" value={form.gpayPhone || ''} onChange={(e) => setField('gpayPhone', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Authorized Signatory Name</label>
              <input type="text" className="input-field" value={form.signatoryName || ''} onChange={(e) => setField('signatoryName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Signatory Designation</label>
              <input type="text" className="input-field" value={form.signatoryTitle || ''} onChange={(e) => setField('signatoryTitle', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
              Export Full JSON Backup
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving Defaults...' : 'Save Default Company Data'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
