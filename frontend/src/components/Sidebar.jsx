import React from 'react';
import { getRouteForModule } from '../utils/routes';

export default function Sidebar({
  activeModule,
  mobileOpen,
  pgConnected,
  invoiceCount,
  quotationCount,
  offerCount,
  onboardingCount,
  onSelectModule,
  onCloseMobile,
  onLock
}) {
  const navGroups = [
    {
      label: 'Workspace',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard Overview',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <rect x="3" y="3" width="7" height="9" rx="1" />
              <rect x="14" y="3" width="7" height="5" rx="1" />
              <rect x="14" y="12" width="7" height="9" rx="1" />
              <rect x="3" y="16" width="7" height="5" rx="1" />
            </svg>
          )
        }
      ]
    },
    {
      label: 'Billing & Invoices',
      items: [
        {
          id: 'invoices-studio',
          label: 'Invoice Studio',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          )
        },
        {
          id: 'invoices-vault',
          label: 'Invoices & PDF Vault',
          badge: invoiceCount,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          )
        }
      ]
    },
    {
      label: 'Quotations (General)',
      items: [
        {
          id: 'quotation-studio',
          label: 'Quotation Studio',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M9 15h6" />
              <path d="M9 11h3" />
            </svg>
          )
        },
        {
          id: 'quotation-vault',
          label: 'Quotations Vault',
          badge: quotationCount,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          )
        }
      ]
    },
    {
      label: 'HR & Offer Letters',
      items: [
        {
          id: 'offer-studio',
          label: 'Offer Letter Studio',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <polyline points="17 11 19 13 23 9" />
            </svg>
          )
        },
        {
          id: 'offer-vault',
          label: 'Offer Letters Vault',
          badge: offerCount,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          )
        }
      ]
    },
    {
      label: 'Client Onboarding',
      items: [
        {
          id: 'onboarding-studio',
          label: 'Onboarding Studio',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
            </svg>
          )
        },
        {
          id: 'onboarding-vault',
          label: 'Onboarding Archive',
          badge: onboardingCount,
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          )
        }
      ]
    },
    {
      label: 'Organization & Vault',
      items: [
        {
          id: 'company-settings',
          label: 'Company Defaults',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M3 21h18M5 21V7l8-4 6 4v14M9 21v-4h4v4" />
            </svg>
          )
        },
        {
          id: 'security',
          label: 'Security & Admin Pass',
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          )
        }
      ]
    }
  ];

  return (
    <>
      <div className={`dash-sidebar-backdrop no-print ${mobileOpen ? 'open' : ''}`} onClick={onCloseMobile} />
      <aside className={`dash-sidebar no-print ${mobileOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-top">
          <div className="dash-brand-card">
            <img src="/assets/tessux-logo.jpg" alt="Tessux Digital Private Limited" className="dash-brand-logo" />
            <div>
              <div className="dash-brand-name">TessuxBooks</div>
              <div className="dash-brand-sub">TESSUX DIGITAL PVT LTD</div>
            </div>
          </div>

          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="dash-nav-group-label">{group.label}</div>
              <div className="dash-nav-list">
                {group.items.map((item) => (
                  <a
                    key={item.id}
                    href={getRouteForModule(item.id)}
                    className={`dash-nav-item ${activeModule === item.id ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                        e.preventDefault();
                        onSelectModule(item.id);
                        onCloseMobile();
                      }
                    }}
                  >
                    <span className="dash-nav-item-left">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && <span className="dash-nav-badge">{item.badge}</span>}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="dash-sidebar-footer">
          <div className="vault-pill" style={{ justifyContent: 'center' }}>
            <span className="vault-dot"></span>
            <span>{pgConnected ? 'PostgreSQL Connected' : 'Local Admin Vault'}</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={onLock}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>Lock TessuxBooks</span>
          </button>
        </div>
      </aside>
    </>
  );
}
