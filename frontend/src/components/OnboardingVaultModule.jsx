import React, { useMemo, useState } from 'react';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function OnboardingVaultModule({
  docs,
  loading,
  onCreateNewForm,
  onLoadDoc,
  onDownloadDbPdf,
  onDeleteDoc
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (docs || []).filter((d) => {
      if (typeFilter !== 'all' && d.formType !== typeFilter) return false;
      if (!q) return true;
      return (
        (d.title || '').toLowerCase().includes(q) ||
        (d.referenceNumber || '').toLowerCase().includes(q) ||
        (d.clientName || '').toLowerCase().includes(q)
      );
    });
  }, [docs, search, typeFilter]);

  return (
    <div className="dash-content-scroll">
      <div className="dash-module-card">
        <div className="dash-card-head">
          <h3>Client Onboarding Archive &amp; PDFs ({(docs || []).length})</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onCreateNewForm('service-agreement')}>
            + New Onboarding Doc
          </button>
        </div>

        <div className="crud-filter-row">
          <input
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Search by client, document title, or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select-field" style={{ width: 220 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All Form Types</option>
            <option value="service-agreement">01 · Service Agreement</option>
            <option value="quotation">02 · Quotation / Proposal</option>
            <option value="scope-of-work">03 · Scope of Work</option>
            <option value="advance-invoice">04 · Advance Payment Invoice</option>
            <option value="access-handover">05 · Access &amp; Credentials</option>
            <option value="kickoff-schedule">06 · Kickoff &amp; Timeline</option>
            <option value="nda-closure">07 · NDA &amp; IP Sign-Off</option>
          </select>
        </div>

        <div className="history-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>Loading onboarding documents...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>
              No onboarding forms saved yet. Create one from Onboarding Studio!
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="crud-invoice-card">
                <div className="crud-card-top">
                  <div className="crud-card-id-block">
                    <span className="crud-inv-num">FORM {item.formCode}</span>
                    <strong style={{ color: '#0f172a' }}>{item.title}</strong>
                    {item.referenceNumber && <span className="badge badge-draft">{item.referenceNumber}</span>}
                    {item.hasPdf && <span className="badge-pdf-saved">PDF Saved ({formatBytes(item.pdfSizeBytes)})</span>}
                  </div>
                  <span className="badge badge-pending">{(item.status || 'draft').toUpperCase()}</span>
                </div>
                <div className="crud-card-mid">
                  <div className="crud-client-name">
                    <strong>{item.clientName || 'No Client Entered Yet'}</strong>
                  </div>
                </div>
                <div className="crud-card-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onLoadDoc(item.id)}>
                    Edit in Studio
                  </button>
                  {item.hasPdf && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onDownloadDbPdf(item.id, item.pdfFileName || `${item.formType}.pdf`)}
                    >
                      Get DB PDF
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => onDeleteDoc(item.id, item.title)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
