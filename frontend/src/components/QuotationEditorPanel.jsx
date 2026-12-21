import React, { useMemo, useState } from 'react';
import { CURRENCIES, formatMoney } from '../utils/invoiceLogic';
import { QUOTATION_PURPOSES, computeCommonQuotationTotals } from '../utils/quotationData';

function CardChevron() {
  return (
    <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function QuotationEditorPanel({
  quote,
  mobileHidden,
  onSelectPurpose,
  onAddPresetItem,
  onChangeField,
  onChangeItem,
  onAddItem,
  onRemoveItem,
  onSyncCompanyDefaults
}) {
  const [openCards, setOpenCards] = useState([true, true, true, true, true, true]);
  const totals = useMemo(() => computeCommonQuotationTotals(quote), [quote]);
  const cur = CURRENCIES[quote.currency] || CURRENCIES.INR;

  const activePurpose = useMemo(
    () => QUOTATION_PURPOSES.find((p) => p.id === quote.purpose) || QUOTATION_PURPOSES[0],
    [quote.purpose]
  );

  const toggleCard = (idx) => {
    setOpenCards((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <aside className={`editor-panel no-print ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="editor-toolbar-actions">
        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)' }}>
          Quotation Builder
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOpenCards([true, true, true, true, true, true])}
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Expand All
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOpenCards([false, false, false, false, false, false])}
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* CARD 1: PURPOSE & METADATA */}
      <section className={`form-card ${openCards[0] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(0)}>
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
              <h2>Purpose &amp; Quote Details</h2>
              <p>General, events, branding, photo/video, tech or marketing</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Quotation Category / Purpose</label>
            <div className="pills-container">
              {QUOTATION_PURPOSES.map((purpose) => (
                <button
                  key={purpose.id}
                  type="button"
                  className={`pill-btn ${quote.purpose === purpose.id ? 'active' : ''}`}
                  onClick={() => onSelectPurpose(purpose.id)}
                >
                  {purpose.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Quotation Number</label>
              <input
                type="text"
                className="input-field"
                value={quote.quoteNumber || ''}
                onChange={(e) => onChangeField('quoteNumber', e.target.value)}
                placeholder="TD-QT-2026-001"
              />
            </div>
            <div className="form-group">
              <label>Inquiry / Reference #</label>
              <input
                type="text"
                className="input-field"
                value={quote.referenceNo || ''}
                onChange={(e) => onChangeField('referenceNo', e.target.value)}
                placeholder="RFP / Email Ref (Optional)"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Proposal Subject / Heading</label>
            <input
              type="text"
              className="input-field"
              value={quote.subject || ''}
              onChange={(e) => onChangeField('subject', e.target.value)}
              placeholder="Commercial Quotation & Service Proposal"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Issue Date</label>
              <input
                type="date"
                className="input-field"
                value={quote.issueDate || ''}
                onChange={(e) => onChangeField('issueDate', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Valid Until</label>
              <input
                type="date"
                className="input-field"
                value={quote.validUntil || ''}
                onChange={(e) => onChangeField('validUntil', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Currency</label>
              <select
                className="select-field"
                value={quote.currency || 'INR'}
                onChange={(e) => onChangeField('currency', e.target.value)}
              >
                {Object.entries(CURRENCIES).map(([code, meta]) => (
                  <option key={code} value={code}>
                    {code} ({meta.symbol})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Quote Status</label>
              <select
                className="select-field"
                value={quote.status || 'draft'}
                onChange={(e) => onChangeField('status', e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent to Client</option>
                <option value="accepted">Accepted / Approved</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* CARD 2: OWNER / FROM COMPANY DETAILS */}
      <section className={`form-card ${openCards[1] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(1)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M3 21h18M5 21V7l8-4 6 4v14M9 21v-4h4v4" />
              </svg>
            </div>
            <div>
              <h2>From — Company Details</h2>
              <p>{quote.fromName || 'TESSUX DIGITAL PRIVATE LIMITED'}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          {onSyncCompanyDefaults && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onSyncCompanyDefaults}>
                Load Saved Company Defaults
              </button>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Company Legal Name</label>
              <input
                type="text"
                className="input-field"
                value={quote.fromName || ''}
                onChange={(e) => onChangeField('fromName', e.target.value)}
                placeholder="TESSUX DIGITAL PRIVATE LIMITED"
              />
            </div>
            <div className="form-group">
              <label>Company Tagline</label>
              <input
                type="text"
                className="input-field"
                value={quote.fromTagline || ''}
                onChange={(e) => onChangeField('fromTagline', e.target.value)}
                placeholder="Digital Marketing • Software & Web • Events"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Registered Office Address</label>
            <textarea
              className="textarea-field"
              rows={2}
              value={quote.fromAddress || ''}
              onChange={(e) => onChangeField('fromAddress', e.target.value)}
              placeholder="31, Triveni West, Kalapatti Road, Coimbatore, Tamil Nadu 641048, India"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Company Email</label>
              <input
                type="email"
                className="input-field"
                value={quote.fromEmail || ''}
                onChange={(e) => onChangeField('fromEmail', e.target.value)}
                placeholder="contact@tessuxdigital.com"
              />
            </div>
            <div className="form-group">
              <label>Company Phone</label>
              <input
                type="text"
                className="input-field"
                value={quote.fromPhone || ''}
                onChange={(e) => onChangeField('fromPhone', e.target.value)}
                placeholder="+91 63832 58945"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Website</label>
              <input
                type="text"
                className="input-field"
                value={quote.fromWebsite || ''}
                onChange={(e) => onChangeField('fromWebsite', e.target.value)}
                placeholder="www.tessuxdigital.com"
              />
            </div>
            <div className="form-group">
              <label>Company GSTIN (Optional)</label>
              <input
                type="text"
                className="input-field"
                value={quote.fromGstin || ''}
                onChange={(e) => onChangeField('fromGstin', e.target.value)}
                placeholder="33XXXXX0000X1Z5"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CARD 3: PREPARED FOR (CLIENT DETAILS) */}
      <section className={`form-card ${openCards[2] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(2)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div>
              <h2>Prepared For (Client)</h2>
              <p>{quote.clientCompany || quote.clientName || 'Prospect company & contact details'}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Client Company / Brand</label>
              <input
                type="text"
                className="input-field"
                value={quote.clientCompany || ''}
                onChange={(e) => onChangeField('clientCompany', e.target.value)}
                placeholder="Client Organization Pvt Ltd"
              />
            </div>
            <div className="form-group">
              <label>Attention / Contact Person</label>
              <input
                type="text"
                className="input-field"
                value={quote.clientName || ''}
                onChange={(e) => onChangeField('clientName', e.target.value)}
                placeholder="Contact Person Name"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Client Email</label>
              <input
                type="email"
                className="input-field"
                value={quote.clientEmail || ''}
                onChange={(e) => onChangeField('clientEmail', e.target.value)}
                placeholder="client@company.com"
              />
            </div>
            <div className="form-group">
              <label>Client Phone</label>
              <input
                type="text"
                className="input-field"
                value={quote.clientPhone || ''}
                onChange={(e) => onChangeField('clientPhone', e.target.value)}
                placeholder="+91 98XXX XXXXX"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Client Address / City</label>
              <input
                type="text"
                className="input-field"
                value={quote.clientAddress || ''}
                onChange={(e) => onChangeField('clientAddress', e.target.value)}
                placeholder="City, State, PIN"
              />
            </div>
            <div className="form-group">
              <label>Client GSTIN / Tax ID</label>
              <input
                type="text"
                className="input-field"
                value={quote.clientGstin || ''}
                onChange={(e) => onChangeField('clientGstin', e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CARD 4: DELIVERABLES & QUOTED LINE ITEMS */}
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
              <h2>Quoted Deliverables &amp; Pricing</h2>
              <p>
                {totals.items.length} line item(s) · {formatMoney(totals.subtotal, quote.currency)}
              </p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Quick Add Presets ({activePurpose.label})</label>
            <div className="pills-container">
              {activePurpose.presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="pill-btn"
                  onClick={() => onAddPresetItem(preset)}
                >
                  + {preset.title}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              background: '#f8fafc',
              borderRadius: '6px',
              border: '1px solid #e2e8f0'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={quote.showUnitCol !== false}
                onChange={(e) => onChangeField('showUnitCol', e.target.checked)}
              />
              <span>Show Qty / Unit column on Quotation PDF</span>
            </label>
          </div>

          <div className="line-items-wrapper">
            {totals.items.map((item, idx) => (
              <div key={item.id || idx} className="item-row">
                <div className="item-row-top">
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', minWidth: 24 }}>
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    className="input-field item-title-input"
                    value={item.title || ''}
                    onChange={(e) => onChangeItem(item.id, 'title', e.target.value)}
                    placeholder="Service / Deliverable title"
                  />
                  <button
                    type="button"
                    className="btn-remove-item"
                    onClick={() => onRemoveItem(item.id)}
                    title="Remove Item"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>

                <textarea
                  rows={2}
                  className="textarea-field item-desc-input"
                  value={item.desc || ''}
                  onChange={(e) => onChangeItem(item.id, 'desc', e.target.value)}
                  placeholder="Scope description, specs, timeline or deliverables..."
                />

                <div className="item-row-grid">
                  <div>
                    <label className="item-field-label">Unit / Freq</label>
                    <input
                      type="text"
                      className="input-field"
                      value={item.unit || ''}
                      onChange={(e) => onChangeItem(item.id, 'unit', e.target.value)}
                      placeholder="Fixed / Days"
                    />
                  </div>
                  <div>
                    <label className="item-field-label">Qty</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className="input-field"
                      value={item.qty ?? 1}
                      onChange={(e) => onChangeItem(item.id, 'qty', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="item-field-label">Rate ({cur.symbol})</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-field"
                      value={item.rate ?? 0}
                      onChange={(e) => onChangeItem(item.id, 'rate', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="item-field-label">Disc %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      className="input-field"
                      value={item.discount ?? 0}
                      onChange={(e) => onChangeItem(item.id, 'discount', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="item-field-label">Line Total</label>
                    <div className="item-line-total">{formatMoney(item.lineTotal, quote.currency)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={onAddItem}>
            + Add Quoted Deliverable
          </button>
        </div>
      </section>

      {/* CARD 5: TAX, DISCOUNT, ADVANCE & TOTALS */}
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
              <h2>Tax, Discount &amp; Advance</h2>
              <p>Grand Total: {formatMoney(totals.grandTotal, quote.currency)}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Overall Discount Type</label>
              <select
                className="select-field"
                value={quote.discountType || 'percent'}
                onChange={(e) => onChangeField('discountType', e.target.value)}
              >
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Flat Amount ({cur.symbol})</option>
              </select>
            </div>
            <div className="form-group">
              <label>Overall Discount Value</label>
              <input
                type="number"
                min="0"
                step="0.5"
                className="input-field"
                value={quote.discountValue ?? 0}
                onChange={(e) => onChangeField('discountValue', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Additional Charges Label</label>
              <input
                type="text"
                className="input-field"
                value={quote.additionalFeeLabel || ''}
                onChange={(e) => onChangeField('additionalFeeLabel', e.target.value)}
                placeholder="Travel / Logistics / Setup"
              />
            </div>
            <div className="form-group">
              <label>Additional Charges ({cur.symbol})</label>
              <input
                type="number"
                min="0"
                step="1"
                className="input-field"
                value={quote.additionalFee ?? 0}
                onChange={(e) => onChangeField('additionalFee', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Booking Advance (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="5"
                className="input-field"
                value={quote.advancePercent ?? 50}
                onChange={(e) => onChangeField('advancePercent', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ justifyContent: 'flex-end', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', textTransform: 'none' }}>
                <input
                  type="checkbox"
                  checked={Boolean(quote.enableTax)}
                  onChange={(e) => onChangeField('enableTax', e.target.checked)}
                />
                <span>Include GST / Tax</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', textTransform: 'none' }}>
                <input
                  type="checkbox"
                  checked={Boolean(quote.roundOff)}
                  onChange={(e) => onChangeField('roundOff', e.target.checked)}
                />
                <span>Round Off Grand Total</span>
              </label>
            </div>
          </div>

          {quote.enableTax && (
            <div className="form-row">
              <div className="form-group">
                <label>Tax Label</label>
                <input
                  type="text"
                  className="input-field"
                  value={quote.taxLabel || 'GST'}
                  onChange={(e) => onChangeField('taxLabel', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  step="0.5"
                  className="input-field"
                  value={quote.taxRate ?? 18}
                  onChange={(e) => onChangeField('taxRate', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CARD 6: TERMS, BANK INFO & SIGNATORY */}
      <section className={`form-card ${openCards[5] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(5)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div>
              <h2>Terms, Bank Details &amp; Signatory</h2>
              <p>Commercial notes &amp; payment instructions</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              background: '#f8fafc',
              borderRadius: '6px',
              border: '1px solid #e2e8f0'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={quote.showPaymentBlock !== false}
                onChange={(e) => onChangeField('showPaymentBlock', e.target.checked)}
              />
              <span>Include Owner Bank / UPI Details on Quotation</span>
            </label>
          </div>

          <div className="form-group">
            <label>Proposal Notes / Greeting</label>
            <textarea
              className="textarea-field"
              rows={2}
              value={quote.notes || ''}
              onChange={(e) => onChangeField('notes', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Commercial Terms &amp; Validity</label>
            <textarea
              className="textarea-field"
              rows={4}
              value={quote.terms || ''}
              onChange={(e) => onChangeField('terms', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Authorized Signatory</label>
              <input
                type="text"
                className="input-field"
                value={quote.signatoryName || ''}
                onChange={(e) => onChangeField('signatoryName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Signatory Designation</label>
              <input
                type="text"
                className="input-field"
                value={quote.signatoryTitle || ''}
                onChange={(e) => onChangeField('signatoryTitle', e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
