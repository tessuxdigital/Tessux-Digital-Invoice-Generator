import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, clearAuthSession, getAuthToken, getSessionMeta, saveAuthSession } from './api/client';
import CompanyDefaultsModule from './components/CompanyDefaultsModule';
import DashboardHome from './components/DashboardHome';
import EditorPanel from './components/EditorPanel';
import InvoicePreview from './components/InvoicePreview';
import InvoicesVaultModule from './components/InvoicesVaultModule';
import LoginOverlay from './components/LoginOverlay';
import OnboardingDocumentPreview from './components/OnboardingDocumentPreview';
import OnboardingEditorPanel from './components/OnboardingEditorPanel';
import OnboardingVaultModule from './components/OnboardingVaultModule';
import OfferDocumentPreview from './components/OfferDocumentPreview';
import OfferEditorPanel from './components/OfferEditorPanel';
import OffersVaultModule from './components/OffersVaultModule';
import QuotationEditorPanel from './components/QuotationEditorPanel';
import QuotationPreview from './components/QuotationPreview';
import QuotationsVaultModule from './components/QuotationsVaultModule';
import SecurityModule from './components/SecurityModule';
import Sidebar from './components/Sidebar';
import {
  DEFAULT_PROFILE,
  buildApiInvoicePayload,
  computeTotals,
  createBlankInvoice,
  createDemoInvoice,
  formatDate,
  formatMoney
} from './utils/invoiceLogic';
import { createDefaultOnboardingDoc } from './utils/onboardingData';
import { OFFER_CATEGORIES, createBlankOfferLetter } from './utils/offerData';
import { generateInvoicePdfBlob, generateMultiPagePdfBlob, triggerBlobDownload } from './utils/pdfService';
import {
  QUOTATION_PURPOSES,
  computeCommonQuotationTotals,
  convertQuotationToInvoiceDraft,
  createBlankCommonQuotation
} from './utils/quotationData';
import { getRouteForModule, resolveModuleFromPath } from './utils/routes';

const MODULE_META = {
  dashboard: {
    title: 'TessuxBooks Dashboard',
    sub: 'TESSUX DIGITAL PRIVATE LIMITED — Billing, Onboarding & PDF Vault'
  },
  'invoices-studio': {
    title: 'Invoice Studio',
    sub: 'Live A4 invoice builder with automatic GST, discounts & PDF storage'
  },
  'invoices-vault': {
    title: 'Invoices & PDF Vault',
    sub: 'Manage invoices, payment statuses & stored PDF binaries'
  },
  'quotation-studio': {
    title: 'Common Quotation Studio',
    sub: 'Multi-purpose quotations for Events, Branding, Photo/Video, Consulting, Tech & Custom deals'
  },
  'quotation-vault': {
    title: 'Quotations Vault & PDFs',
    sub: 'Manage commercial quotations, convert quotes to invoices & download DB PDFs'
  },
  'offer-studio': {
    title: 'Offer Letter Studio',
    sub: 'Official Internship & Employee Offer Letters for Tessux Digital Private Limited'
  },
  'offer-vault': {
    title: 'Offer Letters Vault',
    sub: 'Manage issued internship & employee offer letters and 2-page PDFs'
  },
  'onboarding-studio': {
    title: 'Client Onboarding Studio',
    sub: '7-Step Onboarding Flow (01–07) for Digital Marketing, Technical & Combined Projects'
  },
  'onboarding-vault': {
    title: 'Onboarding Archive',
    sub: 'Agreements, Quotations, SOWs, Advance Invoices, Access, Kickoff & NDA PDFs'
  },
  'company-settings': {
    title: 'Company & Bank Defaults',
    sub: 'Configure default owner company profile, logo, bank wire & UPI QR'
  },
  security: {
    title: 'Security & Admin Vault',
    sub: 'Manage local/PostgreSQL admin password & inactivity auto-lock'
  }
};

export default function App() {
  const [activeModule, setActiveModuleState] = useState(() => resolveModuleFromPath(window.location.pathname));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const setActiveModule = useCallback((mod, replace = false) => {
    const valid = MODULE_META[mod] ? mod : 'dashboard';
    setActiveModuleState(valid);
    const nextPath = getRouteForModule(valid);
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState({ module: valid }, '', nextPath);
      } else {
        window.history.pushState({ module: valid }, '', nextPath);
      }
    }
  }, []);

  const [session, setSession] = useState(() => (getAuthToken() ? getSessionMeta() : null));
  const [lockReason, setLockReason] = useState('');
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [invoice, setInvoice] = useState(() => createBlankInvoice(DEFAULT_PROFILE));
  const [onboardingDoc, setOnboardingDoc] = useState(() =>
    createDefaultOnboardingDoc('service-agreement', DEFAULT_PROFILE, 'both')
  );
  const [commonQuote, setCommonQuote] = useState(() => createBlankCommonQuotation(DEFAULT_PROFILE));
  const [offerLetter, setOfferLetter] = useState(() => createBlankOfferLetter(DEFAULT_PROFILE, 'internship'));
  const [historyList, setHistoryList] = useState([]);
  const [onboardingList, setOnboardingList] = useState([]);
  const [quotationsList, setQuotationsList] = useState([]);
  const [offerLettersList, setOfferLettersList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingOnboarding, setLoadingOnboarding] = useState(false);

  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [mobileView, setMobileView] = useState('editor');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const [pgConnected, setPgConnected] = useState(false);
  const [toasts, setToasts] = useState([]);

  const paperRef = useRef(null);
  const onboardingPaperRef = useRef(null);
  const quotationPaperRef = useRef(null);
  const offerPage1Ref = useRef(null);
  const offerPage2Ref = useRef(null);
  const containerRef = useRef(null);
  const lastActivityRef = useRef(Date.now());

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const autoFitPreview = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const availableWidth = container.clientWidth - 40;
    const sheetWidth = 794;
    if (availableWidth > 0 && availableWidth < sheetWidth) {
      const scale = Math.max(0.35, Math.min(1.0, availableWidth / sheetWidth));
      setZoomLevel(parseFloat(scale.toFixed(2)));
    } else {
      setZoomLevel(1.0);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const list = await api.listInvoices();
      setHistoryList(list || []);
    } catch (err) {
      console.warn('Could not load invoices:', err);
      showToast(`Could not load invoices: ${err.message}`, 'error');
    } finally {
      setLoadingHistory(false);
    }
  }, [showToast]);

  const refreshOnboardingHistory = useCallback(async () => {
    setLoadingOnboarding(true);
    try {
      const list = await api.listOnboardingDocs();
      const all = list || [];
      setOnboardingList(
        all.filter((d) => {
          const ft = (d.formType || '').toLowerCase();
          return ft !== 'general-quotation' && ft !== 'offer-letter';
        })
      );
      setQuotationsList(all.filter((d) => (d.formType || '').toLowerCase() === 'general-quotation'));
      setOfferLettersList(all.filter((d) => (d.formType || '').toLowerCase() === 'offer-letter'));
    } catch (err) {
      console.warn('Could not load onboarding docs:', err);
      showToast(`Could not load vault docs: ${err.message}`, 'error');
    } finally {
      setLoadingOnboarding(false);
    }
  }, [showToast]);

  const bootstrapAuthenticated = useCallback(async () => {
    try {
      const [h, prof, nextNum] = await Promise.all([
        api.health().catch(() => ({ postgresConnected: false })),
        api.getProfile().catch(() => DEFAULT_PROFILE),
        api.getNextInvoiceNumber().catch(() => ({ invoiceNumber: 'TD-2026-001' }))
      ]);
      setPgConnected(Boolean(h?.postgresConnected));
      let mergedProfile = { ...DEFAULT_PROFILE, ...(prof || {}) };
      if (mergedProfile.name === 'TESSUX DIGITAL' && mergedProfile.address === 'Plot 42, Digital Park, Cyber Hills') {
        mergedProfile = { ...DEFAULT_PROFILE };
        api.updateProfile(mergedProfile).catch(() => { });
      }
      if (!mergedProfile.logo) mergedProfile.logo = '/assets/tessux-logo.jpg';
      if (!mergedProfile.qrImage) mergedProfile.qrImage = '/assets/payment-qr.png';
      setProfile(mergedProfile);
      setInvoice((prev) =>
        prev.id ? prev : createBlankInvoice(mergedProfile, nextNum?.invoiceNumber || 'TD-2026-001')
      );
      setOnboardingDoc((prev) =>
        prev.id ? prev : createDefaultOnboardingDoc(prev.formType, mergedProfile, prev.serviceTrack || 'both')
      );
      setCommonQuote((prev) => (prev.id ? prev : createBlankCommonQuotation(mergedProfile, prev.quoteNumber)));
      setOfferLetter((prev) => (prev.id ? prev : createBlankOfferLetter(mergedProfile, prev.offerCategory || 'internship')));

      // Migrate any locally stranded quotations/offers/onboarding docs into PostgreSQL if connected
      if (h?.postgresConnected) {
        try {
          const localRaw = localStorage.getItem('tessux_local_onboarding_v1');
          const localDocs = localRaw ? JSON.parse(localRaw) : [];
          if (Array.isArray(localDocs) && localDocs.length > 0) {
            for (const item of localDocs) {
              await api.saveOnboardingDoc({
                id: null,
                formType: item.formType,
                formCode: item.formCode,
                title: item.title,
                referenceNumber: item.referenceNumber,
                clientName: item.clientName,
                status: item.status || 'draft',
                payloadJson: item.payloadJson || '{}'
              });
            }
            localStorage.removeItem('tessux_local_onboarding_v1');
            showToast(`Synced ${localDocs.length} locally saved document(s) to PostgreSQL!`, 'success');
          }
        } catch {
          // ignore if sync fails; will retry next login
        }
      }

      await Promise.all([refreshHistory(), refreshOnboardingHistory()]);
    } catch (err) {
      showToast(err.message || 'Failed to sync with backend.', 'error');
    }
  }, [refreshHistory, refreshOnboardingHistory, showToast]);

  useEffect(() => {
    if (session) {
      bootstrapAuthenticated();
    }
  }, [session, bootstrapAuthenticated]);

  useEffect(() => {
    const handleUnauth = () => {
      setSession(null);
      setLockReason('Session expired. Please sign in again.');
    };
    const handlePopState = () => {
      setActiveModuleState(resolveModuleFromPath(window.location.pathname));
    };
    window.addEventListener('tessux:unauthorized', handleUnauth);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('resize', autoFitPreview);
    setTimeout(autoFitPreview, 120);
    return () => {
      window.removeEventListener('tessux:unauthorized', handleUnauth);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('resize', autoFitPreview);
    };
  }, [autoFitPreview]);

  useEffect(() => {
    const m = MODULE_META[activeModule] || MODULE_META.dashboard;
    document.title = `${m.title} | TessuxBooks`;
    if (
      activeModule === 'invoices-studio' ||
      activeModule === 'onboarding-studio' ||
      activeModule === 'quotation-studio' ||
      activeModule === 'offer-studio'
    ) {
      setTimeout(autoFitPreview, 80);
    }
    if (session) {
      if (activeModule === 'quotation-vault' || activeModule === 'offer-vault' || activeModule === 'onboarding-vault') {
        refreshOnboardingHistory();
      } else if (activeModule === 'invoices-vault') {
        refreshHistory();
      } else if (activeModule === 'dashboard') {
        refreshHistory();
        refreshOnboardingHistory();
      }
    }
  }, [activeModule, autoFitPreview, session, refreshHistory, refreshOnboardingHistory]);

  // Inactivity Auto-Lock
  useEffect(() => {
    if (!session) return;
    const markActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('mousemove', markActivity, { passive: true });
    window.addEventListener('keydown', markActivity, { passive: true });
    window.addEventListener('click', markActivity, { passive: true });

    const interval = setInterval(() => {
      const mins = session.autoLockMinutes ?? 30;
      if (mins <= 0) return;
      if (Date.now() - lastActivityRef.current > mins * 60 * 1000) {
        clearAuthSession();
        setSession(null);
        setLockReason(`Session auto-locked after ${mins} minutes of inactivity.`);
      }
    }, 15000);

    return () => {
      window.removeEventListener('mousemove', markActivity);
      window.removeEventListener('keydown', markActivity);
      window.removeEventListener('click', markActivity);
      clearInterval(interval);
    };
  }, [session]);

  const handleCheckSetupStatus = useCallback(() => api.getAuthSetupStatus(), []);

  const handleSetup = async (username, password, remember) => {
    const res = await api.setupAdmin(username, password, remember);
    saveAuthSession(res, remember);
    setLockReason('');
    setSession({
      username: res.username || username,
      expiresAt: res.expiresAt,
      autoLockMinutes: res.autoLockMinutes,
      remember,
      mode: res.mode || 'postgres'
    });
    showToast('One-time admin account created! Welcome to TessuxBooks.', 'success');
  };

  const handleLogin = async (username, password, remember) => {
    const res = await api.login(username, password, remember);
    saveAuthSession(res, remember);
    setLockReason('');
    setSession({
      username: res.username || username,
      expiresAt: res.expiresAt,
      autoLockMinutes: res.autoLockMinutes,
      remember,
      mode: res.mode || 'postgres'
    });
    showToast(
      res.mode === 'local'
        ? 'Signed in to TessuxBooks (Local Mode).'
        : 'Signed in to TessuxBooks & synced with PostgreSQL.',
      'success'
    );
  };

  const handleLock = (reason = '') => {
    clearAuthSession();
    setSession(null);
    setLockReason(reason);
    showToast('TessuxBooks locked.', 'info');
  };

  // --- INVOICE HANDLERS ---
  const handleChangeField = (field, value) => {
    setInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeItem = (index, field, value) => {
    setInvoice((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const handleAddItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item_${Date.now()}`,
          title: '',
          desc: '',
          sac: '998313',
          unitType: 'none',
          qty: 1,
          rate: 0,
          discount: 0
        }
      ]
    }));
  };

  const handleRemoveItem = (index) => {
    if (invoice.items.length <= 1) {
      showToast('Invoice must have at least one deliverable item', 'error');
      return;
    }
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleAddPresetItem = (preset) => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item_${Date.now()}`,
          title: preset.title,
          desc: preset.desc,
          sac: preset.sac,
          unitType: preset.unitType,
          qty: preset.qty,
          rate: preset.rate,
          discount: 0
        }
      ]
    }));
    showToast(`Added deliverable: ${preset.title}`, 'success');
  };

  const saveInvoiceAndPdfToDb = async ({ downloadAfter = false, silent = false } = {}) => {
    setIsSavingPdf(true);
    setSaveStatus('saving');
    try {
      const totals = computeTotals(invoice);
      const payload = buildApiInvoicePayload(invoice, totals.grandTotal);
      const savedInvoice = await api.saveInvoice(payload);
      setInvoice(savedInvoice);
      await refreshHistory();

      let pdfMeta = savedInvoice.pdf;
      let generatedBlob = null;
      const fileName = `${(savedInvoice.invoiceNumber || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '-')}.pdf`;

      if (paperRef.current) {
        const result = await generateInvoicePdfBlob(paperRef.current, fileName);
        generatedBlob = result.blob;
        pdfMeta = await api.uploadInvoicePdf(savedInvoice.id, generatedBlob, fileName);
        setInvoice({ ...savedInvoice, pdf: pdfMeta });
        await refreshHistory();
      }

      const merged = { ...savedInvoice, pdf: pdfMeta };
      setSaveStatus('saved');

      if (downloadAfter && generatedBlob) {
        triggerBlobDownload(generatedBlob, fileName);
      }

      if (!silent) {
        showToast(
          downloadAfter
            ? `Saved ${savedInvoice.invoiceNumber} + PDF & started download!`
            : `Invoice ${savedInvoice.invoiceNumber} & PDF saved to vault!`,
          'success'
        );
      }
      return merged;
    } catch (err) {
      setSaveStatus('error');
      showToast(err.message || 'Failed to save invoice/PDF', 'error');
      throw err;
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleStartBlank = async () => {
    try {
      const next = await api.getNextInvoiceNumber().catch(() => ({ invoiceNumber: 'TD-2026-001' }));
      setInvoice(createBlankInvoice(profile, next?.invoiceNumber || 'TD-2026-001'));
      setActiveModule('invoices-studio');
      showToast(`Blank invoice ${next?.invoiceNumber || ''} ready!`, 'success');
    } catch {
      setInvoice(createBlankInvoice(profile));
      setActiveModule('invoices-studio');
    }
  };

  const handleFillDemo = async () => {
    const next = await api.getNextInvoiceNumber().catch(() => ({ invoiceNumber: 'TD-2026-001' }));
    setInvoice(createDemoInvoice(profile, next?.invoiceNumber || 'TD-2026-001'));
    setActiveModule('invoices-studio');
    showToast('Loaded demo agency invoice data', 'success');
  };

  const handleSaveProfileObject = async (nextProfile) => {
    try {
      const saved = await api.updateProfile(nextProfile);
      setProfile(saved);
      setInvoice((prev) => ({
        ...prev,
        fromName: saved.name,
        fromTagline: saved.tagline,
        fromEmail: saved.email,
        fromPhone: saved.phone,
        fromWebsite: saved.website,
        fromAddress: saved.address,
        fromCity: saved.city,
        fromState: saved.state,
        fromZip: saved.zip,
        fromCountry: saved.country,
        fromGstin: saved.gstin,
        fromPan: saved.pan,
        fromLogo: saved.logo,
        bankName: saved.bankName,
        accName: saved.accName,
        accNumber: saved.accNumber,
        gpayPhone: saved.gpayPhone,
        ifsc: saved.ifsc,
        upiId: saved.upiId,
        signatoryName: saved.signatoryName,
        signatoryTitle: saved.signatoryTitle
      }));
      showToast('Default company profile saved!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveDefaultFromInvoice = () =>
    handleSaveProfileObject({
      name: invoice.fromName,
      tagline: invoice.fromTagline,
      email: invoice.fromEmail,
      phone: invoice.fromPhone,
      website: invoice.fromWebsite,
      address: invoice.fromAddress,
      city: invoice.fromCity,
      state: invoice.fromState,
      zip: invoice.fromZip,
      country: invoice.fromCountry,
      gstin: invoice.fromGstin,
      pan: invoice.fromPan,
      logo: invoice.fromLogo,
      bankName: invoice.bankName,
      accName: invoice.accName,
      accNumber: invoice.accNumber,
      gpayPhone: invoice.gpayPhone,
      ifsc: invoice.ifsc,
      branch: invoice.branch,
      swift: invoice.swift,
      upiId: invoice.upiId,
      qrMode: invoice.qrMode,
      qrImage: invoice.qrImage,
      signatoryName: invoice.signatoryName,
      signatoryTitle: invoice.signatoryTitle,
      notes: invoice.notes,
      terms: invoice.terms
    });

  const handlePrint = async () => {
    setMobileView('preview');
    try {
      await saveInvoiceAndPdfToDb({ downloadAfter: false, silent: true });
      showToast('Invoice & PDF saved to DB! Opening print dialog...', 'success');
    } catch {
      // allow print even if offline
    }
    setTimeout(() => window.print(), 160);
  };

  const handleShareWhatsApp = () => {
    const totals = computeTotals(invoice);
    const msg =
      `*Invoice from ${invoice.fromName}*\n\n` +
      `*Invoice No:* ${invoice.invoiceNumber}\n` +
      `*Client:* ${invoice.clientCompany || invoice.clientName || 'Valued Client'}\n` +
      `*Total Fee:* ${formatMoney(totals.grandTotal, invoice.currency)}\n` +
      `*Due Date:* ${formatDate(invoice.dueDate)}\n` +
      `*Status:* ${(invoice.status || 'pending').toUpperCase()}\n\n` +
      `*Official Payment Details:*\n` +
      `Bank: ${invoice.bankName}\n` +
      `Account Holder: ${invoice.accName}\n` +
      `Account No: ${invoice.accNumber}\n` +
      `UPI ID: ${invoice.upiId}`;
    const phoneClean = (invoice.clientPhone || '').replace(/[^0-9]/g, '');
    const url =
      phoneClean.length >= 10
        ? `https://wa.me/${phoneClean}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleShareEmail = () => {
    const totals = computeTotals(invoice);
    const subject = `Invoice ${invoice.invoiceNumber} - ${invoice.fromName}`;
    const body =
      `Dear ${invoice.clientName || invoice.clientCompany || 'Client'},\n\n` +
      `Please find the billing details for Invoice ${invoice.invoiceNumber}:\n` +
      `Total Amount: ${formatMoney(totals.grandTotal, invoice.currency)}\n` +
      `Due Date: ${formatDate(invoice.dueDate)}\n\n` +
      `Thank you,\n${invoice.fromName}`;
    window.location.href = `mailto:${encodeURIComponent(invoice.clientEmail || '')}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleLoadInvoice = async (id) => {
    try {
      const full = await api.getInvoice(id);
      setInvoice(full);
      setActiveModule('invoices-studio');
      showToast(`Loaded invoice ${full.invoiceNumber}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleStatus = async (id, nextStatus) => {
    try {
      await api.updateInvoiceStatus(id, nextStatus);
      if (invoice.id === id) {
        setInvoice((prev) => ({ ...prev, status: nextStatus }));
      }
      await refreshHistory();
      showToast(`Status updated to ${nextStatus.toUpperCase()}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDownloadDbPdf = async (id, fileName) => {
    try {
      const blob = await api.fetchInvoicePdfBlob(id, true);
      triggerBlobDownload(blob, fileName);
      showToast(`Downloaded ${fileName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePrintDirect = async (id) => {
    await handleLoadInvoice(id);
    setMobileView('preview');
    setTimeout(() => window.print(), 300);
  };

  const handleCloneInvoice = async (id) => {
    try {
      const cloned = await api.cloneInvoice(id);
      setInvoice(cloned);
      setActiveModule('invoices-studio');
      await refreshHistory();
      showToast(`Cloned into new invoice ${cloned.invoiceNumber}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteInvoice = async (id, invNum) => {
    if (!window.confirm(`Delete invoice ${invNum} and its stored PDF permanently?`)) return;
    try {
      await api.deleteInvoice(id);
      if (invoice.id === id) {
        const next = await api.getNextInvoiceNumber().catch(() => ({ invoiceNumber: 'TD-2026-001' }));
        setInvoice(createBlankInvoice(profile, next?.invoiceNumber || 'TD-2026-001'));
      }
      await refreshHistory();
      showToast(`Invoice ${invNum} deleted`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleClearAll = async () => {
    if (!historyList.length) return;
    if (!window.confirm(`WARNING: Delete all ${historyList.length} invoices and saved PDFs?`)) return;
    try {
      await api.clearAllInvoices();
      setHistoryList([]);
      showToast('All invoices cleared', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportJson = async () => {
    try {
      const data = await api.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      triggerBlobDownload(blob, `tessuxbooks-backup-${new Date().toISOString().split('T')[0]}.json`);
      showToast('Backup JSON exported!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleImportJson = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const res = await api.importBackup(data);
      await bootstrapAuthenticated();
      showToast(res.message || 'Backup restored!', 'success');
    } catch (err) {
      showToast('Failed to restore JSON: ' + err.message, 'error');
    }
  };

  const handleUpdateCredentials = async (payload) => {
    try {
      const res = await api.updateCredentials(payload);
      saveAuthSession(
        {
          token: res.token,
          expiresAt: res.expiresAt,
          username: res.username,
          autoLockMinutes: res.autoLockMinutes,
          mode: session?.mode || 'postgres'
        },
        true
      );
      setSession((prev) => ({ ...prev, username: res.username, autoLockMinutes: res.autoLockMinutes }));
      showToast('Admin password updated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleChangeAutoLock = async (mins) => {
    try {
      await api.updateCredentials({
        username: session?.username || 'admin',
        currentPassword: '',
        newPassword: null,
        autoLockMinutes: mins
      });
      setSession((prev) => ({ ...prev, autoLockMinutes: mins }));
      showToast('Auto-lock preference saved', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // --- ONBOARDING HANDLERS ---
  const extractSharedContext = (d) => ({
    clientName: d.clientLegalName || d.preparedFor || d.clientBrand || d.clientName || d.disclosingParty || '',
    clientAddress: d.clientAddress || '',
    clientEmail: d.clientEmail || d.ownerEmailContact || d.clientContact || '',
    clientContact: d.clientContact || d.ownerEmailContact || d.clientEmail || '',
    clientRepName: d.clientRepName || d.accountOwnerAdmin || d.clientSpoc || '',
    agreementRef: d.agreementRef || undefined,
    quoteRef: d.quotationNo || undefined,
    sowRef: d.formType === 'scope-of-work' ? d.referenceNumber : d.acceptedSowRef || undefined
  });

  const handleSelectOnboardingForm = (formType, overrideTrack = null) => {
    const track = overrideTrack || onboardingDoc.serviceTrack || 'both';
    const ctx = extractSharedContext(onboardingDoc);
    setOnboardingDoc(createDefaultOnboardingDoc(formType, profile, track, ctx));
    setActiveModule('onboarding-studio');
  };

  const handleSelectOnboardingTrack = (track) => {
    const ctx = extractSharedContext(onboardingDoc);
    setOnboardingDoc(createDefaultOnboardingDoc(onboardingDoc.formType, profile, track, ctx));
    showToast(`Switched onboarding track to ${track.toUpperCase()}`, 'info');
  };

  const handleChangeOnboardingField = (field, value) => {
    setOnboardingDoc((prev) => ({ ...prev, [field]: value }));
  };

  const getOnboardingClientName = (d) =>
    d.clientLegalName || d.preparedFor || d.clientBrand || d.clientName || '';

  const saveOnboardingAndPdfToDb = async ({ downloadAfter = false, silent = false } = {}) => {
    setIsSavingPdf(true);
    setSaveStatus('saving');
    try {
      const payload = {
        id: onboardingDoc.id || null,
        formType: onboardingDoc.formType,
        formCode: onboardingDoc.formCode,
        title: onboardingDoc.title,
        referenceNumber:
          onboardingDoc.referenceNumber ||
          onboardingDoc.agreementRef ||
          onboardingDoc.quotationNo ||
          onboardingDoc.invoiceRef ||
          '',
        clientName: getOnboardingClientName(onboardingDoc),
        status: onboardingDoc.status || 'draft',
        payloadJson: JSON.stringify(onboardingDoc)
      };

      const savedDoc = await api.saveOnboardingDoc(payload);
      const parsedPayload = JSON.parse(savedDoc.payloadJson || '{}');
      const fileName = `${savedDoc.formType}-${(savedDoc.referenceNumber || savedDoc.formCode).replace(/[^a-zA-Z0-9_-]/g, '-')}.pdf`;

      setOnboardingDoc({ ...parsedPayload, id: savedDoc.id, pdf: savedDoc.pdf });
      await refreshOnboardingHistory();

      let pdfMeta = savedDoc.pdf;
      let generatedBlob = null;
      if (onboardingPaperRef.current) {
        const result = await generateInvoicePdfBlob(onboardingPaperRef.current, fileName);
        generatedBlob = result.blob;
        pdfMeta = await api.uploadOnboardingPdf(savedDoc.id, generatedBlob, fileName);
        setOnboardingDoc({ ...parsedPayload, id: savedDoc.id, pdf: pdfMeta });
        await refreshOnboardingHistory();
      }

      setSaveStatus('saved');

      if (downloadAfter && generatedBlob) {
        triggerBlobDownload(generatedBlob, fileName);
      }

      if (!silent) {
        showToast(
          downloadAfter
            ? `Saved ${savedDoc.title} + PDF & started download!`
            : `${savedDoc.title} & PDF saved to vault!`,
          'success'
        );
      }
      return savedDoc;
    } catch (err) {
      setSaveStatus('error');
      showToast(err.message || 'Failed to save onboarding PDF', 'error');
      throw err;
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleLoadOnboardingDoc = async (id) => {
    try {
      const doc = await api.getOnboardingDoc(id);
      const parsed = JSON.parse(doc.payloadJson || '{}');
      setOnboardingDoc({ ...parsed, id: doc.id, pdf: doc.pdf });
      setActiveModule('onboarding-studio');
      showToast(`Loaded ${doc.title}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDownloadOnboardingDbPdf = async (id, fileName) => {
    try {
      const blob = await api.fetchOnboardingPdfBlob(id, true);
      triggerBlobDownload(blob, fileName);
      showToast(`Downloaded ${fileName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteOnboardingDoc = async (id, title) => {
    if (!window.confirm(`Delete ${title} and its saved PDF permanently?`)) return;
    try {
      await api.deleteOnboardingDoc(id);
      if (onboardingDoc.id === id) {
        setOnboardingDoc(createDefaultOnboardingDoc(onboardingDoc.formType, profile));
      }
      await refreshOnboardingHistory();
      showToast(`Deleted ${title}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePrintOnboarding = async () => {
    setMobileView('preview');
    try {
      await saveOnboardingAndPdfToDb({ downloadAfter: false, silent: true });
      showToast('Onboarding Doc & PDF saved to DB! Opening print dialog...', 'success');
    } catch {
      // allow print
    }
    setTimeout(() => window.print(), 160);
  };

  /* ── COMMON QUOTATION HANDLERS ── */
  const nextCommonQuoteNumber = () => {
    const year = new Date().getFullYear();
    const seq = String((quotationsList?.length || 0) + 1).padStart(3, '0');
    return `TD-QT-${year}-${seq}`;
  };

  const handleNewCommonQuotation = (purposeId = 'general') => {
    const blank = createBlankCommonQuotation(profile, nextCommonQuoteNumber());
    const foundPurpose = QUOTATION_PURPOSES.find((p) => p.id === purposeId) || QUOTATION_PURPOSES[0];
    blank.purpose = foundPurpose.id;
    blank.subject = foundPurpose.subject;
    setCommonQuote(blank);
    setActiveModule('quotation-studio');
    setMobileView('editor');
    showToast(`Started new ${foundPurpose.label} Quotation`, 'info');
  };

  const handleSelectQuotationPurpose = (purposeId) => {
    const nextPurpose = QUOTATION_PURPOSES.find((p) => p.id === purposeId) || QUOTATION_PURPOSES[0];
    setCommonQuote((prev) => {
      const isDefaultSubject = !prev.subject || QUOTATION_PURPOSES.some((p) => p.subject === prev.subject);
      return {
        ...prev,
        purpose: nextPurpose.id,
        subject: isDefaultSubject ? nextPurpose.subject : prev.subject
      };
    });
  };

  const handleChangeQuotationField = (field, value) => {
    setCommonQuote((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeQuotationItem = (id, field, value) => {
    setCommonQuote((prev) => ({
      ...prev,
      items: (prev.items || []).map((it) => (it.id === id ? { ...it, [field]: value } : it))
    }));
  };

  const handleAddQuotationItem = () => {
    setCommonQuote((prev) => ({
      ...prev,
      items: [
        ...(prev.items || []),
        {
          id: `qitem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: '',
          desc: '',
          unit: '',
          qty: 1,
          rate: 0,
          discount: 0
        }
      ]
    }));
  };

  const handleAddQuotationPresetItem = (preset) => {
    setCommonQuote((prev) => {
      const currentItems = prev.items || [];
      const hasOnlySingleEmpty =
        currentItems.length === 1 && !currentItems[0].title && !currentItems[0].desc && !(parseFloat(currentItems[0].rate) > 0);
      const newItem = {
        id: `qitem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: preset.title || '',
        desc: preset.desc || '',
        unit: '',
        qty: 1,
        rate: preset.rate || 0,
        discount: 0
      };
      return {
        ...prev,
        items: hasOnlySingleEmpty ? [newItem] : [...currentItems, newItem]
      };
    });
    showToast(`Added "${preset.title}"`, 'success');
  };

  const handleRemoveQuotationItem = (id) => {
    setCommonQuote((prev) => {
      const next = (prev.items || []).filter((it) => it.id !== id);
      if (next.length === 0) {
        return {
          ...prev,
          items: [{ id: `qitem_${Date.now()}`, title: '', desc: '', unit: '', qty: 1, rate: 0, discount: 0 }]
        };
      }
      return { ...prev, items: next };
    });
  };

  const saveQuotationAndPdfToDb = async ({ downloadAfter = false, silent = false } = {}) => {
    setIsSavingPdf(true);
    setSaveStatus('saving');
    try {
      const payload = {
        id: commonQuote.id || null,
        formType: 'general-quotation',
        formCode: 'QT',
        title: commonQuote.subject || 'Commercial Quotation',
        referenceNumber: commonQuote.quoteNumber || nextCommonQuoteNumber(),
        clientName: commonQuote.clientCompany || commonQuote.clientName || '',
        status: commonQuote.status || 'draft',
        payloadJson: JSON.stringify(commonQuote)
      };

      const savedDoc = await api.saveOnboardingDoc(payload);
      const parsedPayload = JSON.parse(savedDoc.payloadJson || '{}');
      const fileName = `Quotation-${(savedDoc.referenceNumber || 'TD-QT').replace(/[^a-zA-Z0-9_-]/g, '-')}.pdf`;

      setCommonQuote({ ...parsedPayload, id: savedDoc.id, pdf: savedDoc.pdf });
      await refreshOnboardingHistory();

      let pdfMeta = savedDoc.pdf;
      let generatedBlob = null;
      if (quotationPaperRef.current) {
        const result = await generateInvoicePdfBlob(quotationPaperRef.current, fileName);
        generatedBlob = result.blob;
        pdfMeta = await api.uploadOnboardingPdf(savedDoc.id, generatedBlob, fileName);
        setCommonQuote({ ...parsedPayload, id: savedDoc.id, pdf: pdfMeta });
        await refreshOnboardingHistory();
      }

      setSaveStatus('saved');

      if (downloadAfter && generatedBlob) {
        triggerBlobDownload(generatedBlob, fileName);
      }

      if (!silent) {
        showToast(
          downloadAfter
            ? `Saved ${savedDoc.referenceNumber} + PDF & started download!`
            : `Quotation ${savedDoc.referenceNumber} & PDF saved to vault!`,
          'success'
        );
      }
      return savedDoc;
    } catch (err) {
      setSaveStatus('error');
      showToast(err.message || 'Failed to save quotation PDF', 'error');
      throw err;
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleLoadQuotation = async (id) => {
    try {
      const doc = await api.getOnboardingDoc(id);
      const parsed = JSON.parse(doc.payloadJson || '{}');
      setCommonQuote({ ...createBlankCommonQuotation(profile), ...parsed, id: doc.id, pdf: doc.pdf });
      setActiveModule('quotation-studio');
      showToast(`Loaded ${doc.referenceNumber || doc.title}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCloneQuotation = async (id) => {
    try {
      const doc = await api.getOnboardingDoc(id);
      const parsed = JSON.parse(doc.payloadJson || '{}');
      const cloned = {
        ...createBlankCommonQuotation(profile),
        ...parsed,
        id: null,
        pdf: null,
        status: 'draft',
        quoteNumber: nextCommonQuoteNumber()
      };
      setCommonQuote(cloned);
      setActiveModule('quotation-studio');
      showToast(`Cloned quotation as ${cloned.quoteNumber}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteQuotation = async (id) => {
    if (!window.confirm('Delete this quotation and its saved PDF permanently?')) return;
    try {
      await api.deleteOnboardingDoc(id);
      if (commonQuote.id === id) {
        setCommonQuote(createBlankCommonQuotation(profile, nextCommonQuoteNumber()));
      }
      await refreshOnboardingHistory();
      showToast('Deleted quotation from vault', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConvertQuotationToInvoice = async (id = null) => {
    try {
      let sourceQuote = commonQuote;
      if (id) {
        const doc = await api.getOnboardingDoc(id);
        sourceQuote = JSON.parse(doc.payloadJson || '{}');
      }
      const nextNum = await api.getNextInvoiceNumber().catch(() => ({ invoiceNumber: 'TD-2026-001' }));
      const draftInv = convertQuotationToInvoiceDraft(
        sourceQuote,
        profile,
        nextNum?.invoiceNumber || 'TD-2026-001'
      );
      setInvoice(draftInv);
      setActiveModule('invoices-studio');
      setMobileView('editor');
      const tot = computeTotals(draftInv);
      showToast(
        `Converted ${sourceQuote.quoteNumber || 'Quotation'} → Invoice (${formatMoney(tot.grandTotal, draftInv.currency)})`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Could not convert quotation', 'error');
    }
  };

  const handlePrintQuotation = async () => {
    setMobileView('preview');
    try {
      await saveQuotationAndPdfToDb({ downloadAfter: false, silent: true });
      showToast('Quotation & PDF saved to DB! Opening print dialog...', 'success');
    } catch {
      // allow print
    }
    setTimeout(() => window.print(), 160);
  };

  const handleSyncQuoteCompanyDefaults = () => {
    setCommonQuote((prev) => ({
      ...prev,
      fromName: profile.name || 'TESSUX DIGITAL PRIVATE LIMITED',
      fromTagline: profile.tagline || '',
      fromLogo: profile.logo || '/assets/tessux-logo.jpg',
      fromAddress: [profile.address, profile.city, profile.state, profile.zip, profile.country].filter(Boolean).join(', '),
      fromEmail: profile.email || '',
      fromPhone: profile.phone || '',
      fromWebsite: profile.website || 'www.tessuxdigital.com',
      fromGstin: profile.gstin || '',
      fromPan: profile.pan || '',
      bankName: profile.bankName || prev.bankName,
      accName: profile.accName || prev.accName,
      accNumber: profile.accNumber || prev.accNumber,
      ifsc: profile.ifsc || prev.ifsc,
      upiId: profile.upiId || prev.upiId,
      signatoryName: profile.signatoryName || prev.signatoryName,
      signatoryTitle: profile.signatoryTitle || prev.signatoryTitle
    }));
    showToast('Loaded Owner Company & Bank Defaults into Quotation!', 'success');
  };

  /* ── OFFER LETTER HANDLERS ── */
  const nextOfferRefNumber = (category = 'internship') => {
    const cat = OFFER_CATEGORIES.find((c) => c.id === category) || OFFER_CATEGORIES[0];
    const year = new Date().getFullYear();
    const seq = String((offerLettersList?.length || 0) + 1).padStart(3, '0');
    return `${cat.refPrefix}/${year}/${seq}`;
  };

  const handleNewOfferLetter = (category = 'internship') => {
    const blank = createBlankOfferLetter(profile, category, nextOfferRefNumber(category));
    setOfferLetter(blank);
    setActiveModule('offer-studio');
    setMobileView('editor');
    showToast(`Started new ${category === 'employee' ? 'Employee' : 'Intern'} Offer Letter`, 'info');
  };

  const handleChangeOfferCategory = (category) => {
    const cat = OFFER_CATEGORIES.find((c) => c.id === category) || OFFER_CATEGORIES[0];
    const fresh = createBlankOfferLetter(profile, category, nextOfferRefNumber(category));
    setOfferLetter((prev) => ({
      ...fresh,
      id: prev.id,
      pdf: prev.pdf,
      candidateName: prev.candidateName,
      candidateQualification: prev.candidateQualification,
      candidateEmail: prev.candidateEmail,
      candidatePhone: prev.candidatePhone,
      candidateAddress: prev.candidateAddress,
      salutationName: prev.salutationName,
      joiningDate: prev.joiningDate,
      themeStyle: prev.themeStyle,
      status: prev.status,
      letterHeading: cat.heading,
      detailsTitle: cat.detailsTitle
    }));
  };

  const handleApplyOfferRolePreset = (preset) => {
    const cat = OFFER_CATEGORIES.find((c) => c.id === preset.category) || OFFER_CATEGORIES[0];
    setOfferLetter((prev) => ({
      ...prev,
      offerCategory: preset.category,
      letterHeading: cat.heading,
      detailsTitle: cat.detailsTitle,
      subject: `${preset.category === 'internship' ? 'Offer of Internship' : 'Offer of Employment'} – ${preset.position}`,
      position: preset.position,
      duration: preset.duration,
      workingMode: preset.workingMode,
      reportingTo: preset.reportingTo,
      workingDays: preset.workingDays,
      compensationSummary: preset.compensationSummary,
      scopeParagraph: preset.scopeParagraph,
      conversionTitle: preset.conversionTitle,
      conversionParagraph: preset.conversionParagraph
    }));
    showToast(`Applied "${preset.label}" template`, 'success');
  };

  const handleChangeOfferField = (field, value) => {
    setOfferLetter((prev) => ({ ...prev, [field]: value }));
  };

  const handleSyncOfferCompanyDefaults = () => {
    setOfferLetter((prev) => ({
      ...prev,
      companyLogo: profile.logo || '/assets/tessux-logo.jpg',
      companyLegalName: profile.name || 'Tessux Digital Private Limited',
      companyLocation: [profile.city || 'Coimbatore', profile.state || 'Tamil Nadu', profile.country || 'India']
        .filter(Boolean)
        .join(', '),
      companyEmail: profile.email || prev.companyEmail,
      companyPhone: profile.phone || prev.companyPhone,
      companyWebsite: profile.website || prev.companyWebsite,
      forCompanyLabel: `For ${profile.name || 'Tessux Digital Private Limited'}`,
      signatoryName: profile.signatoryName || prev.signatoryName
    }));
    showToast('Synced Offer Letter header with Company Defaults', 'success');
  };

  const saveOfferAndPdfToDb = async ({ downloadAfter = false, silent = false } = {}) => {
    setIsSavingPdf(true);
    setSaveStatus('saving');
    try {
      const payload = {
        id: offerLetter.id || null,
        formType: 'offer-letter',
        formCode: 'HR',
        title: offerLetter.position || offerLetter.letterHeading || 'Offer Letter',
        referenceNumber: offerLetter.refNumber || nextOfferRefNumber(offerLetter.offerCategory),
        clientName: offerLetter.candidateName || '',
        status: offerLetter.status || 'draft',
        payloadJson: JSON.stringify(offerLetter)
      };

      const savedDoc = await api.saveOnboardingDoc(payload);
      const parsedPayload = JSON.parse(savedDoc.payloadJson || '{}');
      const safeName = (savedDoc.clientName || savedDoc.referenceNumber || 'Offer-Letter').replace(/[^a-zA-Z0-9_-]/g, '-');
      const fileName = `Offer-Letter-${safeName}.pdf`;

      setOfferLetter({ ...parsedPayload, id: savedDoc.id, pdf: savedDoc.pdf });
      await refreshOnboardingHistory();

      let pdfMeta = savedDoc.pdf;
      let generatedBlob = null;
      if (offerPage1Ref.current) {
        const result = await generateMultiPagePdfBlob([offerPage1Ref.current, offerPage2Ref.current], fileName);
        generatedBlob = result.blob;
        pdfMeta = await api.uploadOnboardingPdf(savedDoc.id, generatedBlob, fileName);
        setOfferLetter({ ...parsedPayload, id: savedDoc.id, pdf: pdfMeta });
        await refreshOnboardingHistory();
      }

      setSaveStatus('saved');

      if (downloadAfter && generatedBlob) {
        triggerBlobDownload(generatedBlob, fileName);
      }

      if (!silent) {
        showToast(
          downloadAfter
            ? `Saved ${savedDoc.referenceNumber} (2-page PDF) & started download!`
            : `Offer Letter ${savedDoc.referenceNumber} & PDF saved to vault!`,
          'success'
        );
      }
      return savedDoc;
    } catch (err) {
      setSaveStatus('error');
      showToast(err.message || 'Failed to save offer letter PDF', 'error');
      throw err;
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleLoadOfferLetter = async (id) => {
    try {
      const doc = await api.getOnboardingDoc(id);
      const parsed = JSON.parse(doc.payloadJson || '{}');
      setOfferLetter({ ...createBlankOfferLetter(profile), ...parsed, id: doc.id, pdf: doc.pdf });
      setActiveModule('offer-studio');
      showToast(`Loaded Offer Letter ${doc.referenceNumber || ''}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCloneOfferLetter = async (id) => {
    try {
      const doc = await api.getOnboardingDoc(id);
      const parsed = JSON.parse(doc.payloadJson || '{}');
      const cloned = {
        ...createBlankOfferLetter(profile, parsed.offerCategory || 'internship'),
        ...parsed,
        id: null,
        pdf: null,
        status: 'draft',
        candidateName: '',
        candidateEmail: '',
        candidatePhone: '',
        salutationName: '',
        refNumber: nextOfferRefNumber(parsed.offerCategory || 'internship')
      };
      setOfferLetter(cloned);
      setActiveModule('offer-studio');
      showToast(`Cloned template as ${cloned.refNumber}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteOfferLetter = async (id) => {
    if (!window.confirm('Delete this offer letter and its saved PDF permanently?')) return;
    try {
      await api.deleteOnboardingDoc(id);
      if (offerLetter.id === id) {
        setOfferLetter(createBlankOfferLetter(profile, 'internship', nextOfferRefNumber('internship')));
      }
      await refreshOnboardingHistory();
      showToast('Deleted offer letter from vault', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePrintOfferLetter = async () => {
    setMobileView('preview');
    try {
      await saveOfferAndPdfToDb({ downloadAfter: false, silent: true });
      showToast('Offer Letter & 2-page PDF saved to DB! Opening print dialog...', 'success');
    } catch {
      // allow print
    }
    setTimeout(() => window.print(), 180);
  };

  const meta = MODULE_META[activeModule] || MODULE_META.dashboard;

  return (
    <>
      {!session && (
        <LoginOverlay
          onCheckSetupStatus={handleCheckSetupStatus}
          onSetup={handleSetup}
          onLogin={handleLogin}
          reason={lockReason}
        />
      )}

      <div className="dash-shell">
        <Sidebar
          activeModule={activeModule}
          mobileOpen={sidebarOpen}
          pgConnected={pgConnected}
          invoiceCount={historyList.length}
          quotationCount={quotationsList.length}
          offerCount={offerLettersList.length}
          onboardingCount={onboardingList.length}
          onSelectModule={(mod) => setActiveModule(mod)}
          onCloseMobile={() => setSidebarOpen(false)}
          onLock={() => handleLock('')}
        />

        <div className="dash-main">
          {/* TOP CONTEXTUAL BAR */}
          <header className="dash-topbar no-print">
            <div className="dash-topbar-left">
              <button
                type="button"
                className="dash-menu-btn"
                onClick={() => setSidebarOpen(true)}
                title="Open Navigation Menu"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
              <div>
                <h1 className="dash-page-title">{meta.title}</h1>
                <p className="dash-page-sub">{meta.sub}</p>
              </div>
            </div>

            <div className="dash-topbar-actions">
              {activeModule === 'dashboard' && (
                <>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleStartBlank}>
                    + New Invoice
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNewCommonQuotation('general')}>
                    + Common Quotation
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNewOfferLetter('internship')}>
                    + Offer Letter
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleSelectOnboardingForm('service-agreement')}
                  >
                    + Onboarding Form
                  </button>
                </>
              )}

              {activeModule === 'invoices-studio' && (
                <>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleStartBlank}>
                    Blank
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleFillDemo}>
                    Demo
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareWhatsApp}>
                    WhatsApp
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareEmail}>
                    Email
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isSavingPdf}
                    onClick={() => saveInvoiceAndPdfToDb({ downloadAfter: true })}
                  >
                    {isSavingPdf ? 'Saving...' : 'Download PDF'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={isSavingPdf}
                    onClick={handlePrint}
                  >
                    {isSavingPdf ? 'Saving...' : 'Print'}
                  </button>
                </>
              )}

              {activeModule === 'quotation-studio' && (
                <>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNewCommonQuotation('general')}>
                    + New Quote
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => handleConvertQuotationToInvoice(null)}
                  >
                    Convert → Invoice
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isSavingPdf}
                    onClick={() => saveQuotationAndPdfToDb({ downloadAfter: true })}
                  >
                    {isSavingPdf ? 'Saving...' : 'Download PDF'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={isSavingPdf}
                    onClick={handlePrintQuotation}
                  >
                    {isSavingPdf ? 'Saving...' : 'Print'}
                  </button>
                </>
              )}

              {activeModule === 'offer-studio' && (
                <>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNewOfferLetter('internship')}>
                    + Intern Offer
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleNewOfferLetter('employee')}>
                    + Employee Offer
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isSavingPdf}
                    onClick={() => saveOfferAndPdfToDb({ downloadAfter: true })}
                  >
                    {isSavingPdf ? 'Saving...' : 'Download 2-Page PDF'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={isSavingPdf}
                    onClick={handlePrintOfferLetter}
                  >
                    {isSavingPdf ? 'Saving...' : 'Print'}
                  </button>
                </>
              )}

              {activeModule === 'onboarding-studio' && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setOnboardingDoc(createDefaultOnboardingDoc(onboardingDoc.formType, profile, onboardingDoc.serviceTrack || 'both'));
                      showToast('Reset form with owner defaults', 'success');
                    }}
                  >
                    Owner Defaults
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isSavingPdf}
                    onClick={() => saveOnboardingAndPdfToDb({ downloadAfter: true })}
                  >
                    {isSavingPdf ? 'Saving...' : 'Download PDF'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    disabled={isSavingPdf}
                    onClick={handlePrintOnboarding}
                  >
                    {isSavingPdf ? 'Saving...' : 'Print'}
                  </button>
                </>
              )}
            </div>
          </header>

          {/* ACTIVE DASHBOARD MODULE */}
          {activeModule === 'dashboard' && (
            <DashboardHome
              profile={profile}
              invoices={historyList}
              quotations={quotationsList}
              offers={offerLettersList}
              onboardingDocs={onboardingList}
              pgConnected={pgConnected}
              onNavigate={(mod) => setActiveModule(mod)}
              onNewInvoice={handleStartBlank}
              onFillDemoInvoice={handleFillDemo}
              onNewQuotation={handleNewCommonQuotation}
              onNewOffer={handleNewOfferLetter}
              onNewOnboardingForm={handleSelectOnboardingForm}
              onLoadInvoice={handleLoadInvoice}
              onDownloadInvoicePdf={handleDownloadDbPdf}
              onLoadQuotation={handleLoadQuotation}
              onLoadOffer={handleLoadOfferLetter}
              onLoadOnboardingDoc={handleLoadOnboardingDoc}
            />
          )}

          {activeModule === 'invoices-studio' && (
            <div className="dash-studio-wrap">
              <div className="mobile-view-bar no-print">
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'editor' ? 'active' : ''}`}
                  onClick={() => setMobileView('editor')}
                >
                  <span>Edit Invoice</span>
                </button>
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'preview' ? 'active' : ''}`}
                  onClick={() => {
                    setMobileView('preview');
                    setTimeout(autoFitPreview, 60);
                  }}
                >
                  <span>Preview A4 PDF</span>
                </button>
              </div>
              <main className="app-container">
                <EditorPanel
                  invoice={invoice}
                  mobileHidden={mobileView !== 'editor'}
                  onChangeField={handleChangeField}
                  onChangeItem={handleChangeItem}
                  onAddItem={handleAddItem}
                  onRemoveItem={handleRemoveItem}
                  onAddPresetItem={handleAddPresetItem}
                  onSaveDefaultProfile={handleSaveDefaultFromInvoice}
                  onSaveDefaultBank={handleSaveDefaultFromInvoice}
                  onShowToast={showToast}
                />
                <InvoicePreview
                  invoice={invoice}
                  zoomLevel={zoomLevel}
                  mobileHidden={mobileView !== 'preview'}
                  paperRef={paperRef}
                  containerRef={containerRef}
                  onChangeTemplate={(tpl) => handleChangeField('template', tpl)}
                  onChangeAccent={(acc) => handleChangeField('accent', acc)}
                  onZoomIn={() => setZoomLevel((z) => Math.min(1.4, parseFloat((z + 0.1).toFixed(2))))}
                  onZoomOut={() => setZoomLevel((z) => Math.max(0.4, parseFloat((z - 0.1).toFixed(2))))}
                  onZoomFit={autoFitPreview}
                />
              </main>
            </div>
          )}

          {activeModule === 'invoices-vault' && (
            <InvoicesVaultModule
              invoices={historyList}
              loading={loadingHistory}
              onCreateNew={handleStartBlank}
              onLoadInvoice={handleLoadInvoice}
              onToggleStatus={handleToggleStatus}
              onPrintDirect={handlePrintDirect}
              onDownloadDbPdf={handleDownloadDbPdf}
              onCloneInvoice={handleCloneInvoice}
              onDeleteInvoice={handleDeleteInvoice}
              onClearAll={handleClearAll}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
            />
          )}

          {activeModule === 'quotation-studio' && (
            <div className="dash-studio-wrap">
              <div className="mobile-view-bar no-print">
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'editor' ? 'active' : ''}`}
                  onClick={() => setMobileView('editor')}
                >
                  <span>Edit Quotation</span>
                </button>
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'preview' ? 'active' : ''}`}
                  onClick={() => {
                    setMobileView('preview');
                    setTimeout(autoFitPreview, 60);
                  }}
                >
                  <span>Preview A4 Quotation</span>
                </button>
              </div>
              <main className="app-container">
                <QuotationEditorPanel
                  quote={commonQuote}
                  mobileHidden={mobileView !== 'editor'}
                  onSelectPurpose={handleSelectQuotationPurpose}
                  onAddPresetItem={handleAddQuotationPresetItem}
                  onChangeField={handleChangeQuotationField}
                  onChangeItem={handleChangeQuotationItem}
                  onAddItem={handleAddQuotationItem}
                  onRemoveItem={handleRemoveQuotationItem}
                  onSyncCompanyDefaults={handleSyncQuoteCompanyDefaults}
                />
                <QuotationPreview
                  quote={commonQuote}
                  zoomLevel={zoomLevel}
                  mobileHidden={mobileView !== 'preview'}
                  paperRef={quotationPaperRef}
                  containerRef={containerRef}
                  onChangeTheme={(t) => handleChangeQuotationField('themeStyle', t)}
                  onZoomIn={() => setZoomLevel((z) => Math.min(1.4, parseFloat((z + 0.1).toFixed(2))))}
                  onZoomOut={() => setZoomLevel((z) => Math.max(0.4, parseFloat((z - 0.1).toFixed(2))))}
                  onZoomFit={autoFitPreview}
                />
              </main>
            </div>
          )}

          {activeModule === 'quotation-vault' && (
            <QuotationsVaultModule
              quotations={quotationsList}
              loading={loadingOnboarding}
              onCreateNewQuotation={handleNewCommonQuotation}
              onLoadQuotation={handleLoadQuotation}
              onDownloadDbPdf={(id) => handleDownloadOnboardingDbPdf(id, `Quotation-${id}.pdf`)}
              onConvertToInvoice={handleConvertQuotationToInvoice}
              onCloneQuotation={handleCloneQuotation}
              onDeleteQuotation={handleDeleteQuotation}
            />
          )}

          {activeModule === 'offer-studio' && (
            <div className="dash-studio-wrap">
              <div className="mobile-view-bar no-print">
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'editor' ? 'active' : ''}`}
                  onClick={() => setMobileView('editor')}
                >
                  <span>Edit Offer Letter</span>
                </button>
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'preview' ? 'active' : ''}`}
                  onClick={() => {
                    setMobileView('preview');
                    setTimeout(autoFitPreview, 60);
                  }}
                >
                  <span>Preview Offer PDF</span>
                </button>
              </div>
              <main className="app-container">
                <OfferEditorPanel
                  offer={offerLetter}
                  mobileHidden={mobileView !== 'editor'}
                  onChangeCategory={handleChangeOfferCategory}
                  onApplyRolePreset={handleApplyOfferRolePreset}
                  onChangeField={handleChangeOfferField}
                  onSyncCompanyDefaults={handleSyncOfferCompanyDefaults}
                />
                <OfferDocumentPreview
                  offer={offerLetter}
                  zoomLevel={zoomLevel}
                  mobileHidden={mobileView !== 'preview'}
                  page1Ref={offerPage1Ref}
                  page2Ref={offerPage2Ref}
                  containerRef={containerRef}
                  onChangeCategory={handleChangeOfferCategory}
                  onChangeTheme={(t) => handleChangeOfferField('themeStyle', t)}
                  onZoomIn={() => setZoomLevel((z) => Math.min(1.4, parseFloat((z + 0.1).toFixed(2))))}
                  onZoomOut={() => setZoomLevel((z) => Math.max(0.4, parseFloat((z - 0.1).toFixed(2))))}
                  onZoomFit={autoFitPreview}
                />
              </main>
            </div>
          )}

          {activeModule === 'offer-vault' && (
            <OffersVaultModule
              offers={offerLettersList}
              loading={loadingOnboarding}
              onCreateNewOffer={handleNewOfferLetter}
              onLoadOffer={handleLoadOfferLetter}
              onDownloadDbPdf={(id) => handleDownloadOnboardingDbPdf(id, `Offer-Letter-${id}.pdf`)}
              onCloneOffer={handleCloneOfferLetter}
              onDeleteOffer={handleDeleteOfferLetter}
            />
          )}

          {activeModule === 'onboarding-studio' && (
            <div className="dash-studio-wrap">
              <div className="mobile-view-bar no-print">
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'editor' ? 'active' : ''}`}
                  onClick={() => setMobileView('editor')}
                >
                  <span>Edit Onboarding Form</span>
                </button>
                <button
                  type="button"
                  className={`mobile-tab-btn ${mobileView === 'preview' ? 'active' : ''}`}
                  onClick={() => {
                    setMobileView('preview');
                    setTimeout(autoFitPreview, 60);
                  }}
                >
                  <span>Preview A4 Form</span>
                </button>
              </div>
              <main className="app-container">
                <OnboardingEditorPanel
                  doc={onboardingDoc}
                  mobileHidden={mobileView !== 'editor'}
                  onSelectFormType={handleSelectOnboardingForm}
                  onSelectTrack={handleSelectOnboardingTrack}
                  onChangeField={handleChangeOnboardingField}
                  onResetOwnerDefaults={() => {
                    setOnboardingDoc(createDefaultOnboardingDoc(onboardingDoc.formType, profile, onboardingDoc.serviceTrack || 'both'));
                    showToast('Loaded TESSUX DIGITAL PRIVATE LIMITED defaults!', 'success');
                  }}
                  onOpenSavedModal={() => {
                    refreshOnboardingHistory();
                    setActiveModule('onboarding-vault');
                  }}
                />
                <OnboardingDocumentPreview
                  doc={onboardingDoc}
                  zoomLevel={zoomLevel}
                  mobileHidden={mobileView !== 'preview'}
                  paperRef={onboardingPaperRef}
                  containerRef={containerRef}
                  onSelectFormType={handleSelectOnboardingForm}
                  onChangeTheme={(t) => handleChangeOnboardingField('themeStyle', t)}
                  onZoomIn={() => setZoomLevel((z) => Math.min(1.4, parseFloat((z + 0.1).toFixed(2))))}
                  onZoomOut={() => setZoomLevel((z) => Math.max(0.4, parseFloat((z - 0.1).toFixed(2))))}
                  onZoomFit={autoFitPreview}
                />
              </main>
            </div>
          )}

          {activeModule === 'onboarding-vault' && (
            <OnboardingVaultModule
              docs={onboardingList}
              loading={loadingOnboarding}
              onCreateNewForm={handleSelectOnboardingForm}
              onLoadDoc={handleLoadOnboardingDoc}
              onDownloadDbPdf={handleDownloadOnboardingDbPdf}
              onDeleteDoc={handleDeleteOnboardingDoc}
            />
          )}

          {activeModule === 'company-settings' && (
            <CompanyDefaultsModule
              profile={profile}
              onSaveProfile={handleSaveProfileObject}
              onExportJson={handleExportJson}
              onShowToast={showToast}
            />
          )}

          {activeModule === 'security' && (
            <SecurityModule
              currentUsername={session?.username}
              pgConnected={pgConnected}
              invoiceCount={historyList.length}
              onboardingCount={onboardingList.length + quotationsList.length + offerLettersList.length}
              autoLockMinutes={session?.autoLockMinutes ?? 30}
              onUpdateCredentials={handleUpdateCredentials}
              onChangeAutoLock={handleChangeAutoLock}
              onLockNow={() => handleLock('')}
            />
          )}
        </div>
      </div>

      <div className="toast-container no-print">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
