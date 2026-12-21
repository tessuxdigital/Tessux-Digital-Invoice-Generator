import React, { useMemo, useState } from 'react';
import { OFFER_CATEGORIES } from '../utils/offerData';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getOfferStatusBadge(status) {
  if (status === 'accepted') return 'badge-paid';
  if (status === 'issued') return 'badge-pending';
  return 'badge-draft';
}

export default function OffersVaultModule({
  offers,
  loading,
  onCreateNewOffer,
  onLoadOffer,
  onDownloadDbPdf,
  onCloneOffer,
  onDeleteOffer
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const enriched = useMemo(() => {
    return (offers || []).map((item) => {
      let parsed = null;
      try {
        parsed = item.payloadJson ? JSON.parse(item.payloadJson) : null;
      } catch {
        parsed = null;
      }
      const cat = parsed
        ? OFFER_CATEGORIES.find((c) => c.id === parsed.offerCategory) || OFFER_CATEGORIES[0]
        : OFFER_CATEGORIES[0];
      return {
        ...item,
        parsed,
        categoryLabel: cat.shortLabel
      };
    });
  }, [offers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((item) => {
      const st = (item.status || 'draft').toLowerCase();
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        (item.referenceNumber || '').toLowerCase().includes(q) ||
        (item.clientName || '').toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.parsed?.position || '').toLowerCase().includes(q)
      );
    });
  }, [enriched, search, statusFilter]);

  return (
    <div className="dash-content-scroll">
      <div className="dash-module-card">
        <div className="dash-card-head">
          <h3>Offer Letters Vault — Interns &amp; Employees ({(offers || []).length})</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onCreateNewOffer('internship')}>
              + Intern Offer
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onCreateNewOffer('employee')}>
              + Employee Offer
            </button>
          </div>
        </div>

        <div className="crud-filter-row">
          <input
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Search by ref no (TD/HR/...), candidate name, or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select-field"
            style={{ width: 200 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="issued">Issued</option>
            <option value="accepted">Accepted</option>
          </select>
        </div>

        <div className="history-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>Loading saved offer letters...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>
              No offer letters saved yet. Create an Internship or Employee Offer Letter!
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="crud-invoice-card">
                <div className="crud-card-top">
                  <div className="crud-card-id-block">
                    <span className="crud-inv-num">{item.referenceNumber || 'TD/HR'}</span>
                    <strong style={{ color: '#0f172a' }}>{item.parsed?.position || item.title}</strong>
                    <span className="badge badge-draft">{item.categoryLabel}</span>
                    {item.hasPdf && <span className="badge-pdf-saved">PDF Saved ({formatBytes(item.pdfSizeBytes)})</span>}
                  </div>
                  <span className={`badge ${getOfferStatusBadge(item.status)}`}>
                    {(item.status || 'draft').toUpperCase()}
                  </span>
                </div>

                <div className="crud-card-mid">
                  <div className="crud-client-name">
                    <strong>{item.clientName || 'No Candidate Name'}</strong>
                    {item.parsed?.joiningDate && (
                      <span style={{ marginLeft: 10, color: 'var(--text-dim)', fontSize: '0.78rem' }}>
                        Joining: {item.parsed.joiningDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="crud-card-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onLoadOffer(item.id)}>
                    Edit in Studio
                  </button>
                  {item.hasPdf && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onDownloadDbPdf(item.id)}
                    >
                      Get DB PDF
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onCloneOffer(item.id)}
                  >
                    Clone
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDeleteOffer(item.id)}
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
