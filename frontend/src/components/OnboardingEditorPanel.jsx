import React from 'react';
import { formatMoney } from '../utils/invoiceLogic';
import {
  ONBOARDING_FORMS,
  ONBOARDING_TRACKS,
  computeAdvanceInvoiceTotals,
  computeQuotationTotals
} from '../utils/onboardingData';

export default function OnboardingEditorPanel({
  doc,
  mobileHidden,
  onSelectFormType,
  onSelectTrack,
  onChangeField,
  onResetOwnerDefaults,
  onOpenSavedModal
}) {
  const activeFormType = doc.formType === 'social-access' ? 'access-handover' : doc.formType;
  const currentStepIdx = Math.max(
    0,
    ONBOARDING_FORMS.findIndex((f) => f.type === activeFormType)
  );
  const prevForm = currentStepIdx > 0 ? ONBOARDING_FORMS[currentStepIdx - 1] : null;
  const nextForm = currentStepIdx < ONBOARDING_FORMS.length - 1 ? ONBOARDING_FORMS[currentStepIdx + 1] : null;

  const updateArrayItem = (arrayKey, idx, field, value) => {
    const next = [...(doc[arrayKey] || [])];
    next[idx] = { ...next[idx], [field]: value };
    onChangeField(arrayKey, next);
  };

  const addArrayItem = (arrayKey, templateRow) => {
    onChangeField(arrayKey, [...(doc[arrayKey] || []), templateRow]);
  };

  const removeArrayItem = (arrayKey, idx) => {
    const next = (doc[arrayKey] || []).filter((_, i) => i !== idx);
    onChangeField(arrayKey, next);
  };

  const quoteTotals = activeFormType === 'quotation' ? computeQuotationTotals(doc) : null;
  const advTotals = activeFormType === 'advance-invoice' ? computeAdvanceInvoiceTotals(doc) : null;

  return (
    <aside className={`editor-panel no-print ${mobileHidden ? 'mobile-hidden' : ''}`}>
      {/* SEQUENTIAL FLOW STEP BAR */}
      <div className="ob-flow-card">
        <div className="ob-flow-top">
          <div>
            <span className="ob-flow-kicker">
              STEP {currentStepIdx + 1} OF {ONBOARDING_FORMS.length}
            </span>
            <div className="ob-flow-heading">{ONBOARDING_FORMS[currentStepIdx]?.title}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!prevForm}
              onClick={() => prevForm && onSelectFormType(prevForm.type)}
            >
              ← Prev
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!nextForm}
              onClick={() => nextForm && onSelectFormType(nextForm.type)}
            >
              Next →
            </button>
          </div>
        </div>

        <div className="ob-flow-progress">
          <div
            className="ob-flow-progress-fill"
            style={{ width: `${((currentStepIdx + 1) / ONBOARDING_FORMS.length) * 100}%` }}
          />
        </div>

        <div style={{ marginTop: 10 }}>
          <div className="item-field-label">Client Engagement Track (Adapts Package, SOW, Access &amp; Timeline):</div>
          <div className="ob-track-pills">
            {ONBOARDING_TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`ob-type-btn ${(doc.serviceTrack || 'both') === t.id ? 'active' : ''}`}
                onClick={() => onSelectTrack(t.id)}
              >
                {t.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row" style={{ marginTop: 10 }}>
          <div className="form-group">
            <label>Owner Company Header</label>
            <input
              type="text"
              className="input-field"
              value={doc.ownerBrand || ''}
              onChange={(e) => onChangeField('ownerBrand', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Document Status</label>
            <select
              className="select-field"
              value={doc.status || 'draft'}
              onChange={(e) => onChangeField('status', e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent to Client</option>
              <option value="signed">Signed / Completed</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'space-between' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResetOwnerDefaults}>
            Reset Owner Defaults
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSavedModal}>
            Open Archive
          </button>
        </div>
      </div>

      {/* FORM 01: SERVICE AGREEMENT */}
      {activeFormType === 'service-agreement' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Contracting Parties</h2>
                  <p>Pre-filled with owner defaults; client info carries across steps</p>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Legal / Representative Name</label>
                  <input type="text" className="input-field" value={doc.agencyLegalName || ''} onChange={(e) => onChangeField('agencyLegalName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Legal Name / Entity</label>
                  <input type="text" className="input-field" placeholder="Client Company / Brand" value={doc.clientLegalName || ''} onChange={(e) => onChangeField('clientLegalName', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Address</label>
                  <input type="text" className="input-field" value={doc.agencyAddress || ''} onChange={(e) => onChangeField('agencyAddress', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Business Address</label>
                  <input type="text" className="input-field" value={doc.clientAddress || ''} onChange={(e) => onChangeField('clientAddress', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Email for Notices</label>
                  <input type="email" className="input-field" value={doc.agencyEmail || ''} onChange={(e) => onChangeField('agencyEmail', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Email for Notices</label>
                  <input type="email" className="input-field" value={doc.clientEmail || ''} onChange={(e) => onChangeField('clientEmail', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Agreement Ref</label>
                  <input
                    type="text"
                    className="input-field"
                    value={doc.agreementRef || ''}
                    onChange={(e) => {
                      onChangeField('agreementRef', e.target.value);
                      onChangeField('referenceNumber', e.target.value);
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>Signing Date</label>
                  <input type="date" className="input-field" value={doc.signingDate || ''} onChange={(e) => onChangeField('signingDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Effective Date</label>
                  <input type="date" className="input-field" value={doc.effectiveDate || ''} onChange={(e) => onChangeField('effectiveDate', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Commercial Terms &amp; Legal Clauses</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row-3">
                <div className="form-group">
                  <label>Service Start</label>
                  <input type="date" className="input-field" value={doc.serviceStartDate || ''} onChange={(e) => onChangeField('serviceStartDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Service End / Renewal</label>
                  <input type="date" className="input-field" value={doc.serviceEndDate || ''} onChange={(e) => onChangeField('serviceEndDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Notice Period (days)</label>
                  <input type="text" className="input-field" value={doc.noticePeriodDays || ''} onChange={(e) => onChangeField('noticePeriodDays', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Monthly / Project Fee (INR)</label>
                  <input type="text" className="input-field" placeholder="₹50,000" value={doc.monthlyProjectFee || ''} onChange={(e) => onChangeField('monthlyProjectFee', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Advance (INR / %)</label>
                  <input type="text" className="input-field" value={doc.advanceAmount || ''} onChange={(e) => onChangeField('advanceAmount', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Payment Due Date</label>
                  <input type="date" className="input-field" value={doc.paymentDueDate || ''} onChange={(e) => onChangeField('paymentDueDate', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Accepted Quotation / SOW Ref</label>
                  <input type="text" className="input-field" value={doc.acceptedQuoteRef || ''} onChange={(e) => onChangeField('acceptedQuoteRef', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Terms &amp; Conditions Ref</label>
                  <input type="text" className="input-field" value={doc.termsRef || ''} onChange={(e) => onChangeField('termsRef', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Clause 1</label>
                <textarea className="textarea-field" rows={2} value={doc.clause1 || ''} onChange={(e) => onChangeField('clause1', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Clause 2</label>
                <textarea className="textarea-field" rows={2} value={doc.clause2 || ''} onChange={(e) => onChangeField('clause2', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Clause 3</label>
                <textarea className="textarea-field" rows={2} value={doc.clause3 || ''} onChange={(e) => onChangeField('clause3', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Representative</label>
                  <input type="text" className="input-field" value={doc.agencyRepName || ''} onChange={(e) => onChangeField('agencyRepName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Authorized Signatory</label>
                  <input type="text" className="input-field" value={doc.clientRepName || ''} onChange={(e) => onChangeField('clientRepName', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Witness (Optional)</label>
                  <input type="text" className="input-field" value={doc.witnessName || ''} onChange={(e) => onChangeField('witnessName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Place of Signing</label>
                  <input type="text" className="input-field" value={doc.placeOfSigning || ''} onChange={(e) => onChangeField('placeOfSigning', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 02: QUOTATION / PROPOSAL */}
      {activeFormType === 'quotation' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Proposal Details</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row-3">
                <div className="form-group">
                  <label>Quotation No.</label>
                  <input type="text" className="input-field" value={doc.quotationNo || ''} onChange={(e) => { onChangeField('quotationNo', e.target.value); onChangeField('referenceNumber', e.target.value); }} />
                </div>
                <div className="form-group">
                  <label>Issue Date</label>
                  <input type="date" className="input-field" value={doc.issueDate || ''} onChange={(e) => onChangeField('issueDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Valid Until</label>
                  <input type="date" className="input-field" value={doc.validUntil || ''} onChange={(e) => onChangeField('validUntil', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Prepared For (Client / Brand)</label>
                  <input type="text" className="input-field" value={doc.preparedFor || ''} onChange={(e) => onChangeField('preparedFor', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Prepared By (Owner Company)</label>
                  <input type="text" className="input-field" value={doc.preparedBy || ''} onChange={(e) => onChangeField('preparedBy', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Client Email / Phone</label>
                  <input type="text" className="input-field" value={doc.clientContact || ''} onChange={(e) => onChangeField('clientContact', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Project / Service Period</label>
                  <input type="text" className="input-field" value={doc.projectPeriod || ''} onChange={(e) => onChangeField('projectPeriod', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Proposed Package &amp; Notes</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              {(doc.items || []).map((row, idx) => (
                <div key={idx} className="item-row">
                  <div className="item-row-top">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Service / deliverable"
                      value={row.service}
                      onChange={(e) => updateArrayItem('items', idx, 'service', e.target.value)}
                    />
                    <button type="button" className="btn-remove-item" onClick={() => removeArrayItem('items', idx)}>
                      ✕
                    </button>
                  </div>
                  <div className="form-row">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Qty / frequency"
                      value={row.qtyFreq}
                      onChange={(e) => updateArrayItem('items', idx, 'qtyFreq', e.target.value)}
                    />
                    <input
                      type="number"
                      className="input-field"
                      placeholder="Amount (INR)"
                      value={row.amount}
                      onChange={(e) => updateArrayItem('items', idx, 'amount', e.target.value)}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => addArrayItem('items', { service: '', qtyFreq: '', amount: '' })}
              >
                + Add Deliverable Row
              </button>

              <div className="form-row-3">
                <div className="form-group">
                  <label>Discount (INR)</label>
                  <input type="number" className="input-field" value={doc.discountAmount || 0} onChange={(e) => onChangeField('discountAmount', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Applicable Tax (INR)</label>
                  <input type="number" className="input-field" value={doc.taxAmount || 0} onChange={(e) => onChangeField('taxAmount', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Advance (INR)</label>
                  <input type="number" className="input-field" value={doc.advanceAmount || 0} onChange={(e) => onChangeField('advanceAmount', e.target.value)} />
                </div>
              </div>

              <div className="summary-box">
                <div className="summary-line">
                  <span>Subtotal:</span>
                  <span className="value">{formatMoney(quoteTotals.subtotal, 'INR')}</span>
                </div>
                <div className="summary-line total">
                  <span>Total Payable / Balance:</span>
                  <span className="value">
                    {formatMoney(quoteTotals.totalPayable, 'INR')} / {formatMoney(quoteTotals.balance, 'INR')}
                  </span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Payment Schedule / Due Date</label>
                  <input type="text" className="input-field" value={doc.paymentSchedule || ''} onChange={(e) => onChangeField('paymentSchedule', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Estimated Start Date</label>
                  <input type="date" className="input-field" value={doc.estimatedStartDate || ''} onChange={(e) => onChangeField('estimatedStartDate', e.target.value)} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Agency Representative</label>
                  <input type="text" className="input-field" value={doc.agencyRepName || ''} onChange={(e) => onChangeField('agencyRepName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Signatory</label>
                  <input type="text" className="input-field" value={doc.clientRepName || ''} onChange={(e) => onChangeField('clientRepName', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 03: SCOPE OF WORK */}
      {activeFormType === 'scope-of-work' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Engagement Details</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Client / Brand</label>
                  <input type="text" className="input-field" value={doc.clientBrand || ''} onChange={(e) => onChangeField('clientBrand', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Agreement / Quotation Ref</label>
                  <input type="text" className="input-field" value={doc.agreementQuoteRef || ''} onChange={(e) => { onChangeField('agreementQuoteRef', e.target.value); onChangeField('referenceNumber', e.target.value); }} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Period From</label>
                  <input type="date" className="input-field" value={doc.servicePeriodFrom || ''} onChange={(e) => onChangeField('servicePeriodFrom', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Period To</label>
                  <input type="date" className="input-field" value={doc.servicePeriodTo || ''} onChange={(e) => onChangeField('servicePeriodTo', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Monthly / Project Fee (INR)</label>
                  <input type="text" className="input-field" placeholder="₹50,000" value={doc.monthlyFee || ''} onChange={(e) => onChangeField('monthlyFee', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Deliverables, Stack &amp; Exclusions</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              {(doc.deliverables || []).map((row, idx) => (
                <div key={idx} className="item-row">
                  <div className="item-row-top">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Deliverable / milestone"
                      value={row.deliverable}
                      onChange={(e) => updateArrayItem('deliverables', idx, 'deliverable', e.target.value)}
                    />
                    <button type="button" className="btn-remove-item" onClick={() => removeArrayItem('deliverables', idx)}>
                      ✕
                    </button>
                  </div>
                  <div className="form-row">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Phase / qty"
                      value={row.qtyMonth}
                      onChange={(e) => updateArrayItem('deliverables', idx, 'qtyMonth', e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Notes / specs"
                      value={row.notes}
                      onChange={(e) => updateArrayItem('deliverables', idx, 'notes', e.target.value)}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => addArrayItem('deliverables', { deliverable: '', qtyMonth: '', notes: '' })}
              >
                + Add Deliverable
              </button>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {[
                  ...(doc.serviceTrack !== 'technical'
                    ? [
                        { key: 'instagram', label: 'Instagram' },
                        { key: 'facebook', label: 'Facebook' },
                        { key: 'linkedin', label: 'LinkedIn' },
                        { key: 'gbp', label: 'Google Business' },
                        { key: 'youtube', label: 'YouTube' }
                      ]
                    : []),
                  ...(doc.serviceTrack !== 'marketing'
                    ? [
                        { key: 'webApp', label: 'Web / React App' },
                        { key: 'mobileApp', label: 'Mobile App' },
                        { key: 'apiPostgres', label: 'API & PostgreSQL' },
                        { key: 'cloudDeploy', label: 'Cloud / Hosting' }
                      ]
                    : [])
                ].map((plat) => (
                  <label key={plat.key} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(doc.platforms?.[plat.key])}
                      onChange={(e) =>
                        onChangeField('platforms', { ...(doc.platforms || {}), [plat.key]: e.target.checked })
                      }
                    />
                    <span>{plat.label}</span>
                  </label>
                ))}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Included Revisions / UAT</label>
                  <input type="text" className="input-field" value={doc.revisionRounds || ''} onChange={(e) => onChangeField('revisionRounds', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Approval Turnaround (days)</label>
                  <input type="text" className="input-field" value={doc.approvalTurnaround || ''} onChange={(e) => onChangeField('approvalTurnaround', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Source Code / Raw Files Policy</label>
                <input type="text" className="input-field" value={doc.rawFootagePolicy || ''} onChange={(e) => onChangeField('rawFootagePolicy', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Excluded Services / Special Conditions</label>
                <textarea className="textarea-field" rows={2} value={doc.excludedServices || ''} onChange={(e) => onChangeField('excludedServices', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Representative</label>
                  <input type="text" className="input-field" value={doc.agencyRepName || ''} onChange={(e) => onChangeField('agencyRepName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Signatory</label>
                  <input type="text" className="input-field" value={doc.clientRepName || ''} onChange={(e) => onChangeField('clientRepName', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 04: ADVANCE PAYMENT INVOICE */}
      {activeFormType === 'advance-invoice' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Billing &amp; Supplier Defaults</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row-3">
                <div className="form-group">
                  <label>Invoice / Receipt Ref</label>
                  <input type="text" className="input-field" value={doc.invoiceRef || ''} onChange={(e) => { onChangeField('invoiceRef', e.target.value); onChangeField('referenceNumber', e.target.value); }} />
                </div>
                <div className="form-group">
                  <label>Issue Date</label>
                  <input type="date" className="input-field" value={doc.issueDate || ''} onChange={(e) => onChangeField('issueDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" className="input-field" value={doc.dueDate || ''} onChange={(e) => onChangeField('dueDate', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Supplier Legal Name (Owner)</label>
                  <input type="text" className="input-field" value={doc.supplierName || ''} onChange={(e) => onChangeField('supplierName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Legal / Billing Name</label>
                  <input type="text" className="input-field" value={doc.clientName || ''} onChange={(e) => onChangeField('clientName', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Supplier Address</label>
                  <input type="text" className="input-field" value={doc.supplierAddress || ''} onChange={(e) => onChangeField('supplierAddress', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Billing Address</label>
                  <input type="text" className="input-field" value={doc.clientAddress || ''} onChange={(e) => onChangeField('clientAddress', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Supplier GSTIN</label>
                  <input type="text" className="input-field" value={doc.supplierGstin || ''} onChange={(e) => onChangeField('supplierGstin', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client GSTIN</label>
                  <input type="text" className="input-field" value={doc.clientGstin || ''} onChange={(e) => onChangeField('clientGstin', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Amount Payable &amp; Payment Record</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Service Package Fee (INR)</label>
                  <input type="number" className="input-field" value={doc.servicePackageFee || 0} onChange={(e) => onChangeField('servicePackageFee', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Other Agreed Charges (INR)</label>
                  <input type="number" className="input-field" value={doc.otherAgreedCharges || 0} onChange={(e) => onChangeField('otherAgreedCharges', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Discount (INR)</label>
                  <input type="number" className="input-field" value={doc.discountAmount || 0} onChange={(e) => onChangeField('discountAmount', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Applicable GST (INR)</label>
                  <input type="number" className="input-field" value={doc.applicableGst || 0} onChange={(e) => onChangeField('applicableGst', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Advance Payable (INR)</label>
                  <input type="number" className="input-field" value={doc.advancePayable || 0} onChange={(e) => onChangeField('advancePayable', e.target.value)} />
                </div>
              </div>

              <div className="summary-box">
                <div className="summary-line">
                  <span>Total Package Amount:</span>
                  <span className="value">{formatMoney(advTotals.totalPackage, 'INR')}</span>
                </div>
                <div className="summary-line total">
                  <span>Remaining Balance After Advance:</span>
                  <span className="value">{formatMoney(advTotals.remainingBalance, 'INR')}</span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Account Holder / UPI ID (Owner)</label>
                  <input type="text" className="input-field" value={doc.accountHolderUpi || ''} onChange={(e) => onChangeField('accountHolderUpi', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Bank / Account / IFSC (Owner)</label>
                  <input type="text" className="input-field" value={doc.bankAccountIfsc || ''} onChange={(e) => onChangeField('bankAccountIfsc', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select-field" value={doc.paymentMode || 'pending'} onChange={(e) => onChangeField('paymentMode', e.target.value)}>
                    <option value="pending">Payment pending</option>
                    <option value="upi">UPI</option>
                    <option value="bank">Bank transfer</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount Received (INR)</label>
                  <input type="text" className="input-field" value={doc.amountReceived || ''} onChange={(e) => onChangeField('amountReceived', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Received Date</label>
                  <input type="date" className="input-field" value={doc.receivedDate || ''} onChange={(e) => onChangeField('receivedDate', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Transaction / UTR Reference</label>
                  <input type="text" className="input-field" value={doc.transactionUtrRef || ''} onChange={(e) => onChangeField('transactionUtrRef', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Balance Due Date</label>
                  <input type="date" className="input-field" value={doc.balanceDueDate || ''} onChange={(e) => onChangeField('balanceDueDate', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 05: ACCESS & CREDENTIALS HANDOVER */}
      {activeFormType === 'access-handover' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Account &amp; Infra Ownership</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Client / Brand</label>
                  <input type="text" className="input-field" value={doc.clientBrand || ''} onChange={(e) => onChangeField('clientBrand', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Account Owner / Tech Admin</label>
                  <input type="text" className="input-field" value={doc.accountOwnerAdmin || ''} onChange={(e) => onChangeField('accountOwnerAdmin', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Owner Email / Contact</label>
                  <input type="text" className="input-field" value={doc.ownerEmailContact || ''} onChange={(e) => onChangeField('ownerEmailContact', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Agency Access Email / Business ID</label>
                  <input type="text" className="input-field" value={doc.agencyAccessEmail || ''} onChange={(e) => onChangeField('agencyAccessEmail', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Platform &amp; Infrastructure Access</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              {(doc.assets || []).map((row, idx) => (
                <div key={idx} className="item-row">
                  <div className="item-row-top">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Platform / technical asset"
                      value={row.platform}
                      onChange={(e) => updateArrayItem('assets', idx, 'platform', e.target.value)}
                    />
                    <button type="button" className="btn-remove-item" onClick={() => removeArrayItem('assets', idx)}>
                      ✕
                    </button>
                  </div>
                  <div className="form-row">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Handle / domain / repo"
                      value={row.handleId}
                      onChange={(e) => updateArrayItem('assets', idx, 'handleId', e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Role / status"
                      value={row.roleStatus}
                      onChange={(e) => updateArrayItem('assets', idx, 'roleStatus', e.target.value)}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => addArrayItem('assets', { platform: '', handleId: '', roleStatus: '' })}
              >
                + Add Asset / Repo
              </button>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.partnerRoleBased)} onChange={(e) => onChangeField('partnerRoleBased', e.target.checked)} />
                  <span>Partner / role-based access</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.twoFactorEnabled)} onChange={(e) => onChangeField('twoFactorEnabled', e.target.checked)} />
                  <span>2FA enabled</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.clientOwnsAssets)} onChange={(e) => onChangeField('clientOwnsAssets', e.target.checked)} />
                  <span>Client owns assets</span>
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Ad / Cloud Billing Owner</label>
                  <input type="text" className="input-field" value={doc.adAccountBillingOwner || ''} onChange={(e) => onChangeField('adAccountBillingOwner', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Authorized Ad / Infra Budget</label>
                  <input type="text" className="input-field" placeholder="₹25,000" value={doc.authorizedMonthlyAdBudget || ''} onChange={(e) => onChangeField('authorizedMonthlyAdBudget', e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Access Granted Date</label>
                  <input type="date" className="input-field" value={doc.accessGrantedDate || ''} onChange={(e) => onChangeField('accessGrantedDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Access Expiry / Removal Date</label>
                  <input type="date" className="input-field" value={doc.accessExpiryDate || ''} onChange={(e) => onChangeField('accessExpiryDate', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 06: PROJECT KICKOFF & TIMELINE */}
      {activeFormType === 'kickoff-schedule' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 / Kickoff Overview</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Client / Brand</label>
                  <input type="text" className="input-field" value={doc.clientBrand || ''} onChange={(e) => onChangeField('clientBrand', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Project Title</label>
                  <input type="text" className="input-field" value={doc.projectTitle || ''} onChange={(e) => onChangeField('projectTitle', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Kickoff Date</label>
                  <input type="date" className="input-field" value={doc.kickoffDate || ''} onChange={(e) => onChangeField('kickoffDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Target Go-Live</label>
                  <input type="date" className="input-field" value={doc.targetGoLiveDate || ''} onChange={(e) => onChangeField('targetGoLiveDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client SPOC</label>
                  <input type="text" className="input-field" value={doc.clientSpoc || ''} onChange={(e) => onChangeField('clientSpoc', e.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>02 &amp; 03 / Sprint Milestones &amp; Cadence</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              {(doc.milestones || []).map((m, idx) => (
                <div key={idx} className="item-row">
                  <div className="item-row-top">
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Phase / milestone"
                      value={m.phase}
                      onChange={(e) => updateArrayItem('milestones', idx, 'phase', e.target.value)}
                    />
                    <button type="button" className="btn-remove-item" onClick={() => removeArrayItem('milestones', idx)}>
                      ✕
                    </button>
                  </div>
                  <div className="form-row-3">
                    <input type="date" className="input-field" value={m.targetDate} onChange={(e) => updateArrayItem('milestones', idx, 'targetDate', e.target.value)} />
                    <input type="text" className="input-field" placeholder="Owner" value={m.owner} onChange={(e) => updateArrayItem('milestones', idx, 'owner', e.target.value)} />
                    <input type="text" className="input-field" placeholder="Key deliverable" value={m.deliverable} onChange={(e) => updateArrayItem('milestones', idx, 'deliverable', e.target.value)} />
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => addArrayItem('milestones', { phase: '', targetDate: '', owner: '', deliverable: '' })}
              >
                + Add Sprint Milestone
              </button>

              <div className="form-row">
                <div className="form-group">
                  <label>Communication Channel</label>
                  <input type="text" className="input-field" value={doc.commChannel || ''} onChange={(e) => onChangeField('commChannel', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Review Cadence</label>
                  <input type="text" className="input-field" value={doc.reviewCadence || ''} onChange={(e) => onChangeField('reviewCadence', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Client Dependencies</label>
                <textarea className="textarea-field" rows={2} value={doc.clientDependencies || ''} onChange={(e) => onChangeField('clientDependencies', e.target.value)} />
              </div>
            </div>
          </section>
        </>
      )}

      {/* FORM 07: NDA & IP OWNERSHIP SIGN-OFF */}
      {activeFormType === 'nda-closure' && (
        <>
          <section className="form-card open">
            <div className="card-header">
              <div className="card-header-left">
                <div>
                  <h2>01 &amp; 02 / Confidentiality &amp; IP Ownership</h2>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Disclosing Party (Client)</label>
                  <input type="text" className="input-field" value={doc.disclosingParty || ''} onChange={(e) => onChangeField('disclosingParty', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Receiving Party (Agency)</label>
                  <input type="text" className="input-field" value={doc.receivingParty || ''} onChange={(e) => onChangeField('receivingParty', e.target.value)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Agreement Ref</label>
                  <input type="text" className="input-field" value={doc.agreementRef || ''} onChange={(e) => onChangeField('agreementRef', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Effective Date</label>
                  <input type="date" className="input-field" value={doc.effectiveDate || ''} onChange={(e) => onChangeField('effectiveDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Term</label>
                  <input type="text" className="input-field" value={doc.confidentialityTerm || ''} onChange={(e) => onChangeField('confidentialityTerm', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>IP Ownership Rule</label>
                <input type="text" className="input-field" value={doc.ipOwnershipRule || ''} onChange={(e) => onChangeField('ipOwnershipRule', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Confidentiality Clause</label>
                <textarea className="textarea-field" rows={2} value={doc.ndaClause1 || ''} onChange={(e) => onChangeField('ndaClause1', e.target.value)} />
              </div>
              <div className="form-group">
                <label>IP &amp; Source Code Transfer Clause</label>
                <textarea className="textarea-field" rows={2} value={doc.ndaClause2 || ''} onChange={(e) => onChangeField('ndaClause2', e.target.value)} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.finalDeliverablesConfirmed)} onChange={(e) => onChangeField('finalDeliverablesConfirmed', e.target.checked)} />
                  <span>Deliverables / Source Handed Over</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.accessRevokedOrTransferred)} onChange={(e) => onChangeField('accessRevokedOrTransferred', e.target.checked)} />
                  <span>Credentials / Ownership Verified</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a', fontSize: '0.8rem' }}>
                  <input type="checkbox" checked={Boolean(doc.balanceSettled)} onChange={(e) => onChangeField('balanceSettled', e.target.checked)} />
                  <span>Final Balance Settled</span>
                </label>
              </div>
              <div className="form-group">
                <label>Handover Notes / Git Repo / Drive Links</label>
                <input type="text" className="input-field" value={doc.handoverNotes || ''} onChange={(e) => onChangeField('handoverNotes', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Agency Representative</label>
                  <input type="text" className="input-field" value={doc.agencyRepName || ''} onChange={(e) => onChangeField('agencyRepName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Client Authorized Signatory</label>
                  <input type="text" className="input-field" value={doc.clientRepName || ''} onChange={(e) => onChangeField('clientRepName', e.target.value)} />
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </aside>
  );
}
