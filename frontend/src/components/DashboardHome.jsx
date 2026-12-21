import React, { useMemo } from 'react';
import { formatDate, formatMoney, getTodayString } from '../utils/invoiceLogic';
import { ONBOARDING_FORMS } from '../utils/onboardingData';

export default function DashboardHome({
  profile,
  invoices,
  quotations,
  offers,
  onboardingDocs,
  pgConnected,
  onNavigate,
  onNewInvoice,
  onFillDemoInvoice,
  onNewQuotation,
  onNewOffer,
  onNewOnboardingForm,
  onLoadInvoice,
  onDownloadInvoicePdf,
  onLoadQuotation,
  onLoadOffer,
  onLoadOnboardingDoc
}) {
  const today = getTodayString();

  const metrics = useMemo(() => {
    let paidTotal = 0;
    let pendingTotal = 0;
    let overdueCount = 0;
    let savedPdfs = 0;

    (invoices || []).forEach((inv) => {
      const amt = parseFloat(inv.computedTotal) || 0;
      const st = (inv.status || 'draft').toLowerCase();
      if (st === 'paid') paidTotal += amt;
      else if (st === 'pending') {
        pendingTotal += amt;
        if (inv.dueDate && inv.dueDate < today) overdueCount++;
      } else if (st === 'overdue') {
        pendingTotal += amt;
        overdueCount++;
      }
      if (inv.hasPdf) savedPdfs++;
    });

    (onboardingDocs || []).forEach((d) => {
      if (d.hasPdf) savedPdfs++;
    });

    (quotations || []).forEach((q) => {
      if (q.hasPdf) savedPdfs++;
    });

    (offers || []).forEach((o) => {
      if (o.hasPdf) savedPdfs++;
    });

    return {
      paidTotal,
      pendingTotal,
      overdueCount,
      savedPdfs,
      totalInvoices: (invoices || []).length,
      totalQuotations: (quotations || []).length,
      totalOffers: (offers || []).length,
      totalOnboarding: (onboardingDocs || []).length
    };
  }, [invoices, quotations, offers, onboardingDocs, today]);

  return (
    <div className="dash-content-scroll">
      {/* KPI CARDS */}
      <div className="dash-kpi-grid">
        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Collected Revenue</span>
          <span className="dash-kpi-val" style={{ color: '#059669' }}>
            {formatMoney(metrics.paidTotal, 'INR')}
          </span>
          <span className="dash-kpi-sub">Paid invoices across all clients</span>
        </div>
        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Pending Receivables</span>
          <span className="dash-kpi-val" style={{ color: '#d97706' }}>
            {formatMoney(metrics.pendingTotal, 'INR')}
          </span>
          <span className="dash-kpi-sub">{metrics.overdueCount} overdue invoices</span>
        </div>
        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Quotes, HR &amp; Onboarding</span>
          <span className="dash-kpi-val" style={{ color: '#1d4ed8' }}>
            {metrics.totalQuotations + metrics.totalOffers + metrics.totalOnboarding}
          </span>
          <span className="dash-kpi-sub">
            {metrics.totalQuotations} quotes · {metrics.totalOffers} offers · {metrics.totalOnboarding} onboarding
          </span>
        </div>
        <div className="dash-kpi-card">
          <span className="dash-kpi-label">Stored PDFs in Vault</span>
          <span className="dash-kpi-val">{metrics.savedPdfs}</span>
          <span className="dash-kpi-sub">{pgConnected ? 'PostgreSQL bytea storage' : 'Local browser PDF vault'}</span>
        </div>
      </div>

      {/* QUICK ACTIONS & OWNER COMPANY CARD */}
      <div className="dash-grid-2" style={{ marginBottom: 18 }}>
        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Quick Create — Billing &amp; Onboarding</h3>
          </div>
          <div className="dash-quick-grid">
            <button type="button" className="dash-quick-btn" onClick={onNewInvoice}>
              <strong>+ New Invoice</strong>
              <span>Blank GST / Non-GST invoice</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={onFillDemoInvoice}>
              <strong>+ Demo Agency Invoice</strong>
              <span>Preloaded SaaS &amp; SMM scopes</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewQuotation('general')}>
              <strong>+ Common Quotation</strong>
              <span>Events, Branding, Photo/Video, Custom</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewOffer('internship')}>
              <strong>+ Intern Offer Letter</strong>
              <span>Web Dev, Digital Marketing &amp; Hybrid</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewOffer('employee')}>
              <strong>+ Employee Offer Letter</strong>
              <span>Full-time employment &amp; CTC package</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewOnboardingForm('service-agreement', 'marketing')}>
              <strong>Onboard · Digital Marketing</strong>
              <span>7-step marketing onboarding flow</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewOnboardingForm('service-agreement', 'technical')}>
              <strong>Onboard · Technical / Dev</strong>
              <span>7-step software, web &amp; app flow</span>
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => onNewOnboardingForm('service-agreement', 'both')}>
              <strong>Onboard · Marketing + Tech</strong>
              <span>Combined full-suite 7-step flow</span>
            </button>
            {ONBOARDING_FORMS.slice(1, 5).map((f) => (
              <button key={f.type} type="button" className="dash-quick-btn" onClick={() => onNewOnboardingForm(f.type)}>
                <strong>
                  Form {f.code} · {f.shortTitle}
                </strong>
                <span>{f.subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Owner Company Identity</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('company-settings')}>
              Edit Defaults
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
            <img
              src={profile.logo || '/assets/tessux-logo.jpg'}
              alt="Owner Logo"
              style={{ width: 58, height: 58, borderRadius: 8, background: '#fff', padding: 3, objectFit: 'contain' }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>{profile.name}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>{profile.tagline}</div>
              <div style={{ fontSize: '0.74rem', color: '#1d4ed8', marginTop: 4, fontWeight: 600 }}>
                {profile.email} • {profile.phone}
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <div>
              <strong>Registered Office:</strong> {[profile.address, profile.city, profile.state, profile.zip].filter(Boolean).join(', ')}
            </div>
            <div>
              <strong>Bank Wire:</strong> {profile.bankName} • A/C {profile.accNumber} ({profile.accName})
            </div>
            <div>
              <strong>UPI / GPay:</strong> {profile.upiId} • {profile.gpayPhone}
            </div>
          </div>
        </div>
      </div>

      {/* RECENT INVOICES & ONBOARDING TABLES */}
      <div className="dash-grid-2">
        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Recent Invoices ({metrics.totalInvoices})</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('invoices-vault')}>
              Open Vault
            </button>
          </div>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(invoices || []).slice(0, 5).map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <strong>{inv.invoiceNumber}</strong>
                    </td>
                    <td>{inv.clientCompany || inv.clientName || '-'}</td>
                    <td>{formatDate(inv.issueDate) || '-'}</td>
                    <td>{formatMoney(inv.computedTotal || 0, inv.currency || 'INR')}</td>
                    <td>
                      <span className={`badge badge-${(inv.status || 'draft').toLowerCase()}`}>
                        {(inv.status || 'draft').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLoadInvoice(inv.id)}>
                        Edit
                      </button>
                      {inv.hasPdf && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onDownloadInvoicePdf(inv.id, inv.pdfFileName || `${inv.invoiceNumber}.pdf`)}
                        >
                          PDF
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(!invoices || invoices.length === 0) && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 24 }}>
                      No invoices saved yet. Click <strong>+ New Invoice</strong> above to start.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Recent Onboarding Docs ({metrics.totalOnboarding})</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('onboarding-vault')}>
              Open Archive
            </button>
          </div>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Form</th>
                  <th>Client</th>
                  <th>Ref</th>
                  <th>PDF</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(onboardingDocs || []).slice(0, 5).map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <strong>Form {doc.formCode}</strong> · {doc.title}
                    </td>
                    <td>{doc.clientName || '-'}</td>
                    <td>{doc.referenceNumber || '-'}</td>
                    <td>{doc.hasPdf ? <span className="badge-pdf-saved">Saved</span> : '-'}</td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLoadOnboardingDoc(doc.id)}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
                {(!onboardingDocs || onboardingDocs.length === 0) && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 24 }}>
                      No onboarding forms saved yet. Select any Form 01–07 above!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RECENT COMMON QUOTATIONS & OFFER LETTERS */}
      <div className="dash-grid-2" style={{ marginTop: 18 }}>
        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Recent Common Quotations ({metrics.totalQuotations})</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNewQuotation('general')}>
                + New Quote
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('quotation-vault')}>
                Vault
              </button>
            </div>
          </div>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Quote #</th>
                  <th>Subject / Title</th>
                  <th>Client</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(quotations || []).slice(0, 5).map((q) => (
                  <tr key={q.id}>
                    <td>
                      <strong>{q.referenceNumber || 'TD-QT'}</strong>
                    </td>
                    <td>{q.title || 'Commercial Quotation'}</td>
                    <td>{q.clientName || '-'}</td>
                    <td>
                      <span className={`badge badge-${(q.status || 'draft').toLowerCase() === 'accepted' ? 'paid' : 'pending'}`}>
                        {(q.status || 'draft').toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLoadQuotation(q.id)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {(!quotations || quotations.length === 0) && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 24 }}>
                      No common quotations saved yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dash-module-card">
          <div className="dash-card-head">
            <h3>Recent Offer Letters ({metrics.totalOffers})</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNewOffer('internship')}>
                + Intern Offer
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('offer-vault')}>
                Vault
              </button>
            </div>
          </div>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Ref No</th>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(offers || []).slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.referenceNumber || 'TD/HR'}</strong>
                    </td>
                    <td>{o.clientName || '-'}</td>
                    <td>{o.title || 'Offer Letter'}</td>
                    <td>
                      <span className={`badge badge-${(o.status || 'draft').toLowerCase() === 'accepted' ? 'paid' : 'pending'}`}>
                        {(o.status || 'draft').toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLoadOffer(o.id)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {(!offers || offers.length === 0) && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 24 }}>
                      No offer letters issued yet. Create one for interns or employees above!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
