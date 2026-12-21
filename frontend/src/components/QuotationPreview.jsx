import React, { useMemo } from 'react';
import { formatDate, formatMoney } from '../utils/invoiceLogic';
import { QUOTATION_PURPOSES, computeCommonQuotationTotals } from '../utils/quotationData';

export default function QuotationPreview({
  quote,
  zoomLevel,
  mobileHidden,
  paperRef,
  containerRef,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onChangeTheme
}) {
  const totals = useMemo(() => computeCommonQuotationTotals(quote), [quote]);
  const purposeMeta = useMemo(
    () => QUOTATION_PURPOSES.find((p) => p.id === quote.purpose) || QUOTATION_PURPOSES[0],
    [quote.purpose]
  );

  const hasAnyItemDiscount = totals.items.some((it) => Number(it.discount) > 0);
  const themeClass = `ob-theme-${quote.themeStyle || 'navy'}`;

  return (
    <section className={`preview-panel ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="preview-toolbar no-print ob-preview-toolbar">
        <div className="ob-step-scroll">
          <span className="ob-step-pill active" style={{ cursor: 'default' }}>
            <span className="ob-step-num">QT</span>
            <span>{purposeMeta.label} Quotation</span>
          </span>
        </div>

        <div className="ob-toolbar-right">
          <div className="template-tabs">
            {[
              { key: 'navy', label: 'Navy' },
              { key: 'obsidian', label: 'Black' },
              { key: 'slate', label: 'Teal' }
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={`template-tab-btn ${(quote.themeStyle || 'navy') === t.key ? 'active' : ''}`}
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
        <div className="preview-wrapper" id="quotation-preview-wrapper" style={{ transform: `scale(${zoomLevel})` }}>
          <article ref={paperRef} className={`onboarding-sheet ${themeClass}`} id="quotation-paper">
            <div>
              {/* TOP COMPANY HEADER */}
              <div className="ob-top-bar" style={{ alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  {quote.fromLogo && (
                    <img
                      src={quote.fromLogo}
                      alt="Company Logo"
                      style={{
                        width: 44,
                        height: 44,
                        objectFit: 'contain',
                        borderRadius: 6,
                        border: '1px solid #e2e8f0',
                        background: '#fff',
                        padding: 2
                      }}
                    />
                  )}
                  <div>
                    <div className="ob-brand-name" style={{ fontSize: '11.5pt' }}>
                      {quote.fromName || 'TESSUX DIGITAL PRIVATE LIMITED'}
                    </div>
                    {quote.fromTagline && (
                      <div style={{ fontSize: '6.8pt', color: '#64748b', fontWeight: 600, marginTop: 1 }}>
                        {quote.fromTagline}
                      </div>
                    )}
                    {quote.fromAddress && (
                      <div style={{ fontSize: '6.8pt', color: '#475569', marginTop: 2 }}>{quote.fromAddress}</div>
                    )}
                    <div style={{ fontSize: '6.8pt', color: '#475569', marginTop: 1 }}>
                      {[quote.fromEmail, quote.fromPhone, quote.fromWebsite].filter(Boolean).join(' • ')}
                    </div>
                    {(quote.fromGstin || quote.fromPan) && (
                      <div style={{ fontSize: '6.5pt', color: '#334155', fontWeight: 600, marginTop: 1 }}>
                        {[quote.fromGstin ? `GSTIN: ${quote.fromGstin}` : '', quote.fromPan ? `PAN: ${quote.fromPan}` : '']
                          .filter(Boolean)
                          .join(' • ')}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className="ob-code-tag">QUOTATION / {purposeMeta.label.toUpperCase()}</div>
                  <div style={{ fontSize: '9.5pt', fontWeight: 800, color: '#0f172a', marginTop: 3 }}>{quote.quoteNumber}</div>
                  {quote.status && (
                    <div style={{ fontSize: '6.5pt', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginTop: 2 }}>
                      Status: {quote.status}
                    </div>
                  )}
                </div>
              </div>

              <h1 className="ob-doc-title" style={{ marginTop: 8 }}>Quotation / Proposal</h1>
              <p className="ob-doc-subtitle">{quote.subject || purposeMeta.subject}</p>

              {/* SECTION 01: QUOTE METADATA, COMPANY & CLIENT PARTIES */}
              <div className="ob-section">
                <h2 className="ob-section-title">01 / Quotation, Company &amp; Client Details</h2>
                <div className="ob-grid-3">
                  <div className="ob-field">
                    <div className="ob-field-label">Quotation No.</div>
                    <div className="ob-field-val">{quote.quoteNumber}</div>
                  </div>
                  <div className="ob-field">
                    <div className="ob-field-label">Issue Date</div>
                    <div className="ob-field-val">{formatDate(quote.issueDate)}</div>
                  </div>
                  <div className="ob-field">
                    <div className="ob-field-label">Valid Until</div>
                    <div className="ob-field-val">{formatDate(quote.validUntil)}</div>
                  </div>
                </div>

                <div className="ob-grid-2" style={{ marginTop: 8 }}>
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 6,
                      padding: '8px 10px'
                    }}
                  >
                    <div className="ob-field-label" style={{ marginBottom: 4 }}>Prepared By (Company Details)</div>
                    <div style={{ fontSize: '8.4pt', fontWeight: 700, color: '#0f172a' }}>
                      {quote.fromName || 'TESSUX DIGITAL PRIVATE LIMITED'}
                    </div>
                    {quote.fromAddress && (
                      <div style={{ fontSize: '7.4pt', color: '#475569', marginTop: 2 }}>{quote.fromAddress}</div>
                    )}
                    <div style={{ fontSize: '7.4pt', color: '#334155', marginTop: 3 }}>
                      {[quote.fromEmail, quote.fromPhone].filter(Boolean).join(' • ')}
                    </div>
                    {(quote.fromWebsite || quote.fromGstin) && (
                      <div style={{ fontSize: '7.2pt', color: '#475569', marginTop: 2 }}>
                        {[quote.fromWebsite, quote.fromGstin ? `GSTIN: ${quote.fromGstin}` : ''].filter(Boolean).join(' • ')}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 6,
                      padding: '8px 10px'
                    }}
                  >
                    <div className="ob-field-label" style={{ marginBottom: 4 }}>Prepared For (Client Details)</div>
                    <div style={{ fontSize: '8.4pt', fontWeight: 700, color: '#0f172a' }}>
                      {[quote.clientCompany, quote.clientName].filter(Boolean).join(' — ') || 'Client Organization'}
                    </div>
                    {quote.clientAddress && (
                      <div style={{ fontSize: '7.4pt', color: '#475569', marginTop: 2 }}>{quote.clientAddress}</div>
                    )}
                    {(quote.clientEmail || quote.clientPhone) && (
                      <div style={{ fontSize: '7.4pt', color: '#334155', marginTop: 3 }}>
                        {[quote.clientEmail, quote.clientPhone].filter(Boolean).join(' • ')}
                      </div>
                    )}
                    {(quote.referenceNo || quote.clientGstin) && (
                      <div style={{ fontSize: '7.2pt', color: '#475569', marginTop: 2 }}>
                        {[quote.referenceNo ? `Ref: ${quote.referenceNo}` : '', quote.clientGstin ? `GSTIN: ${quote.clientGstin}` : '']
                          .filter(Boolean)
                          .join(' • ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 02: ITEMIZED QUOTATION TABLE */}
              <div className="ob-section">
                <h2 className="ob-section-title">02 / Scope &amp; Commercial Breakdown</h2>
                <table className="ob-table">
                  <thead>
                    <tr>
                      <th style={{ width: '32px' }}>#</th>
                      <th>Deliverable &amp; Scope Description</th>
                      {quote.showUnitCol !== false && <th style={{ width: '105px' }}>Qty / Unit</th>}
                      <th className="right" style={{ width: '95px' }}>Rate</th>
                      {hasAnyItemDiscount && <th className="right" style={{ width: '58px' }}>Disc</th>}
                      <th className="right" style={{ width: '108px' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {totals.items.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td style={{ color: '#64748b', fontWeight: 600 }}>{idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.title || 'Deliverable item'}</div>
                          {item.desc && (
                            <div style={{ fontSize: '7.5pt', color: '#475569', marginTop: 2, whiteSpace: 'pre-line' }}>
                              {item.desc}
                            </div>
                          )}
                        </td>
                        {quote.showUnitCol !== false && (
                          <td>
                            {item.qty}
                            {item.unit ? ` ${item.unit}` : ''}
                          </td>
                        )}
                        <td className="right">{formatMoney(item.rate, quote.currency)}</td>
                        {hasAnyItemDiscount && <td className="right">{item.discount > 0 ? `${item.discount}%` : '—'}</td>}
                        <td className="right" style={{ fontWeight: 700 }}>{formatMoney(item.lineTotal, quote.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* TOTALS & ADVANCE BREAKDOWN */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.95fr', gap: 14, marginTop: 10, alignItems: 'start' }}>
                  <div>
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '8px 10px' }}>
                      <div style={{ fontSize: '6.8pt', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 2 }}>
                        Estimated Total in Words
                      </div>
                      <div style={{ fontSize: '8pt', fontWeight: 600, color: '#0f172a' }}>{totals.words}</div>
                    </div>

                    {quote.showPaymentBlock !== false && (
                      <div style={{ marginTop: 8, padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: '7.5pt', color: '#334155', lineHeight: 1.45 }}>
                        <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Bank &amp; Booking Payment Details</div>
                        <div>{quote.bankName} — A/C: <strong>{quote.accNumber}</strong> ({quote.accName})</div>
                        {(quote.ifsc || quote.upiId) && (
                          <div>{[quote.ifsc ? `IFSC: ${quote.ifsc}` : '', quote.upiId ? `UPI: ${quote.upiId}` : ''].filter(Boolean).join(' • ')}</div>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={{ border: '1px solid #cbd5e1', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '8pt', borderBottom: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#475569' }}>Subtotal</span>
                      <strong>{formatMoney(totals.subtotal, quote.currency)}</strong>
                    </div>

                    {totals.discountAmount > 0 && (
                      <div style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '8pt', borderBottom: '1px solid #e2e8f0', color: '#0f766e' }}>
                        <span>Discount</span>
                        <strong>- {formatMoney(totals.discountAmount, quote.currency)}</strong>
                      </div>
                    )}

                    {quote.enableTax && totals.taxAmount > 0 && (
                      <div style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '8pt', borderBottom: '1px solid #e2e8f0' }}>
                        <span style={{ color: '#475569' }}>{quote.taxLabel || 'GST'} ({quote.taxRate}%)</span>
                        <strong>+ {formatMoney(totals.taxAmount, quote.currency)}</strong>
                      </div>
                    )}

                    {totals.additionalFee > 0 && (
                      <div style={{ padding: '6px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '8pt', borderBottom: '1px solid #e2e8f0' }}>
                        <span style={{ color: '#475569' }}>{quote.additionalFeeLabel || 'Additional Charges'}</span>
                        <strong>+ {formatMoney(totals.additionalFee, quote.currency)}</strong>
                      </div>
                    )}

                    {Math.abs(totals.roundOffAmount) > 0.001 && (
                      <div style={{ padding: '5px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '7.5pt', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                        <span>Round Off</span>
                        <span>{totals.roundOffAmount >= 0 ? '+' : ''}{totals.roundOffAmount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="ob-quote-total-bar" style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '9.5pt', fontWeight: 800 }}>
                      <span>Grand Total</span>
                      <span>{formatMoney(totals.grandTotal, quote.currency)}</span>
                    </div>

                    {Number(quote.advancePercent) > 0 && (
                      <div style={{ padding: '6px 10px', fontSize: '7.5pt', background: '#f8fafc', color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Booking Advance ({quote.advancePercent}%): <strong>{formatMoney(totals.advanceAmount, quote.currency)}</strong></span>
                        <span>Bal: <strong>{formatMoney(totals.balanceAmount, quote.currency)}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 03: COMMERCIAL NOTES & EXECUTION */}
              <div className="ob-section" style={{ marginTop: 10 }}>
                <h2 className="ob-section-title">03 / Commercial Terms &amp; Approval</h2>
                {quote.notes && (
                  <p className="ob-note-text" style={{ marginBottom: 6 }}>
                    {quote.notes}
                  </p>
                )}
                {quote.terms && (
                  <div className="ob-clauses" style={{ marginBottom: 10 }}>
                    {quote.terms
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((line, i) => (
                        <p key={i} style={{ margin: '0 0 3px 0' }}>
                          {line}
                        </p>
                      ))}
                  </div>
                )}

                <div className="ob-grid-2" style={{ marginTop: 10 }}>
                  <div className="ob-field">
                    <div className="ob-field-label">Prepared &amp; Authorized By</div>
                    <div className="ob-field-val" style={{ paddingTop: 14, fontSize: '7.8pt' }}>
                      <strong>{quote.signatoryName}</strong>
                      {quote.signatoryTitle ? ` — ${quote.signatoryTitle}` : ''}
                    </div>
                  </div>
                  <div className="ob-field">
                    <div className="ob-field-label">Client Acceptance Signature &amp; Date</div>
                    <div className="ob-field-val" style={{ paddingTop: 14, fontSize: '7.8pt' }} />
                  </div>
                </div>
              </div>
            </div>

            <footer className="ob-footer">
              <span className="ob-footer-left">
                {quote.fromName || 'TESSUX DIGITAL PRIVATE LIMITED'} · {[quote.fromEmail, quote.fromPhone].filter(Boolean).join(' · ')}
              </span>
              <span className="ob-footer-right" style={{ whiteSpace: 'nowrap' }}>
                {quote.quoteNumber} • {purposeMeta.label.toUpperCase()}
              </span>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
