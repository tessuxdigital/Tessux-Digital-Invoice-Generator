import React, { useMemo, useState } from 'react';
import { formatDate, formatMoney, getTodayString } from '../utils/invoiceLogic';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function InvoicesVaultModule({
  invoices,
  loading,
  onCreateNew,
  onLoadInvoice,
  onToggleStatus,
  onPrintDirect,
  onDownloadDbPdf,
  onCloneInvoice,
  onDeleteInvoice,
  onClearAll,
  onExportJson,
  onImportJson
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const today = getTodayString();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (invoices || []).filter((inv) => {
      const st = (inv.status || 'draft').toLowerCase();
      const isOverdue = st === 'overdue' || (st === 'pending' && inv.dueDate && inv.dueDate < today);
      if (statusFilter === 'pending' && st !== 'pending') return false;
      if (statusFilter === 'paid' && st !== 'paid') return false;
      if (statusFilter === 'overdue' && !isOverdue) return false;
      if (statusFilter === 'draft' && st !== 'draft') return false;
      if (!q) return true;
      return (
        (inv.invoiceNumber || '').toLowerCase().includes(q) ||
        (inv.clientName || '').toLowerCase().includes(q) ||
        (inv.clientCompany || '').toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter, today]);

  return (
    <div className="dash-content-scroll">
      <div className="dash-module-card">
        <div className="dash-card-head">
          <h3>Invoices &amp; Stored PDF Vault ({(invoices || []).length})</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={onCreateNew}>
              + New Invoice
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
              Backup JSON
            </button>
            <label className="btn btn-secondary btn-sm" style={{ margin: 0, cursor: 'pointer' }}>
              Restore JSON
              <input
                type="file"
                accept=".json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportJson(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button type="button" className="btn btn-danger btn-sm" onClick={onClearAll}>
              Clear All
            </button>
          </div>
        </div>

        <div className="crud-filter-row">
          <input
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Search by invoice #, client or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="crud-status-tabs">
            {['all', 'pending', 'paid', 'overdue', 'draft'].map((st) => (
              <button
                key={st}
                type="button"
                className={`crud-filter-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="history-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>Loading invoices...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-dim)' }}>No matching invoices found.</div>
          ) : (
            filtered.map((item) => {
              const curStatus = (item.status || 'draft').toLowerCase();
              const nextToggleStatus = curStatus === 'paid' ? 'pending' : 'paid';
              const isOverdue = curStatus === 'pending' && item.dueDate && item.dueDate < today;

              return (
                <div key={item.id} className="crud-invoice-card">
                  <div className="crud-card-top">
                    <div className="crud-card-id-block">
                      <span className="crud-inv-num">{item.invoiceNumber || 'TD-DRAFT'}</span>
                      <span className={`badge badge-${curStatus}`}>{curStatus.toUpperCase()}</span>
                      {isOverdue && (
                        <span className="badge badge-overdue" style={{ background: '#ef4444', color: '#fff' }}>
                          OVERDUE
                        </span>
                      )}
                      {item.hasPdf && <span className="badge-pdf-saved">PDF Saved ({formatBytes(item.pdfSizeBytes)})</span>}
                    </div>
                    <div className="crud-inv-total">{formatMoney(item.computedTotal || 0, item.currency || 'INR')}</div>
                  </div>
                  <div className="crud-card-mid">
                    <div className="crud-client-name">
                      <strong>{item.clientCompany || item.clientName || 'Unnamed Client'}</strong>
                      {item.clientCompany && item.clientName && <span className="crud-contact-sub">({item.clientName})</span>}
                    </div>
                  </div>
                  <div className="crud-card-meta">
                    <span>Date: <strong>{formatDate(item.issueDate) || '-'}</strong></span>
                    <span>Due: <strong>{formatDate(item.dueDate) || '-'}</strong></span>
                    <span>Items: <strong>{item.itemCount ?? 0}</strong></span>
                  </div>
                  <div className="crud-card-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onLoadInvoice(item.id)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onToggleStatus(item.id, nextToggleStatus)}>
                      {curStatus === 'paid' ? 'Mark Pending' : 'Mark Paid'}
                    </button>
                    {item.hasPdf && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onDownloadDbPdf(item.id, item.pdfFileName || `${item.invoiceNumber}.pdf`)}
                      >
                        Get DB PDF
                      </button>
                    )}
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onPrintDirect(item.id)}>
                      Print/PDF
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onCloneInvoice(item.id)}>
                      Clone
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ marginLeft: 'auto' }}
                      onClick={() => onDeleteInvoice(item.id, item.invoiceNumber)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
