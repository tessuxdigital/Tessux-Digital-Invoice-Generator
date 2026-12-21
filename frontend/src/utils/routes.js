export const MODULE_ROUTES = {
  dashboard: '/',
  'invoices-studio': '/invoices',
  'invoices-vault': '/invoices/vault',
  'quotation-studio': '/quotation',
  'quotation-vault': '/quotation/vault',
  'offer-studio': '/offer-letters',
  'offer-vault': '/offer-letters/vault',
  'onboarding-studio': '/onboarding',
  'onboarding-vault': '/onboarding/vault',
  'company-settings': '/company',
  security: '/security'
};

const PATH_TO_MODULE = Object.entries(MODULE_ROUTES).reduce((acc, [mod, path]) => {
  acc[path.toLowerCase()] = mod;
  return acc;
}, {});

// Helpful short URL aliases
PATH_TO_MODULE['/quotations'] = 'quotation-studio';
PATH_TO_MODULE['/quotations/vault'] = 'quotation-vault';
PATH_TO_MODULE['/offer'] = 'offer-studio';
PATH_TO_MODULE['/offers'] = 'offer-studio';
PATH_TO_MODULE['/offers/vault'] = 'offer-vault';
PATH_TO_MODULE['/invoice'] = 'invoices-studio';
PATH_TO_MODULE['/settings'] = 'company-settings';

export function resolveModuleFromPath(pathname = '/') {
  const clean = (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  return PATH_TO_MODULE[clean] || 'dashboard';
}

export function getRouteForModule(moduleId) {
  return MODULE_ROUTES[moduleId] || '/';
}
