import React from 'react';
import {
  OFFER_CATEGORIES,
  formatOfferLongDate,
  formatOfferShortDate
} from '../utils/offerData';

const OFFER_PALETTES = {
  teal: {
    primary: '#0f766e',
    boxBg: '#f0fdfa',
    boxBorder: '#99f6e4'
  },
  navy: {
    primary: '#0f274a',
    boxBg: '#eff6ff',
    boxBorder: '#bfdbfe'
  },
  obsidian: {
    primary: '#111827',
    boxBg: '#f8fafc',
    boxBorder: '#cbd5e1'
  }
};

function OfferLetterHeader({ offer, palette }) {
  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 12,
        borderBottom: `2.5px solid ${palette.primary}`,
        marginBottom: 18
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {offer.companyLogo && (
          <img
            src={offer.companyLogo}
            alt={offer.companyBrand}
            style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 4, background: '#fff' }}
          />
        )}
        <div>
          <div style={{ fontSize: '15pt', fontWeight: 800, color: palette.primary, lineHeight: 1.15 }}>
            {offer.companyBrand || 'Tessux Digital'}
          </div>
          {offer.companySubBrand && (
            <div style={{ fontSize: '9.5pt', color: '#64748b', fontWeight: 500, marginTop: 1 }}>
              {offer.companySubBrand}
            </div>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'right', fontSize: '8pt', color: '#475569', lineHeight: 1.45 }}>
        {offer.companyLocation && <div>{offer.companyLocation}</div>}
        {offer.companyEmail && <div>{offer.companyEmail}</div>}
        {offer.companyPhone && <div>{offer.companyPhone}</div>}
        {offer.companyWebsite && <div>{offer.companyWebsite}</div>}
      </div>
    </header>
  );
}

function OfferLetterFooter({ offer }) {
  return (
    <footer
      style={{
        borderTop: '1px solid #cbd5e1',
        paddingTop: 8,
        textAlign: 'center',
        fontSize: '7.8pt',
        color: '#64748b'
      }}
    >
      {[offer.companyLegalName, offer.companyLocation, offer.companyEmail, offer.companyPhone]
        .filter(Boolean)
        .join(' · ')}
    </footer>
  );
}

export default function OfferDocumentPreview({
  offer,
  zoomLevel,
  mobileHidden,
  page1Ref,
  page2Ref,
  containerRef,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onChangeTheme,
  onChangeCategory
}) {
  const palette = OFFER_PALETTES[offer.themeStyle] || OFFER_PALETTES.teal;
  const firstName =
    (offer.salutationName || '').trim() ||
    ((offer.candidateName || '').trim().split(/\s+/)[0] || 'Candidate');

  const termsBullets = (offer.termsText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const detailRows = [
    { label: 'Position', value: offer.position },
    { label: 'Duration', value: offer.duration },
    { label: 'Location', value: offer.workLocation },
    { label: 'Working Mode', value: offer.workingMode },
    { label: 'Reporting To', value: offer.reportingTo },
    { label: 'Working Days', value: offer.workingDays },
    { label: 'Joining Date', value: formatOfferShortDate(offer.joiningDate) },
    {
      label: offer.offerCategory === 'employee' ? 'Compensation' : 'Stipend',
      value: offer.compensationSummary
    }
  ].filter((r) => r.value);

  const sheetBaseStyle = {
    width: '210mm',
    minHeight: '296mm',
    background: '#ffffff',
    color: '#0f172a',
    padding: '15mm 16mm 12mm 16mm',
    boxSizing: 'border-box',
    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.14)',
    borderRadius: 4,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    fontFamily: "'Inter', sans-serif",
    lineHeight: 1.5
  };

  return (
    <section className={`preview-panel ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="preview-toolbar no-print ob-preview-toolbar">
        <div className="ob-step-scroll">
          {OFFER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`ob-step-pill ${offer.offerCategory === cat.id ? 'active' : ''}`}
              onClick={() => onChangeCategory && onChangeCategory(cat.id)}
            >
              <span>{cat.shortLabel}</span>
            </button>
          ))}
        </div>

        <div className="ob-toolbar-right">
          <div className="template-tabs">
            {[
              { key: 'teal', label: 'Tessux Teal' },
              { key: 'navy', label: 'Corporate Navy' },
              { key: 'obsidian', label: 'Classic Black' }
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={`template-tab-btn ${(offer.themeStyle || 'teal') === t.key ? 'active' : ''}`}
                onClick={() => onChangeTheme && onChangeTheme(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="zoom-controls">
            <button type="button" className="zoom-btn" onClick={onZoomOut} title="Zoom Out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>
            <span className="zoom-level">{Math.round(zoomLevel * 100)}%</span>
            <button type="button" className="zoom-btn" onClick={onZoomIn} title="Zoom In">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="11" y1="8" x2="11" y2="14" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>
            <button type="button" className="zoom-btn" onClick={onZoomFit} title="Fit to Screen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="preview-container" ref={containerRef}>
        <div
          className="preview-wrapper offer-multi-page-stack"
          id="offer-preview-wrapper"
          style={{
            transform: `scale(${zoomLevel})`,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            alignItems: 'center'
          }}
        >
          {/* PAGE 1 OF 2 */}
          <article ref={page1Ref} className="offer-sheet-page" id="offer-paper-p1" style={sheetBaseStyle}>
            <div>
              <OfferLetterHeader offer={offer} palette={palette} />

              <h1
                style={{
                  textAlign: 'center',
                  fontSize: '13.5pt',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#0f172a',
                  margin: '4px 0 16px 0'
                }}
              >
                {offer.letterHeading || 'INTERNSHIP OFFER LETTER'}
              </h1>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '9.5pt',
                  marginBottom: 14
                }}
              >
                <div>
                  <strong>Ref No:</strong> {offer.refNumber}
                </div>
                <div>
                  <strong>Date:</strong> {formatOfferLongDate(offer.issueDate)}
                </div>
              </div>

              <div style={{ fontSize: '9.5pt', lineHeight: 1.55, marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>To,</div>
                <div>{offer.candidateName || 'Candidate Name'}</div>
                {offer.candidateQualification && <div>{offer.candidateQualification}</div>}
                {offer.candidateEmail && <div>Email: {offer.candidateEmail}</div>}
                {offer.candidatePhone && <div>Mobile: {offer.candidatePhone}</div>}
                {offer.candidateAddress && <div>{offer.candidateAddress}</div>}
              </div>

              {offer.subject && (
                <div style={{ fontSize: '9.5pt', marginBottom: 12 }}>
                  <strong>Subject:</strong> {offer.subject}
                </div>
              )}

              <div style={{ fontSize: '9.5pt', marginBottom: 10 }}>Dear {firstName},</div>

              <p style={{ fontSize: '9.5pt', margin: '0 0 14px 0', color: '#0f172a' }}>
                {offer.introParagraph}
                <strong>{offer.position}</strong>.
              </p>

              {/* HIGHLIGHT DETAILS BOX */}
              <div
                style={{
                  background: palette.boxBg,
                  border: `1px solid ${palette.boxBorder}`,
                  borderRadius: 10,
                  padding: '14px 18px',
                  marginBottom: 16
                }}
              >
                <div
                  style={{
                    fontSize: '9.5pt',
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    color: palette.primary,
                    marginBottom: 8
                  }}
                >
                  {offer.detailsTitle || 'INTERNSHIP DETAILS'}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '9.3pt', lineHeight: 1.65 }}>
                  {detailRows.map((row) => (
                    <li key={row.label} style={{ marginBottom: 3 }}>
                      <strong>{row.label}:</strong> {row.value}
                    </li>
                  ))}
                </ul>
              </div>

              {offer.scopeParagraph && (
                <p style={{ fontSize: '9.4pt', lineHeight: 1.6, margin: 0, color: '#0f172a' }}>
                  {offer.scopeParagraph}
                </p>
              )}
            </div>

            <OfferLetterFooter offer={offer} />
          </article>

          {/* PAGE 2 OF 2 */}
          <article ref={page2Ref} className="offer-sheet-page" id="offer-paper-p2" style={sheetBaseStyle}>
            <div>
              {/* STIPEND / FULL-TIME CONVERSION HIGHLIGHT BOX */}
              {(offer.conversionTitle || offer.conversionParagraph) && (
                <div
                  style={{
                    background: palette.boxBg,
                    border: `1px solid ${palette.boxBorder}`,
                    borderRadius: 10,
                    padding: '14px 18px',
                    marginBottom: 18
                  }}
                >
                  {offer.conversionTitle && (
                    <div
                      style={{
                        fontSize: '9.5pt',
                        fontWeight: 800,
                        letterSpacing: '0.03em',
                        color: palette.primary,
                        marginBottom: 7
                      }}
                    >
                      {offer.conversionTitle}
                    </div>
                  )}
                  <p style={{ margin: 0, fontSize: '9.3pt', lineHeight: 1.6, color: '#0f172a' }}>
                    {offer.conversionParagraph}
                  </p>
                </div>
              )}

              {/* TERMS AND CONDITIONS */}
              {termsBullets.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: '9.8pt', fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>
                    Terms and Conditions:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: '9.2pt', lineHeight: 1.62 }}>
                    {termsBullets.map((item, idx) => (
                      <li key={idx} style={{ marginBottom: 5 }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {offer.closingParagraph && (
                <p style={{ fontSize: '9.4pt', lineHeight: 1.55, margin: '0 0 10px 0' }}>
                  {offer.closingParagraph}
                </p>
              )}

              {offer.warmRegardsText && (
                <div style={{ fontSize: '9.4pt', marginBottom: 28 }}>{offer.warmRegardsText}</div>
              )}

              {/* EXECUTION SIGNATURES */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 32,
                  fontSize: '9.4pt',
                  lineHeight: 1.65,
                  marginTop: 12
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{offer.forCompanyLabel}</div>
                  <div>{offer.signatoryName}</div>
                  <div>{offer.signatoryTitle}</div>
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{offer.candidateAcceptLabel || 'Accepted by Candidate'}</div>
                  <div>Name: {offer.candidateName || ''}</div>
                </div>
              </div>
            </div>

            <OfferLetterFooter offer={offer} />
          </article>
        </div>
      </div>
    </section>
  );
}
