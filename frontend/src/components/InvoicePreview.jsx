import React, { useMemo } from 'react';
import {
  CURRENCIES,
  cleanText,
  computeTotals,
  formatDate,
  formatMoney,
  formatUnitLabel
} from '../utils/invoiceLogic';
import QRCodeGenerator from '../utils/qrGenerator';

const TEMPLATES = [
  { key: 'tessux', label: 'Tessux Studio' },
  { key: 'executive', label: 'Executive' },
  { key: 'minimal', label: 'Minimal' },
  { key: 'gst', label: 'GST Formal' }
];

const ACCENTS = [
  { key: 'black', color: '#111827', title: 'Tessux Black' },
  { key: 'indigo', color: '#4f46e5', title: 'Indigo' },
  { key: 'emerald', color: '#059669', title: 'Emerald' },
  { key: 'blue', color: '#2563eb', title: 'Royal Blue' },
  { key: 'burgundy', color: '#9f1239', title: 'Burgundy' }
];

export default function InvoicePreview({
  invoice,
  zoomLevel,
  mobileHidden,
  paperRef,
  containerRef,
  onChangeTemplate,
  onChangeAccent,
  onZoomIn,
  onZoomOut,
  onZoomFit
}) {
  const totals = useMemo(() => computeTotals(invoice), [invoice]);
  const cur = CURRENCIES[invoice.currency] || CURRENCIES.INR;

  const showUnitCol = totals.items.some((item) => item.unitType && item.unitType !== 'none');
  const showDiscCol = totals.items.some((item) => (parseFloat(item.discount) || 0) > 0);
  const showSacCol = Boolean(invoice.enableSac && totals.items.some((item) => cleanText(item.sac)));

  const fromName = cleanText(invoice.fromName, '-');
  const fromTagline = cleanText(invoice.fromTagline);
  const fromAddress = cleanText(invoice.fromAddress);
  const fromCityLine = [cleanText(invoice.fromCity), cleanText(invoice.fromState), cleanText(invoice.fromZip)]
    .filter(Boolean)
    .join(', ');
  const fromCountry = cleanText(invoice.fromCountry);
  const fromEmail = cleanText(invoice.fromEmail);
  const fromPhone = cleanText(invoice.fromPhone);
  const fromGstin = cleanText(invoice.fromGstin);
  const fromPan = cleanText(invoice.fromPan);

  const clientCompany = cleanText(invoice.clientCompany);
  const clientName = cleanText(invoice.clientName);
  const clientAddress = cleanText(invoice.clientAddress);
  const clientCityLine = [cleanText(invoice.clientCity), cleanText(invoice.clientState), cleanText(invoice.clientZip)]
    .filter(Boolean)
    .join(', ');
  const clientCountry = cleanText(invoice.clientCountry);
  const clientEmail = cleanText(invoice.clientEmail);
  const clientPhone = cleanText(invoice.clientPhone);
  const clientGstin = cleanText(invoice.clientGstin);
  const clientPos = cleanText(invoice.placeOfSupply);

  const hasClient = Boolean(
    clientCompany || clientName || clientAddress || clientCityLine || clientEmail || clientPhone || clientGstin || clientPos
  );
  const clientHeading = clientCompany || clientName || '';
  const clientAttn = clientCompany && clientName ? clientName : '';

  const bankName = cleanText(invoice.bankName);
  const accHolder = cleanText(invoice.accName);
  const accNum = cleanText(invoice.accNumber);
  const gpayPhone = cleanText(invoice.gpayPhone);
  const ifsc = cleanText(invoice.ifsc);
  const branch = cleanText(invoice.branch);
  const swift = cleanText(invoice.swift);
  const upiId = cleanText(invoice.upiId);

  const qrMode = invoice.qrMode || 'official';
  const qrImgSrc = invoice.qrImage || '/assets/payment-qr.png';

  const dynamicQrSvg = useMemo(() => {
    if (!invoice.showUpiQr || qrMode !== 'dynamic' || !upiId || totals.grandTotal <= 0) return '';
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      accHolder || fromName || 'Aditya A B'
    )}&am=${totals.grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Invoice ' + (invoice.invoiceNumber || ''))}`;
    try {
      return QRCodeGenerator.toSVG(upiUrl, 115);
    } catch {
      return '';
    }
  }, [invoice.showUpiQr, qrMode, upiId, totals.grandTotal, accHolder, fromName, invoice.invoiceNumber]);

  const hasQr = Boolean(
    invoice.showUpiQr && qrMode !== 'none' && ((qrMode === 'official' && qrImgSrc) || (qrMode === 'dynamic' && dynamicQrSvg))
  );
  const hasPayDetails = Boolean(bankName || accHolder || accNum || gpayPhone || ifsc || swift || upiId || hasQr);

  const notes = cleanText(invoice.notes);
  const terms = cleanText(invoice.terms);
  const signName = cleanText(invoice.signatoryName);
  const signTitle = cleanText(invoice.signatoryTitle);
  const hasSignature = Boolean(signName || signTitle || invoice.signImage);

  const issueFormatted = formatDate(invoice.issueDate);
  const dueFormatted = formatDate(invoice.dueDate);
  const invNumberClean = cleanText(invoice.invoiceNumber);

  const stampClass =
    invoice.status === 'paid' ? 'stamp-paid' : invoice.status === 'overdue' ? 'stamp-overdue' : 'stamp-draft';

  return (
    <section className={`preview-panel ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="preview-toolbar no-print">
        <div className="toolbar-group">
          <span className="toolbar-label">Template:</span>
          <div className="template-tabs">
            {TEMPLATES.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`template-tab-btn ${invoice.template === t.key ? 'active' : ''}`}
                onClick={() => onChangeTemplate(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-group">
          <span className="toolbar-label">Accent:</span>
          <div className="color-swatches">
            {ACCENTS.map((a) => (
              <div
                key={a.key}
                className={`color-swatch ${invoice.accent === a.key ? 'active' : ''}`}
                style={{ background: a.color }}
                title={a.title}
                onClick={() => onChangeAccent(a.key)}
              />
            ))}
          </div>
        </div>

        <div className="toolbar-group">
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
        <div className="preview-wrapper" id="invoice-preview-wrapper" style={{ transform: `scale(${zoomLevel})` }}>
          <article
            ref={paperRef}
            className={`invoice-sheet template-${invoice.template} accent-${invoice.accent}`}
            id="invoice-paper"
          >
            {invoice.status && invoice.status !== 'draft' && (
              <div className={`invoice-stamp visible ${stampClass}`}>{invoice.status.toUpperCase()}</div>
            )}

            {/* HEADER */}
            <div className="inv-header">
              <div className="inv-brand">
                {cleanText(invoice.fromLogo) ? (
                  <img src={invoice.fromLogo} alt="Tessux Digital Logo" className="inv-logo" />
                ) : (
                  <svg viewBox="0 0 44 44" fill="none" width="44" height="44" className="inv-logo inv-logo-svg">
                    <rect width="44" height="44" rx="8" fill="#0f172a" />
                    <path d="M11 16h22v17H11z" fill="#0f172a" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M11 16l4-5h14l4 5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <polygon points="19 21 27 25 19 29" fill="#ffffff" />
                    <line x1="15" y1="11" x2="17" y2="16" stroke="#94a3b8" strokeWidth="1.5" />
                    <line x1="22" y1="11" x2="24" y2="16" stroke="#94a3b8" strokeWidth="1.5" />
                    <line x1="29" y1="11" x2="31" y2="16" stroke="#94a3b8" strokeWidth="1.5" />
                  </svg>
                )}
                <div className="inv-brand-text">
                  <h2>{fromName}</h2>
                  {fromTagline && <div className="inv-tagline">{fromTagline}</div>}
                </div>
              </div>

              <div className="inv-meta">
                <div className="inv-title">INVOICE</div>
                <div className="inv-meta-grid">
                  {invNumberClean && (
                    <>
                      <span className="inv-meta-label">Invoice No:</span>
                      <span className="inv-meta-val" style={{ fontFamily: 'var(--font-mono)' }}>
                        {invNumberClean}
                      </span>
                    </>
                  )}
                  {issueFormatted && (
                    <>
                      <span className="inv-meta-label">Date:</span>
                      <span className="inv-meta-val">{issueFormatted}</span>
                    </>
                  )}
                  {dueFormatted && (
                    <>
                      <span className="inv-meta-label">Due Date:</span>
                      <span className="inv-meta-val">{dueFormatted}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* PARTIES */}
            <div className={`inv-parties ${hasClient ? '' : 'single-party'}`}>
              <div className="party-card">
                <h4>From:</h4>
                <h3>{fromName}</h3>
                <div className="party-details">
                  {fromAddress && <div>{fromAddress}</div>}
                  {fromCityLine && <div>{fromCityLine}</div>}
                  {fromCountry &&
                    fromCountry.toLowerCase() !== 'india' &&
                    !fromCityLine.toLowerCase().includes(fromCountry.toLowerCase()) && <div>{fromCountry}</div>}
                  {fromEmail && <div>Email: {fromEmail}</div>}
                  {fromPhone && <div>Phone: {fromPhone}</div>}
                  {invoice.enableGst && fromGstin && (
                    <div>
                      <strong>GSTIN:</strong> {fromGstin}
                    </div>
                  )}
                  {invoice.enableGst && fromPan && (
                    <div>
                      <strong>PAN:</strong> {fromPan}
                    </div>
                  )}
                </div>
              </div>

              {hasClient && (
                <div className="party-card">
                  <h4>Billed To:</h4>
                  {clientHeading && <h3>{clientHeading}</h3>}
                  <div className="party-details">
                    {clientAttn && <div>Attn: {clientAttn}</div>}
                    {clientAddress && <div>{clientAddress}</div>}
                    {clientCityLine && <div>{clientCityLine}</div>}
                    {clientCountry &&
                      clientCountry.toLowerCase() !== 'india' &&
                      !clientCityLine.toLowerCase().includes(clientCountry.toLowerCase()) && <div>{clientCountry}</div>}
                    {clientEmail && <div>Email: {clientEmail}</div>}
                    {clientPhone && <div>Phone: {clientPhone}</div>}
                    {invoice.enableGst && clientGstin && (
                      <div>
                        <strong>GSTIN:</strong> {clientGstin}
                      </div>
                    )}
                    {invoice.enableGst && clientPos && (
                      <div>
                        <strong>Place of Supply:</strong> {clientPos}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* TABLE */}
            <table className="inv-table">
              <thead>
                <tr>
                  <th className="th-center" style={{ width: '32px' }}>
                    #
                  </th>
                  <th>Deliverables & Scope of Work</th>
                  {showSacCol && (
                    <th className="th-center" style={{ width: '80px' }}>
                      SAC
                    </th>
                  )}
                  {showUnitCol && (
                    <th className="th-center" style={{ width: '105px' }}>
                      Period / Unit
                    </th>
                  )}
                  <th className="th-right" style={{ width: '90px' }}>
                    Fee Rate
                  </th>
                  {showDiscCol && (
                    <th className="th-right" style={{ width: '65px' }}>
                      Disc
                    </th>
                  )}
                  <th className="th-right" style={{ width: '105px' }}>
                    Amount ({cur.symbol})
                  </th>
                </tr>
              </thead>
              <tbody>
                {totals.items.map((item, idx) => {
                  const title = cleanText(item.title);
                  const desc = cleanText(item.desc);
                  const sac = cleanText(item.sac);
                  const unitLabel = formatUnitLabel(item);
                  const disc = parseFloat(item.discount) || 0;

                  return (
                    <tr key={item.id || idx}>
                      <td className="td-center" style={{ width: '32px', color: '#94a3b8' }}>
                        {idx + 1}
                      </td>
                      <td>
                        {title && <div className="item-title">{title}</div>}
                        {desc && <div className="item-desc">{desc}</div>}
                      </td>
                      {showSacCol && (
                        <td className="td-center item-code" style={{ width: '80px' }}>
                          {sac}
                        </td>
                      )}
                      {showUnitCol && (
                        <td className="td-center" style={{ width: '105px' }}>
                          {unitLabel ? <span className="unit-badge">{unitLabel}</span> : ''}
                        </td>
                      )}
                      <td className="td-right" style={{ width: '90px' }}>
                        {formatMoney(item.rate, invoice.currency)}
                      </td>
                      {showDiscCol && (
                        <td className="td-right" style={{ width: '65px' }}>
                          {disc > 0 ? `${disc}%` : ''}
                        </td>
                      )}
                      <td className="td-right" style={{ width: '105px', fontWeight: 700 }}>
                        {formatMoney(item.lineTotal, invoice.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* BOTTOM: PAYMENT & TOTALS */}
            <div className="inv-bottom">
              <div>
                {hasPayDetails && (
                  <div className="pay-details">
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '8.5pt',
                          textTransform: 'uppercase',
                          color: 'var(--inv-theme)',
                          marginBottom: '5px'
                        }}
                      >
                        Payment Details:
                      </div>
                      {bankName && (
                        <div>
                          <strong>Bank Name:</strong> {bankName}
                        </div>
                      )}
                      {accHolder && (
                        <div>
                          <strong>Account Holder:</strong> {accHolder}
                        </div>
                      )}
                      {accNum && (
                        <div>
                          <strong>Account No:</strong>{' '}
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{accNum}</span>
                        </div>
                      )}
                      {gpayPhone && (
                        <div>
                          <strong>Gpay No:</strong>{' '}
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{gpayPhone}</span>
                        </div>
                      )}
                      {ifsc && (
                        <div>
                          <strong>IFSC:</strong> <span style={{ fontFamily: 'var(--font-mono)' }}>{ifsc}</span>
                          {branch ? (
                            <>
                              {' '}
                              | <strong>Branch:</strong> {branch}
                            </>
                          ) : null}
                        </div>
                      )}
                      {swift && (
                        <div>
                          <strong>SWIFT:</strong> {swift}
                        </div>
                      )}
                      {upiId && (
                        <div>
                          <strong>UPI ID:</strong>{' '}
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{upiId}</span>
                        </div>
                      )}
                    </div>

                    {hasQr && qrMode === 'official' && qrImgSrc && (
                      <div className="qr-container">
                        <img
                          src={qrImgSrc}
                          alt="Google Pay / UPI QR"
                          style={{
                            width: '115px',
                            height: '115px',
                            objectFit: 'contain',
                            borderRadius: '4px',
                            display: 'block',
                            margin: '0 auto 4px auto',
                            background: '#fff',
                            border: '1px solid #cbd5e1',
                            padding: '3px'
                          }}
                        />
                        <span style={{ fontSize: '7pt', color: '#475569', fontWeight: 700 }}>
                          Scan &amp; Pay via GPay / UPI
                        </span>
                      </div>
                    )}

                    {hasQr && qrMode === 'dynamic' && dynamicQrSvg && (
                      <div className="qr-container">
                        <div dangerouslySetInnerHTML={{ __html: dynamicQrSvg }} />
                        <span>Scan &amp; Pay via UPI</span>
                      </div>
                    )}
                  </div>
                )}

                {totals.grandTotal > 0 && totals.words && totals.words !== 'Zero' && (
                  <div className="words-block">
                    <strong>Amount in Words:</strong>
                    <br />
                    <span>{totals.words}</span>
                  </div>
                )}
              </div>

              <div>
                <table className="inv-totals-table">
                  <tbody>
                    <tr>
                      <td className="totals-label">Subtotal:</td>
                      <td className="totals-val">{formatMoney(totals.subtotal, invoice.currency)}</td>
                    </tr>
                    {totals.discountAmount > 0 && (
                      <tr>
                        <td className="totals-label">Discount:</td>
                        <td className="totals-val" style={{ color: '#ef4444' }}>
                          -{formatMoney(totals.discountAmount, invoice.currency)}
                        </td>
                      </tr>
                    )}
                    {invoice.enableGst && invoice.taxType === 'gst-intra' && (
                      <>
                        <tr>
                          <td className="totals-label">CGST ({(parseFloat(invoice.gstRate) || 18) / 2}%):</td>
                          <td className="totals-val">{formatMoney(totals.cgst, invoice.currency)}</td>
                        </tr>
                        <tr>
                          <td className="totals-label">SGST ({(parseFloat(invoice.gstRate) || 18) / 2}%):</td>
                          <td className="totals-val">{formatMoney(totals.sgst, invoice.currency)}</td>
                        </tr>
                      </>
                    )}
                    {invoice.enableGst && invoice.taxType === 'gst-inter' && (
                      <tr>
                        <td className="totals-label">IGST ({invoice.gstRate}%):</td>
                        <td className="totals-val">{formatMoney(totals.igst, invoice.currency)}</td>
                      </tr>
                    )}
                    {invoice.taxType === 'flat' && totals.flatTax > 0 && (
                      <tr>
                        <td className="totals-label">Tax / VAT ({invoice.flatTaxRate}%):</td>
                        <td className="totals-val">{formatMoney(totals.flatTax, invoice.currency)}</td>
                      </tr>
                    )}
                    {totals.additionalFees > 0 && (
                      <tr>
                        <td className="totals-label">
                          {invoice.additionalFeeLabel || 'Server / Ad Spend / Venue'}:
                        </td>
                        <td className="totals-val">{formatMoney(totals.additionalFees, invoice.currency)}</td>
                      </tr>
                    )}
                    {totals.roundOffAmount !== 0 && (
                      <tr>
                        <td className="totals-label">Round Off:</td>
                        <td className="totals-val">
                          {totals.roundOffAmount > 0 ? '+' : ''}
                          {formatMoney(totals.roundOffAmount, invoice.currency)}
                        </td>
                      </tr>
                    )}
                    <tr className="grand-total">
                      <td className="totals-label">Total Amount:</td>
                      <td className="totals-val">{formatMoney(totals.grandTotal, invoice.currency)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* FOOTER */}
            {(notes || terms || hasSignature) && (
              <div className="inv-footer">
                {(notes || terms) && (
                  <div className="footer-notes">
                    {notes && (
                      <>
                        <div style={{ fontWeight: 600, marginBottom: '2px', color: '#334155' }}>Note:</div>
                        <div>{notes}</div>
                      </>
                    )}
                    {terms && (
                      <>
                        <div
                          style={{
                            fontWeight: 600,
                            marginTop: notes ? '6px' : '0',
                            marginBottom: '2px',
                            color: '#334155'
                          }}
                        >
                          Terms &amp; Conditions:
                        </div>
                        <div style={{ whiteSpace: 'pre-line' }}>{terms}</div>
                      </>
                    )}
                  </div>
                )}

                {hasSignature && (
                  <div className="signature-area">
                    {invoice.signImage ? (
                      <img src={invoice.signImage} alt="Signature" className="sign-img" />
                    ) : (
                      <div style={{ height: '44px' }} />
                    )}
                    {signName && <div className="sign-line">{signName}</div>}
                    {signTitle && <div className="sign-sub">{signTitle}</div>}
                  </div>
                )}
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
