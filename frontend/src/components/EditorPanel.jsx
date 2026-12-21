import React, { useMemo, useState } from 'react';
import {
  CURRENCIES,
  SERVICE_DOMAINS,
  UNIT_LABELS,
  computeTotals,
  formatMoney,
  getDueDateString
} from '../utils/invoiceLogic';

function CardChevron() {
  return (
    <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function EditorPanel({
  invoice,
  mobileHidden,
  onChangeField,
  onChangeItem,
  onAddItem,
  onRemoveItem,
  onAddPresetItem,
  onSaveDefaultProfile,
  onSaveDefaultBank,
  onShowToast
}) {
  const [openCards, setOpenCards] = useState([true, true, true, true, true, true, true]);
  const [activePresetTab, setActivePresetTab] = useState('marketing');
  const [activeDuePill, setActiveDuePill] = useState(15);

  const totals = useMemo(() => computeTotals(invoice), [invoice]);
  const cur = CURRENCIES[invoice.currency] || CURRENCIES.INR;

  const toggleCard = (idx) => {
    setOpenCards((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const setAllCards = (val) => {
    setOpenCards([val, val, val, val, val, val, val]);
  };

  const handleFileToDataUrl = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => cb(e.target.result);
    reader.readAsDataURL(file);
  };

  const currentDomain = SERVICE_DOMAINS[activePresetTab];

  return (
    <aside className={`editor-panel no-print ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="editor-toolbar-actions">
        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)' }}>
          Invoice Sections
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAllCards(true)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <span>Expand All</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAllCards(false)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
              <polyline points="18 15 12 9 6 15" />
            </svg>
            <span>Collapse All</span>
          </button>
        </div>
      </div>

      {/* CARD 1: INVOICE DETAILS & DATES */}
      <section className={`form-card ${openCards[0] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(0)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <h2>Invoice Details &amp; Dates</h2>
              <p>Invoice number, issue &amp; due dates, currency and status</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Invoice Number</label>
            <input
              type="text"
              className="input-field"
              placeholder="TD-2026-001"
              value={invoice.invoiceNumber}
              onChange={(e) => onChangeField('invoiceNumber', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Issue Date</label>
              <input
                type="date"
                className="input-field"
                value={invoice.issueDate}
                onChange={(e) => onChangeField('issueDate', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                className="input-field"
                value={invoice.dueDate}
                onChange={(e) => {
                  setActiveDuePill(null);
                  onChangeField('dueDate', e.target.value);
                }}
              />
            </div>
          </div>

          <div className="pills-container">
            {[
              { days: 0, label: 'Due on Receipt' },
              { days: 7, label: 'Net 7 Days' },
              { days: 15, label: 'Net 15 Days' },
              { days: 30, label: 'Net 30 Days' }
            ].map((p) => (
              <button
                key={p.days}
                type="button"
                className={`pill-btn pill-due-btn ${activeDuePill === p.days ? 'active' : ''}`}
                onClick={() => {
                  setActiveDuePill(p.days);
                  const baseDate = invoice.issueDate ? new Date(invoice.issueDate) : new Date();
                  if (!isNaN(baseDate.getTime())) {
                    baseDate.setDate(baseDate.getDate() + p.days);
                    onChangeField('dueDate', baseDate.toISOString().split('T')[0]);
                  } else {
                    onChangeField('dueDate', getDueDateString(p.days));
                  }
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            className="toggles-row"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              padding: '10px 14px',
              background: '#f8fafc',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid #cbd5e1',
              marginTop: 8
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.84rem', color: '#0f172a', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={Boolean(invoice.enableGst)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChangeField('enableGst', checked);
                  if (!checked && (invoice.taxType === 'gst-inter' || invoice.taxType === 'gst-intra')) {
                    onChangeField('taxType', 'none');
                  }
                }}
              />
              <span>Enable GST (GSTIN &amp; Tax Breakdown)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.84rem', color: '#0f172a', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={Boolean(invoice.enableSac)}
                onChange={(e) => onChangeField('enableSac', e.target.checked)}
              />
              <span>Enable SAC / HSN Code Column</span>
            </label>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Currency</label>
              <select
                className="select-field"
                value={invoice.currency}
                onChange={(e) => onChangeField('currency', e.target.value)}
              >
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="USD">USD ($) - US Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
                <option value="AED">AED - UAE Dirham</option>
                <option value="CAD">CAD ($) - Canadian Dollar</option>
                <option value="AUD">AUD ($) - Australian Dollar</option>
                <option value="SGD">SGD ($) - Singapore Dollar</option>
              </select>
            </div>
            <div className="form-group">
              <label>Payment Status</label>
              <select
                className="select-field"
                value={invoice.status}
                onChange={(e) => onChangeField('status', e.target.value)}
              >
                <option value="pending">Pending / Unpaid</option>
                <option value="paid">Paid (Show Paid Stamp)</option>
                <option value="draft">Draft</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* CARD 2: AGENCY PROFILE */}
      <section className={`form-card ${openCards[1] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(1)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div>
              <h2>Tessux Digital (Agency Profile)</h2>
              <p>Your agency address, GSTIN, PAN and branding</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: 10,
              background: '#f8fafc',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 6,
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0
                }}
              >
                {invoice.fromLogo ? (
                  <img src={invoice.fromLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <svg viewBox="0 0 36 36" fill="none" width="28" height="28">
                    <path d="M9 13h18v14H9z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="M9 13l3.5-4h11l3.5 4" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <polygon points="16 17 23 20 16 23" fill="#38bdf8" />
                  </svg>
                )}
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a' }}>Company Logo</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Embedded in all PDF exports</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <label className="btn btn-secondary btn-sm" style={{ margin: 0, cursor: 'pointer' }}>
                Upload
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    handleFileToDataUrl(e.target.files?.[0], (url) => {
                      onChangeField('fromLogo', url);
                      onShowToast('Custom logo uploaded', 'success');
                    });
                  }}
                />
              </label>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onChangeField('fromLogo', '/assets/tessux-logo.jpg');
                  onShowToast('Reset to Tessux Digital logo', 'success');
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Agency Name</label>
              <input type="text" className="input-field" value={invoice.fromName} onChange={(e) => onChangeField('fromName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Agency Tagline</label>
              <input type="text" className="input-field" value={invoice.fromTagline} onChange={(e) => onChangeField('fromTagline', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="input-field" value={invoice.fromEmail} onChange={(e) => onChangeField('fromEmail', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="text" className="input-field" value={invoice.fromPhone} onChange={(e) => onChangeField('fromPhone', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Office Address</label>
            <input type="text" className="input-field" value={invoice.fromAddress} onChange={(e) => onChangeField('fromAddress', e.target.value)} />
          </div>

          <div className="form-row-3">
            <div className="form-group">
              <label>City</label>
              <input type="text" className="input-field" value={invoice.fromCity} onChange={(e) => onChangeField('fromCity', e.target.value)} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input type="text" className="input-field" value={invoice.fromState} onChange={(e) => onChangeField('fromState', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Postal Code</label>
              <input type="text" className="input-field" value={invoice.fromZip} onChange={(e) => onChangeField('fromZip', e.target.value)} />
            </div>
          </div>

          {invoice.enableGst && (
            <div className="form-row">
              <div className="form-group">
                <label>GSTIN</label>
                <input type="text" className="input-field" value={invoice.fromGstin} onChange={(e) => onChangeField('fromGstin', e.target.value)} />
              </div>
              <div className="form-group">
                <label>PAN</label>
                <input type="text" className="input-field" value={invoice.fromPan} onChange={(e) => onChangeField('fromPan', e.target.value)} />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Website</label>
            <input type="text" className="input-field" value={invoice.fromWebsite} onChange={(e) => onChangeField('fromWebsite', e.target.value)} />
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={onSaveDefaultProfile} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Save as Default Agency Profile (PostgreSQL)
          </button>
        </div>
      </section>

      {/* CARD 3: CLIENT DETAILS */}
      <section className={`form-card ${openCards[2] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(2)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div>
              <h2>Billed To (Client / Organization)</h2>
              <p>Client name, brand/company, address &amp; tax ID</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Client / Company Name</label>
              <input type="text" className="input-field" placeholder="Apex Media & Tech Solutions" value={invoice.clientCompany} onChange={(e) => onChangeField('clientCompany', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Contact Person / Lead</label>
              <input type="text" className="input-field" placeholder="Alex Morgan" value={invoice.clientName} onChange={(e) => onChangeField('clientName', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="input-field" placeholder="alex@apexmedia.io" value={invoice.clientEmail} onChange={(e) => onChangeField('clientEmail', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="text" className="input-field" placeholder="+91 91234 56789" value={invoice.clientPhone} onChange={(e) => onChangeField('clientPhone', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Billing Address</label>
            <input type="text" className="input-field" placeholder="Tower B, Level 6, Tech Park" value={invoice.clientAddress} onChange={(e) => onChangeField('clientAddress', e.target.value)} />
          </div>

          <div className="form-row-3">
            <div className="form-group">
              <label>City</label>
              <input type="text" className="input-field" placeholder="Bengaluru" value={invoice.clientCity} onChange={(e) => onChangeField('clientCity', e.target.value)} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input type="text" className="input-field" placeholder="Karnataka" value={invoice.clientState} onChange={(e) => onChangeField('clientState', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Postal Code</label>
              <input type="text" className="input-field" placeholder="560100" value={invoice.clientZip} onChange={(e) => onChangeField('clientZip', e.target.value)} />
            </div>
          </div>

          {invoice.enableGst && (
            <div className="form-row">
              <div className="form-group">
                <label>Client GSTIN / Tax ID</label>
                <input type="text" className="input-field" placeholder="29XYZAB5678C1Z2" value={invoice.clientGstin} onChange={(e) => onChangeField('clientGstin', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Place of Supply</label>
                <input type="text" className="input-field" placeholder="29 - Karnataka" value={invoice.placeOfSupply} onChange={(e) => onChangeField('placeOfSupply', e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CARD 4: DELIVERABLES & SCOPE */}
      <section className={`form-card ${openCards[3] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(3)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            </div>
            <div>
              <h2>Deliverables &amp; Scope of Work</h2>
              <p>Tailored for Digital Marketing, Websites, Software, Apps &amp; Events</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
              Select Agency Service Domain:
            </div>
            <div className="preset-categories">
              {Object.keys(SERVICE_DOMAINS).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`preset-cat-btn ${key === activePresetTab ? 'active' : ''}`}
                  onClick={() => setActivePresetTab(key)}
                >
                  <span>{SERVICE_DOMAINS[key].name}</span>
                </button>
              ))}
            </div>
            <div className="presets-bar">
              {currentDomain?.items.map((p, idx) => {
                const cleanTitle = p.title.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+-\s+.*$/, '').trim();
                return (
                  <button key={idx} type="button" className="pill-btn" onClick={() => onAddPresetItem(p)}>
                    + {cleanTitle}{' '}
                    <span style={{ opacity: 0.75, fontSize: '0.68rem' }}>({UNIT_LABELS[p.unitType] || p.unitType})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`line-items-wrapper ${invoice.enableSac ? '' : 'hide-sac'}`}>
            {totals.items.map((item, index) => (
              <div className="item-row" key={item.id || index}>
                <div className="item-row-top">
                  <input
                    type="text"
                    className="input-field item-title-input"
                    placeholder="Service / Deliverable Scope Name"
                    value={item.title}
                    onChange={(e) => onChangeItem(index, 'title', e.target.value)}
                  />
                  <button type="button" className="btn-remove-item" onClick={() => onRemoveItem(index)} title="Remove Deliverable">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </div>

                <textarea
                  className="textarea-field item-desc-input"
                  placeholder="Deliverable details, milestones, technologies, scope coverage..."
                  rows={2}
                  value={item.desc || ''}
                  onChange={(e) => onChangeItem(index, 'desc', e.target.value)}
                />

                <div className="item-row-grid">
                  <div className="item-sac-col">
                    <label className="item-field-label">SAC Code</label>
                    <input
                      type="text"
                      className="input-field item-sac-input"
                      placeholder="998313"
                      value={item.sac || ''}
                      onChange={(e) => onChangeItem(index, 'sac', e.target.value)}
                    />
                  </div>
                  <div className="item-unit-col">
                    <label className="item-field-label">Billing Unit</label>
                    <select
                      className="select-field item-unittype-select"
                      value={item.unitType || 'none'}
                      onChange={(e) => onChangeItem(index, 'unitType', e.target.value)}
                    >
                      <option value="none">None</option>
                      <option value="fixed">Fixed Scope</option>
                      <option value="milestone">Milestone</option>
                      <option value="month">Monthly</option>
                      <option value="hours">Hourly</option>
                      <option value="days">Days</option>
                      <option value="event">Event</option>
                      <option value="campaign">Campaign</option>
                      <option value="units">Qty Units</option>
                    </select>
                  </div>
                  <div className="item-qty-col">
                    <label className="item-field-label">Duration / Qty</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      className="input-field item-qty-input"
                      value={invoice.items[index]?.qty ?? ''}
                      onChange={(e) => onChangeItem(index, 'qty', e.target.value)}
                    />
                  </div>
                  <div className="item-rate-col">
                    <label className="item-field-label">Fee ({cur.symbol})</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      className="input-field item-rate-input"
                      value={invoice.items[index]?.rate ?? ''}
                      onChange={(e) => onChangeItem(index, 'rate', e.target.value)}
                    />
                  </div>
                  <div className="item-disc-col">
                    <label className="item-field-label">Disc %</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      max="100"
                      className="input-field item-disc-input"
                      value={invoice.items[index]?.discount ?? ''}
                      onChange={(e) => onChangeItem(index, 'discount', e.target.value)}
                    />
                  </div>
                  <div className="item-amount-col">
                    <label className="item-field-label" style={{ textAlign: 'right' }}>
                      Line Total
                    </label>
                    <div className="item-line-total">{formatMoney(item.lineTotal, invoice.currency)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={onAddItem} style={{ alignSelf: 'flex-start' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Custom Deliverable / Scope</span>
          </button>
        </div>
      </section>

      {/* CARD 5: TAXES, DISCOUNTS & TOTALS */}
      <section className={`form-card ${openCards[4] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(4)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <line x1="19" y1="5" x2="5" y2="19" />
                <circle cx="6.5" cy="6.5" r="2.5" />
                <circle cx="17.5" cy="17.5" r="2.5" />
              </svg>
            </div>
            <div>
              <h2>Tax, Discounts &amp; Totals</h2>
              <p>Automatic GST calculations, ad spend/server fees &amp; amount in words</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Tax Mode</label>
              <select className="select-field" value={invoice.taxType} onChange={(e) => onChangeField('taxType', e.target.value)}>
                <option value="none">No Tax / Tax Exempt (0%)</option>
                <option value="flat">Flat Tax / VAT (%)</option>
                {invoice.enableGst && <option value="gst-inter">GST Interstate (IGST 18%)</option>}
                {invoice.enableGst && <option value="gst-intra">GST Intrastate (CGST 9% + SGST 9%)</option>}
              </select>
            </div>

            {invoice.enableGst && (invoice.taxType === 'gst-intra' || invoice.taxType === 'gst-inter') && (
              <div className="form-group">
                <label>GST Total Rate (%)</label>
                <input type="number" className="input-field" min="0" max="100" value={invoice.gstRate} onChange={(e) => onChangeField('gstRate', e.target.value)} />
              </div>
            )}

            {invoice.taxType === 'flat' && (
              <div className="form-group">
                <label>Tax Rate (%)</label>
                <input type="number" className="input-field" min="0" max="100" value={invoice.flatTaxRate} onChange={(e) => onChangeField('flatTaxRate', e.target.value)} />
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Overall Discount</label>
              <select className="select-field" value={invoice.overallDiscountType} onChange={(e) => onChangeField('overallDiscountType', e.target.value)}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount</option>
              </select>
            </div>
            <div className="form-group">
              <label>Discount Value</label>
              <input type="number" className="input-field" min="0" value={invoice.overallDiscountValue} onChange={(e) => onChangeField('overallDiscountValue', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Additional Fee Label <span className="hint">Ad Spend / Cloud / Venue</span>
              </label>
              <input type="text" className="input-field" value={invoice.additionalFeeLabel} onChange={(e) => onChangeField('additionalFeeLabel', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Additional Fee Amount</label>
              <input type="number" className="input-field" min="0" value={invoice.shipping} onChange={(e) => onChangeField('shipping', e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ paddingTop: 2 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#0f172a', fontSize: '0.8rem' }}>
              <input type="checkbox" checked={Boolean(invoice.roundOff)} onChange={(e) => onChangeField('roundOff', e.target.checked)} />
              <span>Round off total to nearest integer</span>
            </label>
          </div>

          <div className="summary-box">
            <div className="summary-line">
              <span>Subtotal:</span>
              <span className="value">{formatMoney(totals.subtotal, invoice.currency)}</span>
            </div>
            <div className="summary-line">
              <span>Discount:</span>
              <span className="value" style={{ color: '#ef4444' }}>
                {totals.discountAmount > 0 ? `- ${formatMoney(totals.discountAmount, invoice.currency)}` : formatMoney(0, invoice.currency)}
              </span>
            </div>
            <div className="summary-line">
              <span>Tax Total:</span>
              <span className="value">+ {formatMoney(totals.taxTotal, invoice.currency)}</span>
            </div>
            <div className="summary-line total">
              <span>Final Grand Total:</span>
              <span className="value">{formatMoney(totals.grandTotal, invoice.currency)}</span>
            </div>
          </div>

          <div className="amount-words-box">
            <strong>In Words:</strong>
            <span>{totals.words}</span>
          </div>
        </div>
      </section>

      {/* CARD 6: BANK & UPI */}
      <section className={`form-card ${openCards[5] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(5)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
            </div>
            <div>
              <h2>Bank Wire &amp; UPI Payment Details</h2>
              <p>Default: State Bank Of India • Aditya A B • GPay/PhonePe: 6383258945</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: 12,
              background: '#f8fafc',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={invoice.qrImage || '/assets/payment-qr.png'}
                alt="Payment QR"
                style={{ width: 60, height: 60, borderRadius: 4, objectFit: 'contain', background: '#fff', border: '1px solid #cbd5e1', padding: 2 }}
              />
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>Google Pay / UPI QR (Aditya A B)</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Embedded in all PDF and print invoices</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <label className="btn btn-secondary btn-sm" style={{ margin: 0, cursor: 'pointer' }}>
                Upload Custom QR
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    handleFileToDataUrl(e.target.files?.[0], (url) => {
                      onChangeField('qrImage', url);
                      onChangeField('qrMode', 'official');
                      onShowToast('Custom payment QR code uploaded', 'success');
                    });
                  }}
                />
              </label>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onChangeField('qrImage', '/assets/payment-qr.png');
                  onChangeField('qrMode', 'official');
                  onShowToast('Reset to official PhonePe QR', 'success');
                }}
              >
                Reset QR
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bank Name</label>
              <input type="text" className="input-field" value={invoice.bankName} onChange={(e) => onChangeField('bankName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Account Holder Name</label>
              <input type="text" className="input-field" value={invoice.accName} onChange={(e) => onChangeField('accName', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Account Number</label>
              <input type="text" className="input-field" value={invoice.accNumber} onChange={(e) => onChangeField('accNumber', e.target.value)} />
            </div>
            <div className="form-group">
              <label>GPay / PhonePe Mobile No</label>
              <input type="text" className="input-field" value={invoice.gpayPhone} onChange={(e) => onChangeField('gpayPhone', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>UPI ID (VPA)</label>
              <input type="text" className="input-field" value={invoice.upiId} onChange={(e) => onChangeField('upiId', e.target.value)} />
            </div>
            <div className="form-group">
              <label>QR Code Mode</label>
              <select className="select-field" value={invoice.qrMode} onChange={(e) => onChangeField('qrMode', e.target.value)}>
                <option value="official">Official PhonePe QR (Aditya A B)</option>
                <option value="dynamic">Dynamic Live Amount QR (Auto-Generates)</option>
                <option value="none">No QR Code</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                IFSC Code <span className="hint">Optional</span>
              </label>
              <input type="text" className="input-field" value={invoice.ifsc} onChange={(e) => onChangeField('ifsc', e.target.value)} />
            </div>
            <div className="form-group">
              <label>
                Branch <span className="hint">Optional</span>
              </label>
              <input type="text" className="input-field" value={invoice.branch} onChange={(e) => onChangeField('branch', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#0f172a', fontSize: '0.8rem' }}>
              <input type="checkbox" checked={invoice.showUpiQr !== false} onChange={(e) => onChangeField('showUpiQr', e.target.checked)} />
              <span>Display Payment &amp; QR Block on Invoice</span>
            </label>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSaveDefaultBank}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Save as Default Bank &amp; QR</span>
            </button>
          </div>
        </div>
      </section>

      {/* CARD 7: NOTES, TERMS & SIGNATURE */}
      <section className={`form-card ${openCards[6] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(6)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div>
              <h2>Milestone Terms, Notes &amp; Signature</h2>
              <p>Agency milestones, IP transfer terms and authorized sign</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Notes to Client</label>
            <textarea className="textarea-field" rows={2} value={invoice.notes} onChange={(e) => onChangeField('notes', e.target.value)} />
          </div>

          <div className="form-group">
            <label>Terms &amp; Conditions</label>
            <textarea className="textarea-field" rows={3} value={invoice.terms} onChange={(e) => onChangeField('terms', e.target.value)} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Signatory Label</label>
              <input type="text" className="input-field" value={invoice.signatoryName} onChange={(e) => onChangeField('signatoryName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Designation / Title</label>
              <input type="text" className="input-field" value={invoice.signatoryTitle} onChange={(e) => onChangeField('signatoryTitle', e.target.value)} />
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
