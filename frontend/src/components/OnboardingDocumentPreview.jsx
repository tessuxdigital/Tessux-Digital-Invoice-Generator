import React from 'react';
import { formatMoney } from '../utils/invoiceLogic';
import {
  ONBOARDING_FORMS,
  computeAdvanceInvoiceTotals,
  computeQuotationTotals
} from '../utils/onboardingData';

function Field({ label, value }) {
  return (
    <div className="ob-field">
      <div className="ob-field-label">{label}</div>
      <div className="ob-field-val">{value || ''}</div>
    </div>
  );
}

function CheckBox({ checked, label }) {
  return (
    <span className="ob-check-item">
      <span className={`ob-check-box ${checked ? 'checked' : ''}`}>{checked ? '✓' : ''}</span>
      <span>{label}</span>
    </span>
  );
}

export default function OnboardingDocumentPreview({
  doc,
  zoomLevel,
  mobileHidden,
  paperRef,
  containerRef,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onSelectFormType,
  onChangeTheme
}) {
  const quoteTotals = doc.formType === 'quotation' ? computeQuotationTotals(doc) : null;
  const advTotals = doc.formType === 'advance-invoice' ? computeAdvanceInvoiceTotals(doc) : null;
  const themeClass = `ob-theme-${doc.themeStyle || 'navy'}`;
  const activeFormType = doc.formType === 'social-access' ? 'access-handover' : doc.formType;

  return (
    <section className={`preview-panel ${mobileHidden ? 'mobile-hidden' : ''}`}>
      <div className="preview-toolbar no-print ob-preview-toolbar">
        <div className="ob-step-scroll">
          {ONBOARDING_FORMS.map((item) => (
            <button
              key={item.type}
              type="button"
              className={`ob-step-pill ${activeFormType === item.type ? 'active' : ''}`}
              onClick={() => onSelectFormType(item.type)}
            >
              <span className="ob-step-num">{item.code}</span>
              <span>{item.shortTitle}</span>
            </button>
          ))}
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
                className={`template-tab-btn ${(doc.themeStyle || 'navy') === t.key ? 'active' : ''}`}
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
        <div className="preview-wrapper" id="invoice-preview-wrapper" style={{ transform: `scale(${zoomLevel})` }}>
          <article ref={paperRef} className={`onboarding-sheet ${themeClass}`} id="onboarding-paper">
            <div>
              {/* TOP BAR WITH OFFICIAL LOGO */}
              <div className="ob-top-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {doc.ownerLogo && (
                    <img
                      src={doc.ownerLogo}
                      alt="Owner Logo"
                      style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 4, border: '1px solid #e2e8f0', background: '#fff' }}
                    />
                  )}
                  <div>
                    <div className="ob-brand-name">{doc.ownerBrand || 'TESSUX DIGITAL PRIVATE LIMITED'}</div>
                    {doc.ownerTagline && <div style={{ fontSize: '6.5pt', color: '#64748b', fontWeight: 500 }}>{doc.ownerTagline}</div>}
                  </div>
                </div>
                <div className="ob-code-tag">CLIENT ONBOARDING / {doc.formCode}</div>
              </div>

              <h1 className="ob-doc-title">{doc.title}</h1>
              <p className="ob-doc-subtitle">{doc.subtitle}</p>

              {/* FORM 01: SERVICE AGREEMENT */}
              {activeFormType === 'service-agreement' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Contracting parties</h2>
                    <div className="ob-grid-2">
                      <Field label="Agency legal name / authorized representative" value={doc.agencyLegalName} />
                      <Field label="Client legal name / entity" value={doc.clientLegalName} />
                      <Field label="Agency address" value={doc.agencyAddress} />
                      <Field label="Client registered / business address" value={doc.clientAddress} />
                      <Field label="Agency email for notices" value={doc.agencyEmail} />
                      <Field label="Client email for notices" value={doc.clientEmail} />
                    </div>
                    <div className="ob-grid-3" style={{ marginTop: 8 }}>
                      <Field label="Agreement reference" value={doc.agreementRef} />
                      <Field label="Actual date of signing" value={doc.signingDate} />
                      <Field label="Effective date" value={doc.effectiveDate} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Commercial terms</h2>
                    <div className="ob-grid-3">
                      <Field label="Service start date" value={doc.serviceStartDate} />
                      <Field label="Service end / renewal date" value={doc.serviceEndDate} />
                      <Field label="Notice period (days)" value={doc.noticePeriodDays} />
                      <Field label="Monthly / project fee (INR)" value={doc.monthlyProjectFee} />
                      <Field label="Advance (INR / %)" value={doc.advanceAmount} />
                      <Field label="Payment due date" value={doc.paymentDueDate} />
                    </div>
                    <div className="ob-grid-2" style={{ marginTop: 8 }}>
                      <Field label="Accepted quotation / SOW reference" value={doc.acceptedQuoteRef} />
                      <Field label="Terms & Conditions reference" value={doc.termsRef} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Agreement</h2>
                    <div className="ob-clauses">
                      <p>{doc.clause1}</p>
                      <p>{doc.clause2}</p>
                      <p>{doc.clause3}</p>
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">04 / Execution</h2>
                    <div className="ob-grid-2">
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                      <Field label="Witness name / signature (optional)" value={doc.witnessName} />
                      <Field label="Place of signing" value={doc.placeOfSigning} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 02: QUOTATION / PROPOSAL */}
              {activeFormType === 'quotation' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Proposal details</h2>
                    <div className="ob-grid-3">
                      <Field label="Quotation no." value={doc.quotationNo} />
                      <Field label="Issue date" value={doc.issueDate} />
                      <Field label="Valid until" value={doc.validUntil} />
                    </div>
                    <div className="ob-grid-2" style={{ marginTop: 8 }}>
                      <Field label="Prepared for (client / brand)" value={doc.preparedFor} />
                      <Field label="Prepared by (legal name / agency)" value={doc.preparedBy} />
                      <Field label="Client email / phone" value={doc.clientContact} />
                      <Field label="Project / service period" value={doc.projectPeriod} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Proposed package</h2>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th>Service / deliverable</th>
                          <th style={{ width: '160px' }}>Qty / frequency</th>
                          <th className="right" style={{ width: '130px' }}>Amount (INR)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(doc.items || []).map((row, idx) => (
                          <tr key={idx}>
                            <td>{row.service}</td>
                            <td>{row.qtyFreq}</td>
                            <td className="right">{row.amount ? formatMoney(row.amount, 'INR') : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="ob-grid-3" style={{ marginTop: 8 }}>
                      <Field label="Subtotal (INR)" value={quoteTotals.subtotal > 0 ? formatMoney(quoteTotals.subtotal, 'INR') : ''} />
                      <Field label="Discount (INR)" value={quoteTotals.discount > 0 ? formatMoney(quoteTotals.discount, 'INR') : ''} />
                      <Field label="Applicable tax (if lawful)" value={quoteTotals.tax > 0 ? formatMoney(quoteTotals.tax, 'INR') : ''} />
                      <Field label="Total payable (INR)" value={quoteTotals.totalPayable > 0 ? formatMoney(quoteTotals.totalPayable, 'INR') : ''} />
                      <Field label="Advance (INR)" value={quoteTotals.advance > 0 ? formatMoney(quoteTotals.advance, 'INR') : ''} />
                      <Field label="Balance (INR)" value={quoteTotals.balance > 0 ? formatMoney(quoteTotals.balance, 'INR') : ''} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Commercial notes</h2>
                    <p className="ob-note-text">{doc.commercialNote}</p>
                    <div className="ob-grid-2">
                      <Field label="Payment schedule / due date" value={doc.paymentSchedule} />
                      <Field label="Estimated start date" value={doc.estimatedStartDate} />
                      <Field label="Accepted SOW reference" value={doc.acceptedSowRef} />
                      <Field label="Quotation accepted on" value={doc.quotationAcceptedOn} />
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 03: SCOPE OF WORK */}
              {activeFormType === 'scope-of-work' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Engagement details</h2>
                    <div className="ob-grid-2">
                      <Field label="Client / brand" value={doc.clientBrand} />
                      <Field label="Agreement / quotation reference" value={doc.agreementQuoteRef} />
                    </div>
                    <div className="ob-grid-3" style={{ marginTop: 8 }}>
                      <Field label="Service period from" value={doc.servicePeriodFrom} />
                      <Field label="Service period to" value={doc.servicePeriodTo} />
                      <Field label="Monthly / project fee (INR)" value={doc.monthlyFee} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Deliverables, milestones and frequency</h2>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th>Deliverable / milestone</th>
                          <th style={{ width: '130px' }}>Phase / qty</th>
                          <th style={{ width: '185px' }}>Notes / specs</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(doc.deliverables || []).map((row, idx) => (
                          <tr key={idx}>
                            <td>{row.deliverable}</td>
                            <td>{row.qtyMonth}</td>
                            <td>{row.notes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Platforms, tech stack &amp; boundaries</h2>
                    <div className="ob-checks-row">
                      {doc.serviceTrack !== 'technical' && (
                        <>
                          <CheckBox checked={Boolean(doc.platforms?.instagram)} label="Instagram" />
                          <CheckBox checked={Boolean(doc.platforms?.facebook)} label="Facebook" />
                          <CheckBox checked={Boolean(doc.platforms?.linkedin)} label="LinkedIn" />
                          <CheckBox checked={Boolean(doc.platforms?.gbp)} label="Google Business" />
                          <CheckBox checked={Boolean(doc.platforms?.youtube)} label="YouTube" />
                        </>
                      )}
                      {doc.serviceTrack !== 'marketing' && (
                        <>
                          <CheckBox checked={Boolean(doc.platforms?.webApp)} label="Web / React App" />
                          <CheckBox checked={Boolean(doc.platforms?.mobileApp)} label="Mobile App" />
                          <CheckBox checked={Boolean(doc.platforms?.apiPostgres)} label="API & PostgreSQL" />
                          <CheckBox checked={Boolean(doc.platforms?.cloudDeploy)} label="Cloud / Hosting" />
                        </>
                      )}
                    </div>
                    <div className="ob-grid-2">
                      <Field label="Included revision / UAT rounds" value={doc.revisionRounds} />
                      <Field label="Client approval turnaround (days)" value={doc.approvalTurnaround} />
                      <Field label="Change request / travel policy" value={doc.shootPolicy} />
                      <Field label="Source files / Git repo handover policy" value={doc.rawFootagePolicy} />
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Field label="Excluded services / extra charges / special conditions" value={doc.excludedServices} />
                    </div>
                    <div className="ob-grid-2" style={{ marginTop: 10 }}>
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 04: ADVANCE PAYMENT INVOICE */}
              {activeFormType === 'advance-invoice' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Billing details</h2>
                    <div className="ob-grid-3">
                      <Field label="Invoice / receipt reference" value={doc.invoiceRef} />
                      <Field label="Issue date" value={doc.issueDate} />
                      <Field label="Due date" value={doc.dueDate} />
                    </div>
                    <div className="ob-grid-2" style={{ marginTop: 8 }}>
                      <Field label="Supplier legal name / company" value={doc.supplierName} />
                      <Field label="Client legal / billing name" value={doc.clientName} />
                      <Field label="Supplier address" value={doc.supplierAddress} />
                      <Field label="Client billing address" value={doc.clientAddress} />
                      <Field label="Supplier GSTIN (if registered)" value={doc.supplierGstin} />
                      <Field label="Client GSTIN (if applicable)" value={doc.clientGstin} />
                      <Field label="Agreement / quotation reference" value={doc.agreementQuoteRef} />
                      <Field label="Service period" value={doc.servicePeriod} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Amount payable</h2>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th>Description</th>
                          <th className="right" style={{ width: '160px' }}>Amount (INR)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Service package / engineering / retainer fees</td>
                          <td className="right">{advTotals.pkg > 0 ? formatMoney(advTotals.pkg, 'INR') : ''}</td>
                        </tr>
                        <tr>
                          <td>Other agreed charges</td>
                          <td className="right">{advTotals.other > 0 ? formatMoney(advTotals.other, 'INR') : ''}</td>
                        </tr>
                        <tr>
                          <td>Discount (if any)</td>
                          <td className="right">{advTotals.disc > 0 ? formatMoney(advTotals.disc, 'INR') : ''}</td>
                        </tr>
                        <tr>
                          <td>Applicable GST (only if lawfully charged)</td>
                          <td className="right">{advTotals.gst > 0 ? formatMoney(advTotals.gst, 'INR') : ''}</td>
                        </tr>
                        <tr>
                          <td><strong>Total package amount</strong></td>
                          <td className="right"><strong>{advTotals.totalPackage > 0 ? formatMoney(advTotals.totalPackage, 'INR') : ''}</strong></td>
                        </tr>
                        <tr>
                          <td><strong>Advance payable</strong></td>
                          <td className="right"><strong>{advTotals.advancePayable > 0 ? formatMoney(advTotals.advancePayable, 'INR') : ''}</strong></td>
                        </tr>
                        <tr>
                          <td>Remaining balance after advance</td>
                          <td className="right">{advTotals.totalPackage > 0 ? formatMoney(advTotals.remainingBalance, 'INR') : ''}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Payment record</h2>
                    <div className="ob-grid-2">
                      <Field label="Account holder / UPI ID" value={doc.accountHolderUpi} />
                      <Field label="Bank / account / IFSC" value={doc.bankAccountIfsc} />
                      <Field label="Amount received (INR)" value={doc.amountReceived} />
                      <Field label="Received date" value={doc.receivedDate} />
                    </div>
                    <div className="ob-checks-row" style={{ marginTop: 8 }}>
                      <CheckBox checked={doc.paymentMode === 'upi'} label="UPI" />
                      <CheckBox checked={doc.paymentMode === 'bank'} label="Bank transfer" />
                      <CheckBox checked={doc.paymentMode === 'cash'} label="Cash" />
                      <CheckBox checked={doc.paymentMode === 'other'} label="Other" />
                      <CheckBox checked={doc.paymentMode === 'pending'} label="Payment pending" />
                    </div>
                    <div className="ob-grid-2">
                      <Field label="Transaction / UTR reference" value={doc.transactionUtrRef} />
                      <Field label="Balance due date" value={doc.balanceDueDate} />
                    </div>
                    <p className="ob-note-text" style={{ marginTop: 8 }}>{doc.legalNote}</p>
                    <div className="ob-grid-2">
                      <Field label="Issued / received by (signature)" value={doc.issuedBy} />
                      <Field label="Client acknowledgement (optional)" value={doc.clientAcknowledgement} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 05: ACCESS & CREDENTIALS HANDOVER (MARKETING + TECH) */}
              {activeFormType === 'access-handover' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Account &amp; infrastructure ownership</h2>
                    <div className="ob-grid-2">
                      <Field label="Client / brand" value={doc.clientBrand} />
                      <Field label="Account owner / technical admin" value={doc.accountOwnerAdmin} />
                      <Field label="Owner email / contact" value={doc.ownerEmailContact} />
                      <Field label="Agency access email / business ID" value={doc.agencyAccessEmail} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Requested and granted permissions</h2>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th>Platform / technical asset</th>
                          <th style={{ width: '175px' }}>Handle / domain / repo</th>
                          <th style={{ width: '185px' }}>Role / status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(doc.assets || []).map((row, idx) => (
                          <tr key={idx}>
                            <td>{row.platform}</td>
                            <td>{row.handleId}</td>
                            <td>{row.roleStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Security, 2FA &amp; billing control</h2>
                    <div className="ob-checks-row">
                      <CheckBox checked={Boolean(doc.partnerRoleBased)} label="Partner / role-based access" />
                      <CheckBox checked={Boolean(doc.twoFactorEnabled)} label="Two-factor authentication enabled" />
                      <CheckBox checked={Boolean(doc.clientOwnsAssets)} label="Client owns all assets &amp; domains" />
                    </div>
                    <div className="ob-grid-2">
                      <Field label="Ad / cloud billing owner" value={doc.adAccountBillingOwner} />
                      <Field label="Authorized monthly ad / infra budget" value={doc.authorizedMonthlyAdBudget} />
                      <Field label="Access granted date" value={doc.accessGrantedDate} />
                      <Field label="Access expiry / removal date" value={doc.accessExpiryDate} />
                    </div>
                    <p className="ob-note-text" style={{ marginTop: 8 }}>{doc.securityNotice}</p>
                    <Field label="Access restrictions / pending permissions" value={doc.accessRestrictions} />
                    <div className="ob-grid-2" style={{ marginTop: 10 }}>
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 06: PROJECT KICKOFF & TIMELINE */}
              {activeFormType === 'kickoff-schedule' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Kickoff overview</h2>
                    <div className="ob-grid-2">
                      <Field label="Client / brand" value={doc.clientBrand} />
                      <Field label="Project / engagement title" value={doc.projectTitle} />
                      <Field label="Agreement / SOW reference" value={doc.agreementSowRef} />
                      <Field label="Agency project lead" value={doc.agencyProjectLead} />
                    </div>
                    <div className="ob-grid-3" style={{ marginTop: 8 }}>
                      <Field label="Kickoff date" value={doc.kickoffDate} />
                      <Field label="Target launch / Go-Live" value={doc.targetGoLiveDate} />
                      <Field label="Client SPOC" value={doc.clientSpoc} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Sprint milestones &amp; delivery plan</h2>
                    <table className="ob-table">
                      <thead>
                        <tr>
                          <th>Phase / milestone</th>
                          <th style={{ width: '95px' }}>Target date</th>
                          <th style={{ width: '125px' }}>Owner</th>
                          <th style={{ width: '175px' }}>Key deliverable</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(doc.milestones || []).map((m, idx) => (
                          <tr key={idx}>
                            <td>{m.phase}</td>
                            <td>{m.targetDate}</td>
                            <td>{m.owner}</td>
                            <td>{m.deliverable}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Communication &amp; client dependencies</h2>
                    <div className="ob-grid-2">
                      <Field label="Communication channel" value={doc.commChannel} />
                      <Field label="Review cadence" value={doc.reviewCadence} />
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Field label="Required client inputs / dependencies to stay on schedule" value={doc.clientDependencies} />
                    </div>
                    <div className="ob-grid-2" style={{ marginTop: 12 }}>
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                    </div>
                  </div>
                </>
              )}

              {/* FORM 07: NDA & IP OWNERSHIP SIGN-OFF */}
              {activeFormType === 'nda-closure' && (
                <>
                  <div className="ob-section">
                    <h2 className="ob-section-title">01 / Confidentiality parties</h2>
                    <div className="ob-grid-2">
                      <Field label="Disclosing party (Client)" value={doc.disclosingParty} />
                      <Field label="Receiving party (Agency)" value={doc.receivingParty} />
                    </div>
                    <div className="ob-grid-3" style={{ marginTop: 8 }}>
                      <Field label="Linked agreement ref" value={doc.agreementRef} />
                      <Field label="Effective date" value={doc.effectiveDate} />
                      <Field label="Confidentiality term" value={doc.confidentialityTerm} />
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">02 / Non-disclosure &amp; intellectual property covenants</h2>
                    <Field label="IP & Source Code / Creative Ownership Rule" value={doc.ipOwnershipRule} />
                    <div className="ob-clauses" style={{ marginTop: 10 }}>
                      <p>{doc.ndaClause1}</p>
                      <p>{doc.ndaClause2}</p>
                    </div>
                  </div>

                  <div className="ob-section">
                    <h2 className="ob-section-title">03 / Handover &amp; completion verification</h2>
                    <div className="ob-checks-row">
                      <CheckBox checked={Boolean(doc.finalDeliverablesConfirmed)} label="Final project deliverables / source files shared" />
                      <CheckBox checked={Boolean(doc.accessRevokedOrTransferred)} label="Credentials &amp; admin ownership verified" />
                      <CheckBox checked={Boolean(doc.balanceSettled)} label="Final commercial balance settled" />
                    </div>
                    <Field label="Repository / Drive / Final handover notes" value={doc.handoverNotes} />
                    <div className="ob-grid-2" style={{ marginTop: 14 }}>
                      <Field label="Agency representative name" value={doc.agencyRepName} />
                      <Field label="Client / authorized signatory name" value={doc.clientRepName} />
                      <Field label="Signature / Date" value={doc.agencySignDate} />
                      <Field label="Signature / Date" value={doc.clientSignDate} />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* FOOTER */}
            <div className="ob-footer">
              <div className="ob-footer-left">{doc.ownerBrand || 'TESSUX DIGITAL PRIVATE LIMITED'} / CLIENT RECORD / CONFIDENTIAL</div>
              <div className="ob-footer-right">{doc.footerLabel}</div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
