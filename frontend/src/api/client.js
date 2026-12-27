import {
  getLocalAutoLockMinutes,
  localStore,
  needsLocalSetup,
  setupLocalAdmin,
  updateLocalAdminPassword,
  verifyLocalAdminCredentials
} from '../utils/localFallback.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

const TOKEN_STORAGE_KEY = 'tessux_jwt_token_v2';
const SESSION_META_KEY = 'tessux_jwt_meta_v2';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getSessionMeta() {
  const raw = localStorage.getItem(SESSION_META_KEY) || sessionStorage.getItem(SESSION_META_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      clearAuthSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAuthSession({ token, expiresAt, username, autoLockMinutes, mode = 'postgres' }, remember = true) {
  clearAuthSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_STORAGE_KEY, token);
  storage.setItem(
    SESSION_META_KEY,
    JSON.stringify({ username: username || 'admin', expiresAt, autoLockMinutes: autoLockMinutes ?? 30, remember, mode })
  );
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(SESSION_META_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_META_KEY);
}

export function isLocalSessionMode() {
  const meta = getSessionMeta();
  const token = getAuthToken();
  return meta?.mode === 'local' || (token && token.startsWith('local_'));
}

async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    clearAuthSession();
    window.dispatchEvent(new CustomEvent('tessux:unauthorized'));
    throw new Error('Session expired or unauthorized. Please sign in again.');
  }

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    let hasJson = false;
    try {
      const data = await res.json();
      hasJson = true;
      if (data?.message) {
        errMsg = data.message;
      } else if (data?.errors && typeof data.errors === 'object') {
        const flat = Object.values(data.errors).flat().filter(Boolean);
        if (flat.length > 0) errMsg = flat.join(' ');
      } else if (data?.title) {
        errMsg = data.title;
      }
    } catch {
      // ignore non-json error
    }
    const err = new Error(errMsg);
    err.status = res.status;
    err.hasJson = hasJson;
    throw err;
  }

  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res;
}

async function withLocalFallback(remoteFn, localFn) {
  if (isLocalSessionMode()) {
    return localFn();
  }
  try {
    return await remoteFn();
  } catch (err) {
    // Only fall back to browser vault on genuine network failure (never hide HTTP 4xx/5xx server errors)
    if (!err.status) {
      return localFn();
    }
    throw err;
  }
}

export const api = {
  health: async () => {
    if (isLocalSessionMode()) return { status: 'local', postgresConnected: false };
    try {
      return await apiFetch('/api/health');
    } catch {
      return { status: 'offline', postgresConnected: false };
    }
  },

  getAuthSetupStatus: async () => {
    try {
      return await apiFetch('/api/auth/setup-status');
    } catch {
      return { needsSetup: needsLocalSetup() };
    }
  },

  setupAdmin: async (username, password, remember = true) => {
    try {
      const res = await apiFetch('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ username, password, remember })
      });
      return { ...res, mode: 'postgres' };
    } catch (err) {
      if (err.status && (err.hasJson || (err.status < 500 && err.status !== 404))) {
        throw err;
      }
      const localRes = await setupLocalAdmin({ username, password });
      const hours = remember ? 24 * 7 : 24;
      return {
        token: `local_${Date.now().toString(36)}`,
        expiresAt: new Date(Date.now() + hours * 3600 * 1000).toISOString(),
        username: localRes.username,
        autoLockMinutes: localRes.autoLockMinutes,
        mode: 'local'
      };
    }
  },

  login: async (username, password, remember = true) => {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password, remember })
      });
      return { ...res, mode: 'postgres' };
    } catch (err) {
      if (err.status && (err.hasJson || err.status < 500)) {
        throw err;
      }
      const validUsername = await verifyLocalAdminCredentials(username, password);
      if (!validUsername) {
        throw new Error('Invalid username or password.');
      }
      const hours = remember ? 24 * 7 : 24;
      const expiresAt = new Date(Date.now() + hours * 3600 * 1000).toISOString();
      return {
        token: `local_${Date.now().toString(36)}`,
        expiresAt,
        username: validUsername,
        autoLockMinutes: getLocalAutoLockMinutes(),
        mode: 'local'
      };
    }
  },

  updateCredentials: (payload) =>
    withLocalFallback(
      () => apiFetch('/api/auth/credentials', { method: 'PUT', body: JSON.stringify(payload) }),
      async () => {
        const res = await updateLocalAdminPassword(payload);
        return {
          ...res,
          token: getAuthToken() || `local_${Date.now().toString(36)}`,
          expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()
        };
      }
    ),

  getProfile: () =>
    withLocalFallback(
      () => apiFetch('/api/profile'),
      () => localStore.getProfile()
    ),
  updateProfile: (profile) =>
    withLocalFallback(
      () => apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(profile) }),
      () => localStore.updateProfile(profile)
    ),

  listInvoices: (search = '', status = 'all') =>
    withLocalFallback(
      () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (status && status !== 'all') params.set('status', status);
        const qs = params.toString();
        return apiFetch(`/api/invoices${qs ? `?${qs}` : ''}`);
      },
      () => localStore.listInvoices(search, status)
    ),
  getNextInvoiceNumber: () =>
    withLocalFallback(
      () => apiFetch('/api/invoices/next-number'),
      () => localStore.getNextInvoiceNumber()
    ),
  getInvoice: (id) =>
    withLocalFallback(
      () => apiFetch(`/api/invoices/${id}`),
      () => localStore.getInvoice(id)
    ),
  saveInvoice: (invoicePayload) =>
    withLocalFallback(
      () => apiFetch('/api/invoices', { method: 'POST', body: JSON.stringify(invoicePayload) }),
      () => localStore.saveInvoice(invoicePayload)
    ),
  updateInvoiceStatus: (id, status) =>
    withLocalFallback(
      () => apiFetch(`/api/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
      () => localStore.updateInvoiceStatus(id, status)
    ),
  cloneInvoice: (id) =>
    withLocalFallback(
      () => apiFetch(`/api/invoices/${id}/clone`, { method: 'POST' }),
      () => localStore.cloneInvoice(id)
    ),
  deleteInvoice: (id) =>
    withLocalFallback(
      () => apiFetch(`/api/invoices/${id}`, { method: 'DELETE' }),
      () => localStore.deleteInvoice(id)
    ),
  clearAllInvoices: () =>
    withLocalFallback(
      () => apiFetch('/api/invoices', { method: 'DELETE' }),
      () => localStore.clearAllInvoices()
    ),

  uploadInvoicePdf: (id, pdfBlob, fileName) =>
    withLocalFallback(
      () => {
        const formData = new FormData();
        formData.append('file', pdfBlob, fileName);
        return apiFetch(`/api/invoices/${id}/pdf`, { method: 'POST', body: formData });
      },
      () => localStore.uploadInvoicePdf(id, pdfBlob, fileName)
    ),
  fetchInvoicePdfBlob: (id, download = true) =>
    withLocalFallback(
      async () => {
        const res = await apiFetch(`/api/invoices/${id}/pdf?download=${download ? 'true' : 'false'}`);
        return res.blob();
      },
      () => localStore.fetchInvoicePdfBlob(id)
    ),

  exportBackup: () =>
    withLocalFallback(
      () => apiFetch('/api/backup/export'),
      () => localStore.exportBackup()
    ),
  importBackup: (payload) =>
    withLocalFallback(
      () => apiFetch('/api/backup/import', { method: 'POST', body: JSON.stringify(payload) }),
      () => localStore.importBackup(payload)
    ),

  listOnboardingDocs: (formType = 'all', search = '') =>
    withLocalFallback(
      () => {
        const params = new URLSearchParams();
        if (formType && formType !== 'all') params.set('formType', formType);
        if (search) params.set('search', search);
        const qs = params.toString();
        return apiFetch(`/api/onboarding${qs ? `?${qs}` : ''}`);
      },
      () => localStore.listOnboardingDocs(formType, search)
    ),
  getOnboardingDoc: (id) =>
    withLocalFallback(
      () => apiFetch(`/api/onboarding/${id}`),
      () => localStore.getOnboardingDoc(id)
    ),
  saveOnboardingDoc: (payload) =>
    withLocalFallback(
      () => apiFetch('/api/onboarding', { method: 'POST', body: JSON.stringify(payload) }),
      () => localStore.saveOnboardingDoc(payload)
    ),
  deleteOnboardingDoc: (id) =>
    withLocalFallback(
      () => apiFetch(`/api/onboarding/${id}`, { method: 'DELETE' }),
      () => localStore.deleteOnboardingDoc(id)
    ),
  uploadOnboardingPdf: (id, pdfBlob, fileName) =>
    withLocalFallback(
      () => {
        const formData = new FormData();
        formData.append('file', pdfBlob, fileName);
        return apiFetch(`/api/onboarding/${id}/pdf`, { method: 'POST', body: formData });
      },
      () => localStore.uploadOnboardingPdf(id, pdfBlob, fileName)
    ),
  fetchOnboardingPdfBlob: (id, download = true) =>
    withLocalFallback(
      async () => {
        const res = await apiFetch(`/api/onboarding/${id}/pdf?download=${download ? 'true' : 'false'}`);
        return res.blob();
      },
      () => localStore.fetchOnboardingPdfBlob(id)
    )
};
