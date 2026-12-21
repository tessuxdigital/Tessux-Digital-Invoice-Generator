import { DEFAULT_PROFILE, computeTotals } from './invoiceLogic.js';

const LOCAL_USER_KEY = 'tessux_local_admin_user_v2';
const LOCAL_AUTOLOCK_KEY = 'tessux_local_autolock_v1';
const LOCAL_PROFILE_KEY = 'tessux_local_profile_v1';
const LOCAL_INVOICES_KEY = 'tessux_local_invoices_v1';
const LOCAL_ONBOARDING_KEY = 'tessux_local_onboarding_v1';

// Remove any legacy hardcoded default hash key from earlier builds
try {
  localStorage.removeItem('tessux_local_admin_pass_hash_v1');
} catch {
  // ignore
}

async function hashPassword(password) {
  const clean = String(password || '').trim();
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(`tessux_salt_v2:${clean}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `plain_fallback:${clean}`;
}

function readLocalUser() {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function needsLocalSetup() {
  const u = readLocalUser();
  return !u || !u.username || !u.passwordHash;
}

export async function setupLocalAdmin({ username, password }) {
  if (!needsLocalSetup()) {
    throw new Error('One-time setup has already been completed. Please sign in with your username and password.');
  }
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '').trim();
  if (cleanUser.length < 3) throw new Error('Username must be at least 3 characters.');
  if (cleanPass.length < 6) throw new Error('Password must be at least 6 characters.');

  const passwordHash = await hashPassword(cleanPass);
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify({ username: cleanUser, passwordHash }));
  return {
    username: cleanUser,
    autoLockMinutes: getLocalAutoLockMinutes()
  };
}

export async function verifyLocalAdminCredentials(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();
  if (!cleanUser || !cleanPass) return null;

  const stored = readLocalUser();
  if (!stored || !stored.username || !stored.passwordHash) return null;
  if (stored.username.toLowerCase() !== cleanUser) return null;

  const inputHash = await hashPassword(cleanPass);
  return inputHash === stored.passwordHash ? stored.username : null;
}

export async function updateLocalAdminPassword({ username, currentPassword, newPassword, autoLockMinutes }) {
  const stored = readLocalUser();
  if (!stored) throw new Error('No local admin user exists yet.');

  if (newPassword) {
    const ok = await verifyLocalAdminCredentials(stored.username, currentPassword);
    if (!ok) throw new Error('Current password is incorrect.');
    if (String(newPassword).trim().length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    stored.passwordHash = await hashPassword(newPassword);
  }
  if (username && String(username).trim().length >= 3) {
    stored.username = String(username).trim();
  }
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(stored));

  if (typeof autoLockMinutes === 'number' && autoLockMinutes >= 0) {
    localStorage.setItem(LOCAL_AUTOLOCK_KEY, String(autoLockMinutes));
  }
  return {
    username: stored.username,
    autoLockMinutes: parseInt(localStorage.getItem(LOCAL_AUTOLOCK_KEY) || '30', 10)
  };
}

export function getLocalAutoLockMinutes() {
  return parseInt(localStorage.getItem(LOCAL_AUTOLOCK_KEY) || '30', 10);
}

// --- IndexedDB Helper for Local PDF Blobs ---
const PDF_DB_NAME = 'tessux_local_pdf_vault';
const PDF_STORE_NAME = 'pdfs';

function openPdfDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(PDF_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PDF_STORE_NAME)) {
        db.createObjectStore(PDF_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function savePdfBlobLocal(id, blob, fileName) {
  try {
    const db = await openPdfDb();
    const buf = await blob.arrayBuffer();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PDF_STORE_NAME, 'readwrite');
      tx.objectStore(PDF_STORE_NAME).put({
        id,
        fileName,
        sizeBytes: blob.size,
        generatedAt: new Date().toISOString(),
        data: buf
      });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    return {
      hasPdf: true,
      fileName,
      sizeBytes: blob.size,
      generatedAt: new Date().toISOString()
    };
  } catch {
    return { hasPdf: false, fileName: null, sizeBytes: null, generatedAt: null };
  }
}

async function getPdfBlobLocal(id) {
  const db = await openPdfDb();
  const record = await new Promise((resolve, reject) => {
    const tx = db.transaction(PDF_STORE_NAME, 'readonly');
    const req = tx.objectStore(PDF_STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  if (!record || !record.data) {
    throw new Error('No PDF found locally for this record.');
  }
  return new Blob([record.data], { type: 'application/pdf' });
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'loc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
}

export const localStore = {
  getProfile: () => ({ ...DEFAULT_PROFILE, ...readJson(LOCAL_PROFILE_KEY, {}) }),
  updateProfile: (p) => {
    const next = { ...DEFAULT_PROFILE, ...p };
    writeJson(LOCAL_PROFILE_KEY, next);
    return next;
  },

  listInvoices: (search = '', status = 'all') => {
    let list = readJson(LOCAL_INVOICES_KEY, []);
    const today = new Date().toISOString().split('T')[0];
    if (status && status !== 'all') {
      list = list.filter((inv) => {
        const st = (inv.status || 'draft').toLowerCase();
        if (status === 'overdue') return st === 'overdue' || (st === 'pending' && inv.dueDate && inv.dueDate < today);
        return st === status.toLowerCase();
      });
    }
    if (search) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (inv) =>
          (inv.invoiceNumber || '').toLowerCase().includes(q) ||
          (inv.clientName || '').toLowerCase().includes(q) ||
          (inv.clientCompany || '').toLowerCase().includes(q)
      );
    }
    return list.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      status: i.status,
      currency: i.currency,
      issueDate: i.issueDate,
      dueDate: i.dueDate,
      clientName: i.clientName,
      clientCompany: i.clientCompany,
      computedTotal: i.computedTotal,
      itemCount: (i.items || []).length,
      updatedAt: i.updatedAt,
      hasPdf: Boolean(i.pdf?.hasPdf),
      pdfFileName: i.pdf?.fileName || null,
      pdfSizeBytes: i.pdf?.sizeBytes || null,
      pdfGeneratedAt: i.pdf?.generatedAt || null
    }));
  },

  getNextInvoiceNumber: () => {
    const list = readJson(LOCAL_INVOICES_KEY, []);
    let maxNum = 0;
    list.forEach((item) => {
      const m = (item.invoiceNumber || '').match(/\d+$/);
      if (m) {
        const n = parseInt(m[0], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return { invoiceNumber: `TD-${new Date().getFullYear()}-${String(maxNum + 1).padStart(3, '0')}` };
  },

  getInvoice: (id) => {
    const list = readJson(LOCAL_INVOICES_KEY, []);
    const found = list.find((i) => i.id === id);
    if (!found) throw new Error('Invoice not found locally.');
    return found;
  },

  saveInvoice: (payload) => {
    const list = readJson(LOCAL_INVOICES_KEY, []);
    const totals = computeTotals(payload);
    const now = new Date().toISOString();
    const idx = list.findIndex((i) => (payload.id && i.id === payload.id) || i.invoiceNumber === payload.invoiceNumber);
    const id = idx >= 0 ? list[idx].id : payload.id || makeUuid();
    const record = {
      ...payload,
      id,
      computedTotal: totals.grandTotal,
      createdAt: idx >= 0 ? list[idx].createdAt : now,
      updatedAt: now,
      pdf: idx >= 0 ? list[idx].pdf || { hasPdf: false } : { hasPdf: false }
    };
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    writeJson(LOCAL_INVOICES_KEY, list);
    return record;
  },

  updateInvoiceStatus: (id, status) => {
    const list = readJson(LOCAL_INVOICES_KEY, []);
    const idx = list.findIndex((i) => i.id === id);
    if (idx >= 0) {
      list[idx].status = status;
      list[idx].updatedAt = new Date().toISOString();
      writeJson(LOCAL_INVOICES_KEY, list);
    }
    return { id, status };
  },

  cloneInvoice: (id) => {
    const src = localStore.getInvoice(id);
    const nextNum = localStore.getNextInvoiceNumber().invoiceNumber;
    const today = new Date().toISOString().split('T')[0];
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return localStore.saveInvoice({
      ...src,
      id: null,
      invoiceNumber: nextNum,
      issueDate: today,
      dueDate: d.toISOString().split('T')[0],
      status: 'draft'
    });
  },

  deleteInvoice: (id) => {
    const list = readJson(LOCAL_INVOICES_KEY, []).filter((i) => i.id !== id);
    writeJson(LOCAL_INVOICES_KEY, list);
  },

  clearAllInvoices: () => {
    writeJson(LOCAL_INVOICES_KEY, []);
  },

  uploadInvoicePdf: async (id, blob, fileName) => {
    const meta = await savePdfBlobLocal(id, blob, fileName);
    const list = readJson(LOCAL_INVOICES_KEY, []);
    const idx = list.findIndex((i) => i.id === id);
    if (idx >= 0) {
      list[idx].pdf = meta;
      writeJson(LOCAL_INVOICES_KEY, list);
    }
    return meta;
  },

  fetchInvoicePdfBlob: (id) => getPdfBlobLocal(id),

  listOnboardingDocs: (formType = 'all', search = '') => {
    let list = readJson(LOCAL_ONBOARDING_KEY, []);
    if (formType && formType !== 'all') list = list.filter((d) => d.formType === formType);
    if (search) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (d) =>
          (d.title || '').toLowerCase().includes(q) ||
          (d.referenceNumber || '').toLowerCase().includes(q) ||
          (d.clientName || '').toLowerCase().includes(q)
      );
    }
    return list.map((d) => ({
      id: d.id,
      formType: d.formType,
      formCode: d.formCode,
      title: d.title,
      referenceNumber: d.referenceNumber,
      clientName: d.clientName,
      status: d.status,
      updatedAt: d.updatedAt,
      hasPdf: Boolean(d.pdf?.hasPdf),
      pdfFileName: d.pdf?.fileName || null,
      pdfSizeBytes: d.pdf?.sizeBytes || null,
      pdfGeneratedAt: d.pdf?.generatedAt || null
    }));
  },

  getOnboardingDoc: (id) => {
    const found = readJson(LOCAL_ONBOARDING_KEY, []).find((d) => d.id === id);
    if (!found) throw new Error('Onboarding document not found locally.');
    return found;
  },

  saveOnboardingDoc: (payload) => {
    const list = readJson(LOCAL_ONBOARDING_KEY, []);
    const idx = payload.id ? list.findIndex((d) => d.id === payload.id) : -1;
    const now = new Date().toISOString();
    const record = {
      ...payload,
      id: idx >= 0 ? list[idx].id : payload.id || makeUuid(),
      createdAt: idx >= 0 ? list[idx].createdAt : now,
      updatedAt: now,
      pdf: idx >= 0 ? list[idx].pdf || { hasPdf: false } : { hasPdf: false }
    };
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    writeJson(LOCAL_ONBOARDING_KEY, list);
    return record;
  },

  deleteOnboardingDoc: (id) => {
    const list = readJson(LOCAL_ONBOARDING_KEY, []).filter((d) => d.id !== id);
    writeJson(LOCAL_ONBOARDING_KEY, list);
  },

  uploadOnboardingPdf: async (id, blob, fileName) => {
    const meta = await savePdfBlobLocal(id, blob, fileName);
    const list = readJson(LOCAL_ONBOARDING_KEY, []);
    const idx = list.findIndex((d) => d.id === id);
    if (idx >= 0) {
      list[idx].pdf = meta;
      writeJson(LOCAL_ONBOARDING_KEY, list);
    }
    return meta;
  },

  fetchOnboardingPdfBlob: (id) => getPdfBlobLocal(id),

  exportBackup: () => ({
    version: '2.0-local',
    companyProfile: localStore.getProfile(),
    history: readJson(LOCAL_INVOICES_KEY, []),
    exportedAt: new Date().toISOString()
  }),

  importBackup: (payload) => {
    if (payload.companyProfile) localStore.updateProfile(payload.companyProfile);
    let count = 0;
    if (Array.isArray(payload.history)) {
      writeJson(LOCAL_INVOICES_KEY, payload.history);
      count = payload.history.length;
    }
    return { message: `Restored ${count} invoices locally!`, importedCount: count };
  }
};
