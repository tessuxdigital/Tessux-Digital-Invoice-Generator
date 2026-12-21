import React, { useState } from 'react';
import { OFFER_CATEGORIES, OFFER_ROLE_PRESETS } from '../utils/offerData';

function CardChevron() {
  return (
    <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function OfferEditorPanel({
  offer,
  mobileHidden,
  onChangeCategory,
  onApplyRolePreset,
  onChangeField,
  onSyncCompanyDefaults
}) {
  const [openCards, setOpenCards] = useState([true, true, true, true, false]);

  const toggleCard = (idx) => {
    setOpenCards((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <aside className={`editor-panel no-print ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="editor-toolbar-actions">
        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)' }}>
          HR Offer Letter Builder
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOpenCards([true, true, true, true, true])}
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Expand All
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOpenCards([false, false, false, false, false])}
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* CARD 1: OFFER CATEGORY, ROLE PRESET & REF DETAILS */}
      <section className={`form-card ${openCards[0] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(0)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <polyline points="17 11 19 13 23 9" />
              </svg>
            </div>
            <div>
              <h2>Offer Type, Role Preset &amp; Ref</h2>
              <p>Internships, Full-Time Employees &amp; Contracts</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Offer Category</label>
            <div className="pills-container">
              {OFFER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-btn ${offer.offerCategory === cat.id ? 'active' : ''}`}
                  onClick={() => onChangeCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Role Template Preset</label>
            <div className="pills-container">
              {OFFER_ROLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`pill-btn ${offer.position === preset.position ? 'active' : ''}`}
                  onClick={() => onApplyRolePreset(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Reference Number</label>
              <input
                type="text"
                className="input-field"
                value={offer.refNumber || ''}
                onChange={(e) => onChangeField('refNumber', e.target.value)}
                placeholder="TD/HR/INT/2026/001"
              />
            </div>
            <div className="form-group">
              <label>Issue Date</label>
              <input
                type="date"
                className="input-field"
                value={offer.issueDate || ''}
                onChange={(e) => onChangeField('issueDate', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Letter Heading</label>
              <input
                type="text"
                className="input-field"
                value={offer.letterHeading || ''}
                onChange={(e) => onChangeField('letterHeading', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Offer Status</label>
              <select
                className="select-field"
                value={offer.status || 'draft'}
                onChange={(e) => onChangeField('status', e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="issued">Issued</option>
                <option value="accepted">Accepted by Candidate</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* CARD 2: CANDIDATE / RECIPIENT DETAILS */}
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
              <h2>Candidate / Employee Details</h2>
              <p>{offer.candidateName || 'Recipient name, qualification, email & mobile'}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Candidate Full Name</label>
              <input
                type="text"
                className="input-field"
                value={offer.candidateName || ''}
                onChange={(e) => onChangeField('candidateName', e.target.value)}
                placeholder="e.g. Karthik A"
              />
            </div>
            <div className="form-group">
              <label>Greeting First Name (Dear ...)</label>
              <input
                type="text"
                className="input-field"
                value={offer.salutationName || ''}
                onChange={(e) => onChangeField('salutationName', e.target.value)}
                placeholder="Auto-uses first name if blank"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Qualification / Degree / Dept (Optional)</label>
            <input
              type="text"
              className="input-field"
              value={offer.candidateQualification || ''}
              onChange={(e) => onChangeField('candidateQualification', e.target.value)}
              placeholder="e.g. B.Tech CSE(CS)"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Candidate Email</label>
              <input
                type="email"
                className="input-field"
                value={offer.candidateEmail || ''}
                onChange={(e) => onChangeField('candidateEmail', e.target.value)}
                placeholder="candidate@gmail.com"
              />
            </div>
            <div className="form-group">
              <label>Candidate Mobile</label>
              <input
                type="text"
                className="input-field"
                value={offer.candidatePhone || ''}
                onChange={(e) => onChangeField('candidatePhone', e.target.value)}
                placeholder="+91 98XXX XXXXX"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Offer Subject Line</label>
            <input
              type="text"
              className="input-field"
              value={offer.subject || ''}
              onChange={(e) => onChangeField('subject', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* CARD 3: PAGE 1 ROLE DETAILS BOX & RESPONSIBILITIES */}
      <section className={`form-card ${openCards[2] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(2)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <div>
              <h2>Role Details &amp; Responsibilities (Page 1)</h2>
              <p>{offer.position || 'Position, duration, mode, joining date & stipend'}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Details Box Heading</label>
              <input
                type="text"
                className="input-field"
                value={offer.detailsTitle || ''}
                onChange={(e) => onChangeField('detailsTitle', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Position / Role Title</label>
              <input
                type="text"
                className="input-field"
                value={offer.position || ''}
                onChange={(e) => onChangeField('position', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Duration / Term</label>
              <input
                type="text"
                className="input-field"
                value={offer.duration || ''}
                onChange={(e) => onChangeField('duration', e.target.value)}
                placeholder="6 (Six) months"
              />
            </div>
            <div className="form-group">
              <label>Joining Date</label>
              <input
                type="date"
                className="input-field"
                value={offer.joiningDate || ''}
                onChange={(e) => onChangeField('joiningDate', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Work Location</label>
            <input
              type="text"
              className="input-field"
              value={offer.workLocation || ''}
              onChange={(e) => onChangeField('workLocation', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Working Mode</label>
              <input
                type="text"
                className="input-field"
                value={offer.workingMode || ''}
                onChange={(e) => onChangeField('workingMode', e.target.value)}
                placeholder="Hybrid / On-site / Remote"
              />
            </div>
            <div className="form-group">
              <label>Reporting To</label>
              <input
                type="text"
                className="input-field"
                value={offer.reportingTo || ''}
                onChange={(e) => onChangeField('reportingTo', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Working Days</label>
            <input
              type="text"
              className="input-field"
              value={offer.workingDays || ''}
              onChange={(e) => onChangeField('workingDays', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Stipend / Salary Summary</label>
            <textarea
              className="textarea-field"
              rows={2}
              value={offer.compensationSummary || ''}
              onChange={(e) => onChangeField('compensationSummary', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Day-to-Day Role Scope Paragraph</label>
            <textarea
              className="textarea-field"
              rows={3}
              value={offer.scopeParagraph || ''}
              onChange={(e) => onChangeField('scopeParagraph', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* CARD 4: STIPEND CONVERSION, TERMS & SIGNATORIES (PAGE 2) */}
      <section className={`form-card ${openCards[3] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(3)}>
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
              <h2>Conversion, Terms &amp; Signatories (Page 2)</h2>
              <p>Stipend/CTC box, bullet terms &amp; execution blocks</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          <div className="form-group">
            <label>Conversion / Compensation Box Heading</label>
            <input
              type="text"
              className="input-field"
              value={offer.conversionTitle || ''}
              onChange={(e) => onChangeField('conversionTitle', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Conversion / Compensation Details</label>
            <textarea
              className="textarea-field"
              rows={4}
              value={offer.conversionParagraph || ''}
              onChange={(e) => onChangeField('conversionParagraph', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Terms &amp; Conditions (One Bullet Per Line)</label>
            <textarea
              className="textarea-field"
              rows={7}
              value={offer.termsText || ''}
              onChange={(e) => onChangeField('termsText', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Closing Message</label>
            <textarea
              className="textarea-field"
              rows={2}
              value={offer.closingParagraph || ''}
              onChange={(e) => onChangeField('closingParagraph', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Authorized Signatory</label>
              <input
                type="text"
                className="input-field"
                value={offer.signatoryName || ''}
                onChange={(e) => onChangeField('signatoryName', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Signatory Title</label>
              <input
                type="text"
                className="input-field"
                value={offer.signatoryTitle || ''}
                onChange={(e) => onChangeField('signatoryTitle', e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* CARD 5: COMPANY HEADER & CONTACT */}
      <section className={`form-card ${openCards[4] ? 'open' : ''}`}>
        <div className="card-header" onClick={() => toggleCard(4)}>
          <div className="card-header-left">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M3 21h18M5 21V7l8-4 6 4v14M9 21v-4h4v4" />
              </svg>
            </div>
            <div>
              <h2>Company Header &amp; Contact Info</h2>
              <p>{offer.companyBrand} {offer.companySubBrand} · {offer.companyEmail}</p>
            </div>
          </div>
          <CardChevron />
        </div>

        <div className="card-body">
          {onSyncCompanyDefaults && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onSyncCompanyDefaults}>
                Sync Company Defaults
              </button>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Brand Display Name</label>
              <input
                type="text"
                className="input-field"
                value={offer.companyBrand || ''}
                onChange={(e) => onChangeField('companyBrand', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Sub-Label (e.g. Private Limited)</label>
              <input
                type="text"
                className="input-field"
                value={offer.companySubBrand || ''}
                onChange={(e) => onChangeField('companySubBrand', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Legal Entity Name</label>
            <input
              type="text"
              className="input-field"
              value={offer.companyLegalName || ''}
              onChange={(e) => onChangeField('companyLegalName', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location Header</label>
              <input
                type="text"
                className="input-field"
                value={offer.companyLocation || ''}
                onChange={(e) => onChangeField('companyLocation', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>HR / Contact Email</label>
              <input
                type="email"
                className="input-field"
                value={offer.companyEmail || ''}
                onChange={(e) => onChangeField('companyEmail', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                className="input-field"
                value={offer.companyPhone || ''}
                onChange={(e) => onChangeField('companyPhone', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Website</label>
              <input
                type="text"
                className="input-field"
                value={offer.companyWebsite || ''}
                onChange={(e) => onChangeField('companyWebsite', e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
