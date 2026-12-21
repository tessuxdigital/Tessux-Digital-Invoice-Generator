export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', format: 'en-IN' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', format: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', format: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', format: 'en-GB' },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham', format: 'en-AE' },
  CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', format: 'en-CA' },
  AUD: { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar', format: 'en-AU' },
  SGD: { code: 'SGD', symbol: 'SG$', name: 'Singapore Dollar', format: 'en-SG' }
};

export const UNIT_LABELS = {
  none: 'None',
  fixed: 'Fixed Scope',
  milestone: 'Milestone',
  month: 'Month(s)',
  hours: 'Hours',
  days: 'Days',
  event: 'Event',
  campaign: 'Campaign',
  units: 'Qty'
};

export const SERVICE_DOMAINS = {
  marketing: {
    name: 'Digital Marketing',
    items: [
      {
        title: 'Social Media Marketing (SMM) - Monthly Retainer',
        desc: 'Monthly content calendar, 20 bespoke graphics, 8 reels/video shorts, captions, community moderation & weekly analytics review',
        unitType: 'month',
        qty: 1,
        rate: 28000,
        sac: '998315'
      },
      {
        title: 'Meta & Google Ads Campaign Management',
        desc: 'Full-funnel PPC campaign architecture, audience segmentation, creative A/B testing, pixel conversion tracking & weekly ROAS report',
        unitType: 'month',
        qty: 1,
        rate: 35000,
        sac: '998315'
      },
      {
        title: 'Search Engine Optimization (SEO) & Content Strategy',
        desc: 'Technical SEO audit, high-intent keyword mapping, on-page optimization, schema markup & high-authority backlink building',
        unitType: 'month',
        qty: 1,
        rate: 30000,
        sac: '998315'
      },
      {
        title: 'Influencer Marketing & Brand Launch Campaign',
        desc: 'Influencer outreach & contracting, creative brief delivery, sponsored post review & post-campaign reach audit',
        unitType: 'campaign',
        qty: 1,
        rate: 50000,
        sac: '998315'
      }
    ]
  },
  websites: {
    name: 'Websites & E-Com',
    items: [
      {
        title: 'Custom Corporate Website Development',
        desc: 'Responsive 8-page website, interactive UI/UX Figma system, custom contact forms, CMS setup & fast loading optimization',
        unitType: 'milestone',
        qty: 1,
        rate: 55000,
        sac: '998314'
      },
      {
        title: 'E-Commerce Web Portal (Shopify / Custom Gateway)',
        desc: 'Product catalogue setup, cart & checkout flow, payment gateway integration (Razorpay/Stripe), automated tax & inventory sync',
        unitType: 'milestone',
        qty: 1,
        rate: 85000,
        sac: '998313'
      },
      {
        title: 'High-Converting Sales Landing Page & Funnel',
        desc: 'Direct-response copywriting, modern high-contrast layout, lead capture form, analytics integration & Google PageSpeed 95+ score',
        unitType: 'fixed',
        qty: 1,
        rate: 22000,
        sac: '998314'
      },
      {
        title: 'Annual Website Maintenance & Cloud Hosting',
        desc: '24/7 uptime monitoring, security firewalls, daily automated backups, SSL renewals & 10 hours monthly content changes',
        unitType: 'year',
        qty: 1,
        rate: 36000,
        sac: '998316'
      }
    ]
  },
  software: {
    name: 'Software & SaaS',
    items: [
      {
        title: 'Custom SaaS / Web Application Architecture',
        desc: 'System architecture, PostgreSQL/MongoDB schema design, multi-tenant database modeling, JWT/OAuth authentication & RBAC',
        unitType: 'milestone',
        qty: 1,
        rate: 120000,
        sac: '998313'
      },
      {
        title: 'Frontend Admin Dashboard & Client Portal',
        desc: 'Modular React/Next.js interface, interactive data tables, real-time analytics graphs, CSV export & responsive dark/light modes',
        unitType: 'milestone',
        qty: 1,
        rate: 75000,
        sac: '998313'
      },
      {
        title: 'Backend Microservices & REST / GraphQL APIs',
        desc: 'High-throughput Node.js/Python API endpoints, webhook integrations, Redis caching layer & automated API documentation',
        unitType: 'milestone',
        qty: 1,
        rate: 65000,
        sac: '998313'
      },
      {
        title: 'DevOps CI/CD Pipeline & Cloud Infrastructure Setup',
        desc: 'Docker containerization, AWS/GCP server orchestration, Nginx reverse proxy, automated GitHub Actions deployment & SSL',
        unitType: 'fixed',
        qty: 1,
        rate: 35000,
        sac: '998316'
      }
    ]
  },
  mobile: {
    name: 'Mobile Apps',
    items: [
      {
        title: 'Cross-Platform Mobile App (Milestone 1 - MVP)',
        desc: 'Production Flutter / React Native mobile app development, core navigation, secure user authentication & backend API binding',
        unitType: 'milestone',
        qty: 1,
        rate: 95000,
        sac: '998313'
      },
      {
        title: 'Mobile UI/UX Wireframing & Interactive Prototype',
        desc: 'Complete mobile design kit, component library, interactive touch prototypes, user journey mapping & dev design specs',
        unitType: 'fixed',
        qty: 1,
        rate: 32000,
        sac: '998314'
      },
      {
        title: 'Push Notifications & In-App Purchases System',
        desc: 'Firebase Cloud Messaging integration, segmented user notification triggers, Apple StoreKit & Google Play billing setup',
        unitType: 'milestone',
        qty: 1,
        rate: 28000,
        sac: '998313'
      },
      {
        title: 'App Store & Google Play Store Publishing & Approval',
        desc: 'App store metadata optimization, privacy policy compliance, screenshot graphics generation, review submission & launch',
        unitType: 'fixed',
        qty: 1,
        rate: 15000,
        sac: '998313'
      }
    ]
  },
  events: {
    name: 'Event Planning',
    items: [
      {
        title: 'End-to-End Corporate Event Production & Staging',
        desc: 'Complete venue management, physical stage setup, attendee flow, show running sheet execution & technical crew direction',
        unitType: 'event',
        qty: 1,
        rate: 150000,
        sac: '998596'
      },
      {
        title: 'Audio-Visual (AV) Technical Setup, Sound & Lighting',
        desc: 'Professional sound system, wireless lapel/handheld mics, stage lighting truss, LED backdrop display & live audio engineer',
        unitType: 'none',
        qty: 1,
        rate: 130000,
        sac: '998596'
      },
      {
        title: 'Event Branding, 3D Stage Backdrop & Motion Visuals',
        desc: 'Custom 3D stage backdrop design, speaker intro video loops, countdown motion graphics, attendee badges & banner standees',
        unitType: 'fixed',
        qty: 1,
        rate: 38000,
        sac: '998314'
      },
      {
        title: 'Digital Event Portal, RSVP & QR Code Badge System',
        desc: 'Custom attendee registration website, automatic email confirmation with unique QR check-in pass & on-site mobile check-in app',
        unitType: 'event',
        qty: 1,
        rate: 28000,
        sac: '998313'
      }
    ]
  }
};

export const DEFAULT_PROFILE = {
  name: 'TESSUX DIGITAL PRIVATE LIMITED',
  tagline: 'Digital Marketing • Software & Web • Mobile Apps • Events',
  email: 'contact@tessuxdigital.com',
  phone: '+91 63832 58945',
  website: 'www.tessuxdigital.com',
  address: '31, Triveni West, Kalapatti Road, Kalapatti',
  city: 'Coimbatore',
  state: 'Tamil Nadu',
  zip: '641048',
  country: 'India',
  gstin: '',
  pan: '',
  logo: '/assets/tessux-logo.jpg',
  bankName: 'State Bank Of India',
  accName: 'Aditya A B',
  accNumber: '40847230068',
  gpayPhone: '6383258945',
  ifsc: '',
  branch: '',
  swift: '',
  upiId: '6383258945@ybl',
  qrMode: 'official',
  qrImage: '/assets/payment-qr.png',
  signatoryName: 'Aditya A B',
  signatoryTitle: 'Founder & Director, Tessux Digital Private Limited',
  notes: 'Thank you for partnering with TESSUX DIGITAL PRIVATE LIMITED! We are committed to delivering excellence across all project deliverables.',
  terms:
    '1. Payment is due within 15 days of invoice date.\n2. Intellectual property and source code rights transfer to client upon full payment clearance.\n3. Third-party ad budgets / cloud infrastructure costs are billed directly to client accounts or funded in advance.'
};

export function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

export function getDueDateString(daysAhead = 15) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

export function createBlankInvoice(profile = DEFAULT_PROFILE, invoiceNumber = 'TD-2026-001') {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  return {
    id: null,
    invoiceNumber,
    template: 'tessux',
    accent: 'black',
    issueDate: getTodayString(),
    dueDate: getDueDateString(15),
    currency: 'INR',
    status: 'pending',
    fromName: p.name,
    fromTagline: p.tagline,
    fromEmail: p.email,
    fromPhone: p.phone,
    fromWebsite: p.website,
    fromAddress: p.address,
    fromCity: p.city,
    fromState: p.state,
    fromZip: p.zip,
    fromCountry: p.country || 'India',
    fromGstin: p.gstin,
    fromPan: p.pan,
    fromLogo: p.logo || '/assets/tessux-logo.jpg',
    clientName: '',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientCity: '',
    clientState: '',
    clientZip: '',
    clientCountry: 'India',
    clientGstin: '',
    placeOfSupply: '',
    items: [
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
    ],
    enableGst: false,
    enableSac: false,
    taxType: 'none',
    gstRate: 18,
    flatTaxRate: 18,
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalFeeLabel: 'Cloud / Server / Ad Spend Fees',
    shipping: 0,
    roundOff: true,
    bankName: p.bankName || 'State Bank Of India',
    accName: p.accName || 'Aditya A B',
    accNumber: p.accNumber || '40847230068',
    gpayPhone: p.gpayPhone || '6383258945',
    ifsc: p.ifsc || '',
    branch: p.branch || '',
    swift: p.swift || '',
    upiId: p.upiId || '6383258945@ybl',
    qrMode: p.qrMode || 'official',
    qrImage: p.qrImage || '/assets/payment-qr.png',
    showUpiQr: true,
    notes: p.notes || '',
    terms: p.terms || '',
    signatoryName: p.signatoryName || '',
    signatoryTitle: p.signatoryTitle || '',
    signImage: '',
    pdf: null
  };
}

export function createDemoInvoice(profile = DEFAULT_PROFILE, invoiceNumber = 'TD-2026-001') {
  const base = createBlankInvoice(profile, invoiceNumber);
  return {
    ...base,
    clientName: 'Alex Morgan',
    clientCompany: 'Apex Media & Tech Solutions',
    clientEmail: 'alex@apexmedia.io',
    clientPhone: '+91 91234 56789',
    clientAddress: 'Tower B, Level 6, Tech Park',
    clientCity: 'Bengaluru',
    clientState: 'Karnataka',
    clientZip: '560100',
    clientCountry: 'India',
    clientGstin: '29XYZAB5678C1Z2',
    placeOfSupply: '29 - Karnataka',
    items: [
      {
        id: 'item_demo_1',
        title: 'Custom SaaS / Web Application Architecture',
        desc: 'Modular database schema, REST API backend, secure JWT authentication & multi-tenant cloud setup',
        sac: '998313',
        unitType: 'milestone',
        qty: 1,
        rate: 85000,
        discount: 0
      },
      {
        id: 'item_demo_2',
        title: 'Cross-Platform Mobile App (iOS & Android) - Milestone 1',
        desc: 'Flutter app frontend, screen navigation, interactive Figma UI implementation & API integration',
        sac: '998313',
        unitType: 'milestone',
        qty: 1,
        rate: 75000,
        discount: 0
      },
      {
        id: 'item_demo_3',
        title: 'Social Media & Performance Marketing Campaign',
        desc: 'Meta & Google Ads management, 20 high-converting creative ad variations, copy & conversion tracking',
        sac: '998315',
        unitType: 'month',
        qty: 1,
        rate: 35000,
        discount: 10
      }
    ]
  };
}

export function numberToWords(amount, currencyCode = 'INR') {
  if (isNaN(amount) || amount === null || amount === undefined) return '';
  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toFixed(2).split('.');
  const num = parseInt(parts[0], 10);
  const paise = parseInt(parts[1], 10);

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertUnderHundred = (n) => {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
  };

  const convertUnderThousand = (n) => {
    let str = '';
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + ' Hundred';
      n %= 100;
      if (n > 0) str += ' ';
    }
    if (n > 0) str += convertUnderHundred(n);
    return str;
  };

  let words = '';
  if (num === 0) {
    words = 'Zero';
  } else if (currencyCode === 'INR') {
    let rem = num;
    const crore = Math.floor(rem / 10000000);
    rem %= 10000000;
    const lakh = Math.floor(rem / 100000);
    rem %= 100000;
    const thousand = Math.floor(rem / 1000);
    rem %= 1000;
    const hundred = rem;

    const segments = [];
    if (crore > 0) segments.push(convertUnderThousand(crore) + ' Crore');
    if (lakh > 0) segments.push(convertUnderThousand(lakh) + ' Lakh');
    if (thousand > 0) segments.push(convertUnderThousand(thousand) + ' Thousand');
    if (hundred > 0) segments.push(convertUnderThousand(hundred));
    words = segments.join(' ');
  } else {
    let rem = num;
    const billion = Math.floor(rem / 1000000000);
    rem %= 1000000000;
    const million = Math.floor(rem / 1000000);
    rem %= 1000000;
    const thousand = Math.floor(rem / 1000);
    rem %= 1000;
    const hundred = rem;

    const segments = [];
    if (billion > 0) segments.push(convertUnderThousand(billion) + ' Billion');
    if (million > 0) segments.push(convertUnderThousand(million) + ' Million');
    if (thousand > 0) segments.push(convertUnderThousand(thousand) + ' Thousand');
    if (hundred > 0) segments.push(convertUnderThousand(hundred));
    words = segments.join(' ');
  }

  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  let result = words ? words.trim() : 'Zero';

  if (currencyCode === 'INR') {
    result += ' Rupees';
    if (paise > 0) result += ' and ' + convertUnderHundred(paise) + ' Paise';
  } else {
    result += ' ' + (cur.name || currencyCode);
    if (paise > 0) result += ' and ' + convertUnderHundred(paise) + ' Cents';
  }
  result += ' Only';
  return result;
}

export function computeTotals(invoice) {
  let grossSubtotal = 0;
  let lineDiscountTotal = 0;

  const computedItems = (invoice.items || []).map((item) => {
    const rawQty = item.qty;
    const qty =
      rawQty === '' || rawQty === null || rawQty === undefined || isNaN(parseFloat(rawQty)) || parseFloat(rawQty) <= 0
        ? 1
        : parseFloat(rawQty);
    const rate = parseFloat(item.rate) || 0;
    const disc = Math.max(0, Math.min(100, parseFloat(item.discount) || 0));
    const base = qty * rate;
    const itemDiscAmount = base * (disc / 100);
    const total = base - itemDiscAmount;

    grossSubtotal += base;
    lineDiscountTotal += itemDiscAmount;

    return {
      ...item,
      qty,
      rate,
      discount: disc,
      lineBase: base,
      lineDiscAmount: itemDiscAmount,
      lineTotal: total
    };
  });

  const netLineSubtotal = Math.max(0, grossSubtotal - lineDiscountTotal);

  let overallDiscountAmount = 0;
  const discVal = parseFloat(invoice.overallDiscountValue) || 0;
  if (discVal > 0) {
    if (invoice.overallDiscountType === 'percent') {
      overallDiscountAmount = netLineSubtotal * (discVal / 100);
    } else {
      overallDiscountAmount = Math.min(discVal, netLineSubtotal);
    }
  }

  const totalDiscountAmount = lineDiscountTotal + overallDiscountAmount;
  const subtotal = grossSubtotal;
  const taxableAmount = Math.max(0, grossSubtotal - totalDiscountAmount);

  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  let flatTax = 0;
  let taxTotal = 0;

  if (invoice.enableGst) {
    if (invoice.taxType === 'gst-intra') {
      const halfRate = (parseFloat(invoice.gstRate) || 18) / 2;
      cgst = taxableAmount * (halfRate / 100);
      sgst = taxableAmount * (halfRate / 100);
      taxTotal = cgst + sgst;
    } else if (invoice.taxType === 'gst-inter') {
      const rate = parseFloat(invoice.gstRate) || 18;
      igst = taxableAmount * (rate / 100);
      taxTotal = igst;
    }
  }
  if (invoice.taxType === 'flat') {
    const rate = parseFloat(invoice.flatTaxRate) || 0;
    flatTax = taxableAmount * (rate / 100);
    taxTotal = flatTax;
  }

  const additionalFees = parseFloat(invoice.shipping) || 0;
  const rawTotal = taxableAmount + taxTotal + additionalFees;

  let roundOffAmount = 0;
  let grandTotal = rawTotal;
  if (invoice.roundOff) {
    grandTotal = Math.round(rawTotal);
    roundOffAmount = grandTotal - rawTotal;
  }

  const words = numberToWords(grandTotal, invoice.currency);

  return {
    items: computedItems,
    subtotal,
    discountAmount: totalDiscountAmount,
    taxableAmount,
    cgst,
    sgst,
    igst,
    flatTax,
    taxTotal,
    additionalFees,
    roundOffAmount,
    grandTotal,
    words
  };
}

export function formatMoney(amount, currencyCode = 'INR') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const val = parseFloat(amount) || 0;
  try {
    return cur.symbol + val.toLocaleString(cur.format, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  } catch {
    return cur.symbol + val.toFixed(2);
  }
}

export function cleanText(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  const str = String(val).trim();
  return str.length > 0 ? str : fallback;
}

export function formatDate(dStr) {
  if (!dStr || !String(dStr).trim()) return '';
  try {
    const d = new Date(dStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export function formatUnitLabel(item) {
  const type = item.unitType || 'none';
  if (type === 'none') return '';
  const qty = parseFloat(item.qty) || 1;
  switch (type) {
    case 'fixed':
      return 'Fixed Scope';
    case 'milestone':
      return `Milestone${qty > 1 ? ` ${qty}` : ''}`;
    case 'month':
      return `${qty} Month${qty > 1 ? 's' : ''}`;
    case 'hours':
      return `${qty} Hrs`;
    case 'days':
      return `${qty} Day${qty > 1 ? 's' : ''}`;
    case 'event':
      return `${qty} Event`;
    case 'campaign':
      return `${qty} Campaign`;
    default:
      return `${qty}`;
  }
}

export function buildApiInvoicePayload(invoice, computedTotal) {
  return {
    id: invoice.id || null,
    invoiceNumber: invoice.invoiceNumber || 'TD-2026-001',
    template: invoice.template || 'tessux',
    accent: invoice.accent || 'black',
    issueDate: invoice.issueDate || '',
    dueDate: invoice.dueDate || '',
    currency: invoice.currency || 'INR',
    status: invoice.status || 'pending',
    fromName: invoice.fromName || '',
    fromTagline: invoice.fromTagline || '',
    fromEmail: invoice.fromEmail || '',
    fromPhone: invoice.fromPhone || '',
    fromWebsite: invoice.fromWebsite || '',
    fromAddress: invoice.fromAddress || '',
    fromCity: invoice.fromCity || '',
    fromState: invoice.fromState || '',
    fromZip: invoice.fromZip || '',
    fromCountry: invoice.fromCountry || 'India',
    fromGstin: invoice.fromGstin || '',
    fromPan: invoice.fromPan || '',
    fromLogo: invoice.fromLogo || '',
    clientName: invoice.clientName || '',
    clientCompany: invoice.clientCompany || '',
    clientEmail: invoice.clientEmail || '',
    clientPhone: invoice.clientPhone || '',
    clientAddress: invoice.clientAddress || '',
    clientCity: invoice.clientCity || '',
    clientState: invoice.clientState || '',
    clientZip: invoice.clientZip || '',
    clientCountry: invoice.clientCountry || 'India',
    clientGstin: invoice.clientGstin || '',
    placeOfSupply: invoice.placeOfSupply || '',
    enableGst: Boolean(invoice.enableGst),
    enableSac: Boolean(invoice.enableSac),
    taxType: invoice.taxType || 'none',
    gstRate: parseFloat(invoice.gstRate) || 0,
    flatTaxRate: parseFloat(invoice.flatTaxRate) || 0,
    overallDiscountType: invoice.overallDiscountType || 'percent',
    overallDiscountValue: parseFloat(invoice.overallDiscountValue) || 0,
    additionalFeeLabel: invoice.additionalFeeLabel || '',
    shipping: parseFloat(invoice.shipping) || 0,
    roundOff: Boolean(invoice.roundOff),
    computedTotal: parseFloat(computedTotal) || 0,
    bankName: invoice.bankName || '',
    accName: invoice.accName || '',
    accNumber: invoice.accNumber || '',
    gpayPhone: invoice.gpayPhone || '',
    ifsc: invoice.ifsc || '',
    branch: invoice.branch || '',
    swift: invoice.swift || '',
    upiId: invoice.upiId || '',
    qrMode: invoice.qrMode || 'official',
    qrImage: invoice.qrImage || '',
    showUpiQr: invoice.showUpiQr !== false,
    notes: invoice.notes || '',
    terms: invoice.terms || '',
    signatoryName: invoice.signatoryName || '',
    signatoryTitle: invoice.signatoryTitle || '',
    signImage: invoice.signImage || '',
    items: (invoice.items || []).map((it, idx) => ({
      sortOrder: idx,
      title: it.title || '',
      desc: it.desc || '',
      sac: it.sac || '998313',
      unitType: it.unitType || 'none',
      qty: parseFloat(it.qty) > 0 ? parseFloat(it.qty) : 1,
      rate: parseFloat(it.rate) || 0,
      discount: parseFloat(it.discount) || 0
    }))
  };
}
