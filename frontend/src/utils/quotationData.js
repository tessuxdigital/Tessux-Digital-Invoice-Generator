import {
  CURRENCIES,
  DEFAULT_PROFILE,
  getDueDateString,
  getTodayString,
  numberToWords
} from './invoiceLogic.js';

export const QUOTATION_PURPOSES = [
  {
    id: 'general',
    label: 'General / Custom',
    subject: 'Commercial Quotation & Service Proposal',
    presets: [
      { title: 'Consultation & Project Discovery', desc: 'Requirement gathering, planning & implementation roadmap', unit: 'Lump Sum', qty: 1, rate: 15000 },
      { title: 'Custom Service Execution', desc: 'Tailored deliverable execution as per client specifications', unit: 'Fixed', qty: 1, rate: 25000 },
      { title: 'Support & Maintenance Retainer', desc: 'Ongoing operational support, updates & priority assistance', unit: 'Monthly', qty: 1, rate: 10000 }
    ]
  },
  {
    id: 'events',
    label: 'Events & AV',
    subject: 'Corporate Event Production & AV Quotation',
    presets: [
      { title: 'End-to-End Event Production & Staging', desc: 'Venue coordination, stage fabrication, show calling & crew direction', unit: 'Event', qty: 1, rate: 150000 },
      { title: 'Audio-Visual Sound, LED Wall & Lighting', desc: 'Line-array sound, wireless mics, LED backdrop & live operator', unit: 'Fixed', qty: 1, rate: 130000 },
      { title: 'Event Branding, Badges & Stage Graphics', desc: '3D backdrop visuals, standees, ID badges & motion loops', unit: 'Fixed', qty: 1, rate: 35000 }
    ]
  },
  {
    id: 'branding',
    label: 'Branding & Print',
    subject: 'Brand Identity, Design & Print Quotation',
    presets: [
      { title: 'Brand Identity & Logo System', desc: 'Primary/secondary logos, color palette, typography & brand book', unit: 'Fixed', qty: 1, rate: 35000 },
      { title: 'Packaging & Product Label Design', desc: 'Print-ready dielines, 3D mockups & CMYK production files', unit: 'Fixed', qty: 1, rate: 24000 },
      { title: 'Corporate Brochure & Company Profile', desc: 'Editorial layout, copy refinement & print-ready PDF', unit: 'Fixed', qty: 1, rate: 18000 }
    ]
  },
  {
    id: 'media',
    label: 'Photo & Video',
    subject: 'Commercial Photography & Video Production Quote',
    presets: [
      { title: 'Commercial Product / Brand Shoot', desc: 'Full-day studio/on-location shoot with lighting & camera crew', unit: 'Days', qty: 1, rate: 45000 },
      { title: 'Corporate Brand Film & Color Grading', desc: '4K editing, motion titles, sound design & licensed BGM', unit: 'Fixed', qty: 1, rate: 30000 },
      { title: 'Short-Form Reels / Ad Cutdowns', desc: 'Vertical 9:16 social edits with captions & hooks', unit: 'Fixed', qty: 1, rate: 25000 },
    ]
  },
  {
    id: 'consulting',
    label: 'Consulting & Training',
    subject: 'Advisory, Audit & Corporate Training Quotation',
    presets: [
      { title: 'Growth & Digital Transformation Audit', desc: 'Full funnel, tech & brand audit with actionable roadmap deck', unit: 'Fixed', qty: 1, rate: 25000 },
      { title: 'Corporate Team Workshop / Training', desc: 'Interactive hands-on session with training materials & Q&A', unit: 'Fixed', qty: 1, rate: 30000 },
      { title: 'Retainer Advisory & Fractional Lead', desc: 'Weekly strategy calls & executive guidance', unit: 'Monthly', qty: 1, rate: 40000 }
    ]
  },
  {
    id: 'marketing',
    label: 'Digital Marketing',
    subject: 'Digital Marketing & Performance Growth Quotation',
    presets: [
      { title: 'Social Media Management (SMM)', desc: 'Content calendar, bespoke posts, reels & community handling', unit: 'Monthly', qty: 1, rate: 28000 },
      { title: 'Meta & Google Ads Management', desc: 'Campaign architecture, A/B testing, pixel tracking & ROAS reporting', unit: 'Monthly', qty: 1, rate: 35000 },
      { title: 'SEO & Content Marketing', desc: 'Technical SEO audit, on-page optimization & authority backlinks', unit: 'Monthly', qty: 1, rate: 30000 }
    ]
  },
  {
    id: 'technical',
    label: 'Tech & Software',
    subject: 'Software, Web & Mobile App Development Quotation',
    presets: [
      { title: 'Custom Website / Web App Development', desc: 'Responsive UI/UX, React/Next.js frontend, CMS & speed optimization', unit: 'Milestone', qty: 1, rate: 55000 },
      { title: 'Backend APIs & PostgreSQL Architecture', desc: '.NET / Node.js REST APIs, database modeling & JWT auth', unit: 'Milestone', qty: 1, rate: 65000 },
      { title: 'Cross-Platform Mobile App (iOS & Android)', desc: 'Production mobile app build, push notifications & store launch', unit: 'Milestone', qty: 1, rate: 95000 }
    ]
  }
];

export function createBlankCommonQuotation(profile = DEFAULT_PROFILE, quoteNumber = null) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const year = new Date().getFullYear();
  const qNum = quoteNumber || `TD-QT-${year}-001`;
  return {
    id: null,
    purpose: 'general',
    quoteNumber: qNum,
    referenceNo: '',
    subject: 'Commercial Quotation & Service Proposal',
    issueDate: getTodayString(),
    validUntil: getDueDateString(15),
    currency: 'INR',
    status: 'draft',
    themeStyle: 'navy',
    showUnitCol: false,
    showPaymentBlock: true,

    fromName: p.name || 'TESSUX DIGITAL PRIVATE LIMITED',
    fromTagline: p.tagline || '',
    fromLogo: p.logo || '/assets/tessux-logo.jpg',
    fromAddress: [p.address, p.city, p.state, p.zip, p.country].filter(Boolean).join(', '),
    fromEmail: p.email || '',
    fromPhone: p.phone || '',
    fromWebsite: p.website || 'www.tessuxdigital.com',
    fromGstin: p.gstin || '',
    fromPan: p.pan || '',

    clientCompany: '',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientGstin: '',

    items: [
      {
        id: `qitem_${Date.now()}`,
        title: '',
        desc: '',
        unit: '',
        qty: 1,
        rate: 0,
        discount: 0
      }
    ],

    discountType: 'percent',
    discountValue: 0,
    enableTax: false,
    taxRate: 18,
    taxLabel: 'GST',
    additionalFeeLabel: 'Logistics / Outstation / Other Charges',
    additionalFee: 0,
    advancePercent: 50,
    roundOff: true,

    bankName: p.bankName || 'State Bank Of India',
    accName: p.accName || 'Aditya A B',
    accNumber: p.accNumber || '40847230068',
    ifsc: p.ifsc || '',
    upiId: p.upiId || '6383258945@ybl',

    notes: 'Thank you for considering TESSUX DIGITAL PRIVATE LIMITED. Please reach out for any scope clarifications.',
    terms:
      '1. This quotation is valid for 15 days from the issue date.\n2. 50% advance is required to confirm booking/kickoff; remaining balance due upon delivery.\n3. Third-party fees, ad spend, cloud hosting, or government taxes (if applicable) are billed separately.',
    signatoryName: p.signatoryName || 'Aditya A B',
    signatoryTitle: p.signatoryTitle || 'Founder & Director, Tessux Digital Private Limited',
    pdf: null
  };
}

export function computeCommonQuotationTotals(quote) {
  let grossSubtotal = 0;
  let lineDiscountTotal = 0;

  const items = (quote?.items || []).map((it) => {
    const rawQty = it.qty;
    const qty =
      rawQty === '' || rawQty === null || rawQty === undefined || isNaN(parseFloat(rawQty)) || parseFloat(rawQty) <= 0
        ? 1
        : parseFloat(rawQty);
    const rate = parseFloat(it.rate) || 0;
    const disc = Math.max(0, Math.min(100, parseFloat(it.discount) || 0));
    const base = qty * rate;
    const discAmt = base * (disc / 100);
    const lineTotal = base - discAmt;

    grossSubtotal += base;
    lineDiscountTotal += discAmt;

    return { ...it, qty, rate, discount: disc, lineTotal };
  });

  const netLineSubtotal = Math.max(0, grossSubtotal - lineDiscountTotal);
  const discVal = parseFloat(quote?.discountValue) || 0;
  let overallDisc = 0;
  if (discVal > 0) {
    overallDisc =
      quote?.discountType === 'percent' ? netLineSubtotal * (discVal / 100) : Math.min(discVal, netLineSubtotal);
  }

  const totalDiscount = lineDiscountTotal + overallDisc;
  const taxableAmount = Math.max(0, grossSubtotal - totalDiscount);
  const taxRate = quote?.enableTax ? parseFloat(quote?.taxRate) || 0 : 0;
  const taxAmount = taxableAmount * (taxRate / 100);
  const additionalFee = parseFloat(quote?.additionalFee) || 0;
  const rawTotal = taxableAmount + taxAmount + additionalFee;
  const grandTotal = quote?.roundOff ? Math.round(rawTotal) : rawTotal;
  const roundOffAmount = quote?.roundOff ? grandTotal - rawTotal : 0;

  const advPct = Math.max(0, Math.min(100, parseFloat(quote?.advancePercent) || 0));
  const advanceAmount = grandTotal * (advPct / 100);
  const balanceAmount = Math.max(0, grandTotal - advanceAmount);
  const words = numberToWords(grandTotal, quote?.currency || 'INR');

  return {
    items,
    subtotal: grossSubtotal,
    discountAmount: totalDiscount,
    taxableAmount,
    taxAmount,
    additionalFee,
    roundOffAmount,
    grandTotal,
    advanceAmount,
    balanceAmount,
    words,
    currencySymbol: (CURRENCIES[quote?.currency] || CURRENCIES.INR).symbol
  };
}

export function convertQuotationToInvoiceDraft(quote, profile = DEFAULT_PROFILE, nextInvoiceNumber = 'TD-2026-001') {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  return {
    id: null,
    invoiceNumber: nextInvoiceNumber,
    template: 'tessux',
    accent: quote.themeStyle === 'obsidian' ? 'black' : quote.themeStyle === 'slate' ? 'emerald' : 'indigo',
    issueDate: getTodayString(),
    dueDate: getDueDateString(15),
    currency: quote.currency || 'INR',
    status: 'pending',
    fromName: quote.fromName || p.name,
    fromTagline: quote.fromTagline || p.tagline,
    fromEmail: quote.fromEmail || p.email,
    fromPhone: quote.fromPhone || p.phone,
    fromWebsite: p.website,
    fromAddress: p.address,
    fromCity: p.city,
    fromState: p.state,
    fromZip: p.zip,
    fromCountry: p.country || 'India',
    fromGstin: quote.fromGstin || p.gstin,
    fromPan: p.pan,
    fromLogo: quote.fromLogo || p.logo || '/assets/tessux-logo.jpg',
    clientName: quote.clientName || '',
    clientCompany: quote.clientCompany || '',
    clientEmail: quote.clientEmail || '',
    clientPhone: quote.clientPhone || '',
    clientAddress: quote.clientAddress || '',
    clientCity: '',
    clientState: '',
    clientZip: '',
    clientCountry: 'India',
    clientGstin: quote.clientGstin || '',
    placeOfSupply: '',
    items: (quote.items || []).map((it, idx) => ({
      id: `item_q_${Date.now()}_${idx}`,
      title: it.title || '',
      desc: it.desc || '',
      sac: '998313',
      unitType: it.unit ? 'fixed' : 'none',
      qty: parseFloat(it.qty) > 0 ? parseFloat(it.qty) : 1,
      rate: parseFloat(it.rate) || 0,
      discount: parseFloat(it.discount) || 0
    })),
    enableGst: Boolean(quote.enableTax),
    enableSac: false,
    taxType: quote.enableTax ? 'flat' : 'none',
    gstRate: parseFloat(quote.taxRate) || 18,
    flatTaxRate: parseFloat(quote.taxRate) || 18,
    overallDiscountType: quote.discountType || 'percent',
    overallDiscountValue: parseFloat(quote.discountValue) || 0,
    additionalFeeLabel: quote.additionalFeeLabel || 'Additional Charges',
    shipping: parseFloat(quote.additionalFee) || 0,
    roundOff: Boolean(quote.roundOff),
    bankName: quote.bankName || p.bankName,
    accName: quote.accName || p.accName,
    accNumber: quote.accNumber || p.accNumber,
    gpayPhone: p.gpayPhone,
    ifsc: quote.ifsc || p.ifsc,
    branch: p.branch || '',
    swift: p.swift || '',
    upiId: quote.upiId || p.upiId,
    qrMode: p.qrMode || 'official',
    qrImage: p.qrImage || '/assets/payment-qr.png',
    showUpiQr: true,
    notes: `Converted from Quotation ${quote.quoteNumber}. ${quote.notes || ''}`.trim(),
    terms: p.terms || '',
    signatoryName: quote.signatoryName || p.signatoryName,
    signatoryTitle: quote.signatoryTitle || p.signatoryTitle,
    signImage: '',
    pdf: null
  };
}
