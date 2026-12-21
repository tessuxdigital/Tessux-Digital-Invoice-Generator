import React, { useMemo, useState } from 'react';
import { formatMoney } from '../utils/invoiceLogic';
import { QUOTATION_PURPOSES, computeCommonQuotationTotals } from '../utils/quotationData';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getStatusBadgeClass(status) {
  if (status === 'accepted') return 'badge-paid';
  if (status === 'sent') return 'badge-pending';
  return 'badge-draft';
}

export default function QuotationsVaultModule({
  quotations,
  loading,
  onCreateNewQuotation,
  onLoadQuotation,
  onDownloadDbPdf,
  onConvertToInvoice,
  onCloneQuotation,
  onDeleteQuotation
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const enriched = useMemo(() => {
    return (quotations || []).map((item) => {
      let parsed = null;
      try {
        parsed = item.payloadJson ? JSON.parse(item.payloadJson) : null;
      } catch {
        parsed = null;
      }
      const totals = parsed ? computeCommonQuotationTotals(parsed) : null;
      const purposeMeta = parsed
        ? QUOTATION_PURPOSES.find((p) => p.id === parsed.purpose) || QUOTATION_PURPOSES[0]
        : QUOTATION_PURPOSES[0];
      return {
        ...item,
        parsed,
        totals,
        purposeLabel: purposeMeta.label
      };
    });
  }, [quotations]);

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
        (item.purposeLabel || '').toLowerCase().includes(q)
      );
    });
  }, [enriched, search, statusFilter]);

  return (
    <div className="dash-content-scroll">
      <div className="dash-module-card">
        <div className="dash-card-head">
          <h3>Common Quotations &amp; PDFs Vault ({(quotations || []).length})</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onCreateNewQuotation('general')}>
            + New Quotation
          </button>
        </div>

        <div className="crud-filter-row">
          <input
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Search by quote #, client name, subject or purpose..."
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
            <option value="sent">Sent to Client</option>
            <option value="accepted">Accepted / Approved</option>
          </select>
        </div>

        <div className="history-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>Loading saved quotations...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>
              No common quotations saved yet. Create one from Quotation Studio!
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="crud-invoice-card">
                <div className="crud-card-top">
                  <div className="crud-card-id-block">
                    <span className="crud-inv-num">{item.referenceNumber || 'TD-QT'}</span>
                    <strong style={{ color: '#0f172a' }}>{item.title || 'Commercial Quotation'}</strong>
                    <span className="badge badge-draft">{item.purposeLabel}</span>
                    {item.hasPdf && <span className="badge-pdf-saved">PDF Saved ({formatBytes(item.pdfSizeBytes)})</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {item.totals && (
                      <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>
                        {formatMoney(item.totals.grandTotal, item.parsed?.currency || 'INR')}
                      </strong>
                    )}
                    <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                      {(item.status || 'draft').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="crud-card-mid">
                  <div className="crud-client-name">
                    <strong>{item.clientName || 'No Client Entered Yet'}</strong>
                    {item.parsed?.validUntil && (
                      <span style={{ marginLeft: 10, color: 'var(--text-dim)', fontSize: '0.78rem' }}>
                        Valid Until: {item.parsed.validUntil}
                      </span>
                    )}
                  </div>
                </div>

                <div className="crud-card-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onLoadQuotation(item.id)}>
                    Edit in Studio
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => onConvertToInvoice(item.id)}
                  >
                    Convert → Invoice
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
                    onClick={() => onCloneQuotation(item.id)}
                  >
                    Clone
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDeleteQuotation(item.id)}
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
