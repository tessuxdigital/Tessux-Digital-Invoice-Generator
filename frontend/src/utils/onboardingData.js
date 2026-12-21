import { DEFAULT_PROFILE, getDueDateString, getTodayString } from './invoiceLogic.js';

export const ONBOARDING_TRACKS = [
  {
    id: 'marketing',
    label: 'Digital Marketing',
    shortLabel: 'Marketing',
    subtitle: 'Digital marketing, social media & content production',
    defaultNote:
      'Ad spend, outstation conveyance, third-party tool/stock subscriptions and extra deliverables are excluded unless specifically included in writing.'
  },
  {
    id: 'technical',
    label: 'Technical / Software & Web',
    shortLabel: 'Technical',
    subtitle: 'Custom software, web, SaaS & mobile app engineering',
    defaultNote:
      'Cloud hosting, domain renewals, third-party APIs, App Store/Play Store developer fees and post-warranty AMC are excluded unless specifically included in writing.'
  },
  {
    id: 'both',
    label: 'Full-Suite (Marketing + Tech)',
    shortLabel: 'Marketing + Tech',
    subtitle: 'Integrated software engineering, web & digital marketing services',
    defaultNote:
      'Ad spend, cloud infrastructure, domain/API subscriptions and third-party vendor fees are billed directly to client accounts or approved in advance.'
  }
];

export const ONBOARDING_FORMS = [
  {
    type: 'service-agreement',
    code: '01',
    footerLabel: 'FORM 01 OF 07',
    title: 'Service Agreement',
    shortTitle: 'Agreement',
    subtitle: 'Master service terms & contracting parties'
  },
  {
    type: 'quotation',
    code: '02',
    footerLabel: 'FORM 02 OF 07',
    title: 'Quotation / Proposal',
    shortTitle: 'Quotation',
    subtitle: 'Commercial offer & proposed package'
  },
  {
    type: 'scope-of-work',
    code: '03',
    footerLabel: 'FORM 03 OF 07',
    title: 'Scope of Work',
    shortTitle: 'Scope (SOW)',
    subtitle: 'Deliverables, tech stack, platforms & exclusions'
  },
  {
    type: 'advance-invoice',
    code: '04',
    footerLabel: 'FORM 04 OF 07',
    title: 'Advance Payment Invoice',
    shortTitle: 'Advance Inv',
    subtitle: 'Booking payment request & receipt record'
  },
  {
    type: 'access-handover',
    code: '05',
    footerLabel: 'FORM 05 OF 07',
    title: 'Access & Credentials Handover',
    shortTitle: 'Access Form',
    subtitle: 'Role-based permissions for marketing & technical assets'
  },
  {
    type: 'kickoff-schedule',
    code: '06',
    footerLabel: 'FORM 06 OF 07',
    title: 'Project Kickoff & Timeline',
    shortTitle: 'Kickoff Plan',
    subtitle: 'Sprint milestones, team leads & communication cadence'
  },
  {
    type: 'nda-closure',
    code: '07',
    footerLabel: 'FORM 07 OF 07',
    title: 'NDA & IP Ownership Sign-Off',
    shortTitle: 'NDA & IP',
    subtitle: 'Confidentiality, source code / asset rights & final handover'
  }
];

export function formatOwnerAddress(profile = DEFAULT_PROFILE) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  return [p.address, p.city, p.state, p.zip, p.country].filter(Boolean).join(', ');
}

export function formatOwnerBankLine(profile = DEFAULT_PROFILE) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  return [p.bankName, p.accNumber ? `A/C ${p.accNumber}` : '', p.ifsc ? `IFSC ${p.ifsc}` : '']
    .filter(Boolean)
    .join(' / ');
}

export function formatOwnerLegalName(profile = DEFAULT_PROFILE) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  if (p.name && p.signatoryName) {
    return `${p.name} (Rep: ${p.signatoryName})`;
  }
  return p.name || 'TESSUX DIGITAL PRIVATE LIMITED';
}

function getTrackMeta(trackId) {
  return ONBOARDING_TRACKS.find((t) => t.id === trackId) || ONBOARDING_TRACKS[0];
}

function getQuotationItemsForTrack(track) {
  if (track === 'technical') {
    return [
      { service: 'UI/UX Architecture & Interactive Wireframes', qtyFreq: '1 Milestone', amount: '' },
      { service: 'Custom Web / SaaS Frontend Engineering', qtyFreq: 'Milestone 1', amount: '' },
      { service: 'Backend APIs, Database Schema & Auth Security', qtyFreq: 'Milestone 2', amount: '' },
      { service: 'Mobile App (iOS / Android) Development', qtyFreq: 'Optional / Sprint', amount: '' },
      { service: 'Cloud Deployment, CI/CD, SSL & QA Testing', qtyFreq: 'Launch Phase', amount: '' },
      { service: 'Post-Launch Support & AMC Maintenance', qtyFreq: 'Monthly / Optional', amount: '' }
    ];
  }
  if (track === 'both') {
    return [
      { service: 'Custom Website / Web App Architecture & Build', qtyFreq: 'Project Scope', amount: '' },
      { service: 'Backend API, Database & Cloud Deployment', qtyFreq: 'Milestone', amount: '' },
      { service: 'Social Media Management & Brand Creatives', qtyFreq: 'Monthly Retainer', amount: '' },
      { service: 'Reels / Video Production & Editing', qtyFreq: '8 Reels / mo', amount: '' },
      { service: 'Meta & Google Performance Ads Management', qtyFreq: 'Monthly Retainer', amount: '' },
      { service: 'Technical SEO & Analytics Tracking Setup', qtyFreq: '1 Setup + Monthly', amount: '' }
    ];
  }
  return [
    { service: 'Social media management', qtyFreq: 'Monthly', amount: '' },
    { service: 'Reels / video editing', qtyFreq: '8 Reels / mo', amount: '' },
    { service: 'Graphic design / creatives', qtyFreq: '12 Creatives / mo', amount: '' },
    { service: 'Professional shoots', qtyFreq: 'Optional / Per Shoot', amount: '' },
    { service: 'Meta Ads management', qtyFreq: 'Monthly Retainer', amount: '' },
    { service: 'Other / add-on', qtyFreq: '-', amount: '' }
  ];
}

function getSowDeliverablesForTrack(track) {
  if (track === 'technical') {
    return [
      { deliverable: 'System architecture & PostgreSQL / DB modeling', qtyMonth: 'Phase 1', notes: 'ER schema + API spec' },
      { deliverable: 'UI/UX design system & responsive layouts', qtyMonth: 'All screens', notes: 'Desktop + Mobile' },
      { deliverable: 'Frontend application engineering (React / Web)', qtyMonth: 'Sprint 1–2', notes: 'Production build' },
      { deliverable: 'REST APIs, JWT security & role permissions', qtyMonth: 'Sprint 2', notes: '.NET / Node backend' },
      { deliverable: 'Mobile app build / PWA responsiveness', qtyMonth: 'As scoped', notes: 'iOS / Android ready' },
      { deliverable: 'Payment gateway / third-party integrations', qtyMonth: 'As scoped', notes: 'Razorpay / UPI / Webhook' },
      { deliverable: 'End-to-end QA, security audit & bug fixes', qtyMonth: 'Pre-launch', notes: 'UAT sign-off checklist' },
      { deliverable: 'Production deployment, domain & SSL setup', qtyMonth: 'Go-Live', notes: 'Cloud / VPS / Vercel' },
      { deliverable: 'Source code repository handover & documentation', qtyMonth: 'Final delivery', notes: 'Git + README' }
    ];
  }
  if (track === 'both') {
    return [
      { deliverable: 'Custom website / web portal & responsive UI/UX', qtyMonth: 'Phase 1', notes: 'Mobile-first + SEO ready' },
      { deliverable: 'Backend API, database & pixel/analytics integration', qtyMonth: 'Phase 1–2', notes: 'GA4 + Meta Pixel' },
      { deliverable: 'Reels / short-form videos & editing', qtyMonth: '8 / month', notes: '9:16 Vertical HD' },
      { deliverable: 'Static creatives, carousels & ad banners', qtyMonth: '12 / month', notes: 'Brand kit aligned' },
      { deliverable: 'Content strategy, scripting & calendar', qtyMonth: 'Monthly', notes: 'Prior client approval' },
      { deliverable: 'Social posting & community management', qtyMonth: 'Mon – Sat', notes: 'Scheduled publishing' },
      { deliverable: 'Meta & Google Ads campaign management', qtyMonth: 'Active', notes: 'Ad spend paid direct' },
      { deliverable: 'Cloud monitoring, maintenance & performance report', qtyMonth: '1 / month', notes: 'Uptime + ROI deck' }
    ];
  }
  return [
    { deliverable: 'Reels / short-form videos', qtyMonth: '8 / month', notes: '9:16 Vertical HD' },
    { deliverable: 'Static creatives / carousels', qtyMonth: '12 / month', notes: 'Brand kit aligned' },
    { deliverable: 'Stories / festival posts', qtyMonth: '15 / month', notes: 'Engaging formats' },
    { deliverable: 'Professional shoots (hours / location)', qtyMonth: 'As agreed', notes: 'On-site / studio' },
    { deliverable: 'Editing client-supplied footage', qtyMonth: 'Included', notes: 'Color + captions' },
    { deliverable: 'Content strategy / scripting', qtyMonth: 'Monthly calendar', notes: 'Approved prior' },
    { deliverable: 'Social posting / community handling', qtyMonth: 'Mon – Sat', notes: 'Scheduled publishing' },
    { deliverable: 'Meta Ads management', qtyMonth: 'Active campaigns', notes: 'Ad spend direct' },
    { deliverable: 'Monthly performance report', qtyMonth: '1 / month', notes: 'KPI & ROI deck' },
    { deliverable: 'Google Business Profile / LinkedIn', qtyMonth: 'Weekly updates', notes: 'B2B & local SEO' }
  ];
}

function getAccessAssetsForTrack(track) {
  const marketingAssets = [
    { platform: 'Instagram professional account', handleId: '', roleStatus: 'Admin / Content & Insights' },
    { platform: 'Facebook Page', handleId: '', roleStatus: 'Partner / Page Access' },
    { platform: 'Meta Business Portfolio & Ads account', handleId: '', roleStatus: 'Partner Agency / Manage Ads' },
    { platform: 'Meta Pixel / GA4 / Google Tag Manager', handleId: '', roleStatus: 'Analyst / Implementation' },
    { platform: 'Google Business Profile / LinkedIn / YouTube', handleId: '', roleStatus: 'Manager' }
  ];
  const technicalAssets = [
    { platform: 'Domain Registrar & DNS (GoDaddy / Cloudflare)', handleId: '', roleStatus: 'Delegate / DNS Manager' },
    { platform: 'Cloud / Hosting Panel (AWS / Vercel / VPS)', handleId: '', roleStatus: 'Deployer / Collaborator' },
    { platform: 'GitHub / GitLab Source Code Organization', handleId: '', roleStatus: 'Maintainer / Repo Access' },
    { platform: 'Database & Environment Secrets Vault', handleId: '', roleStatus: 'Staging + Prod Provisioned' },
    { platform: 'Google Play Console / Apple Developer / Payment Gateway', handleId: '', roleStatus: 'Release / Developer Role' }
  ];

  if (track === 'technical') return technicalAssets;
  if (track === 'both') return [...technicalAssets, ...marketingAssets];
  return [
    { platform: 'Instagram professional account', handleId: '', roleStatus: 'Admin / Content & Insights' },
    { platform: 'Facebook Page', handleId: '', roleStatus: 'Partial / Partner Access' },
    { platform: 'Meta Business Portfolio', handleId: '', roleStatus: 'Partner Agency Access' },
    { platform: 'Meta Ads account', handleId: '', roleStatus: 'Manage Campaigns & Ads' },
    { platform: 'Pixel / dataset', handleId: '', roleStatus: 'Assigned to Ad Account' },
    { platform: 'Google Business Profile', handleId: '', roleStatus: 'Manager' },
    { platform: 'LinkedIn Page', handleId: '', roleStatus: 'Content Admin' },
    { platform: 'YouTube / other account', handleId: '', roleStatus: 'Manager / Editor' }
  ];
}

function getMilestonesForTrack(track) {
  if (track === 'technical') {
    return [
      { phase: '01 · Discovery, Architecture & Wireframes', targetDate: getDueDateString(5), owner: 'Tech Lead + Client', deliverable: 'Signed SRS, DB Schema & UI Prototype' },
      { phase: '02 · Core Engineering (Frontend + API + DB)', targetDate: getDueDateString(18), owner: 'Engineering Team', deliverable: 'Staging Deployment for Review' },
      { phase: '03 · QA, Security Audit & Client UAT', targetDate: getDueDateString(25), owner: 'QA + Client', deliverable: 'UAT Approval & Bug Sign-off' },
      { phase: '04 · Production Launch & Code Handover', targetDate: getDueDateString(30), owner: 'DevOps + Lead', deliverable: 'Live Domain + Repo + Docs' }
    ];
  }
  if (track === 'both') {
    return [
      { phase: '01 · Onboarding, Access & Kickoff Audit', targetDate: getDueDateString(3), owner: 'Account + Tech Lead', deliverable: 'All Credentials + Brand/SRS Brief' },
      { phase: '02 · Web / App Staging + Content Calendar', targetDate: getDueDateString(14), owner: 'Dev + Creative Team', deliverable: 'Staging Site + Month-1 Creatives' },
      { phase: '03 · Launch, Tracking Pixel & Ad Campaigns', targetDate: getDueDateString(21), owner: 'DevOps + Performance', deliverable: 'Live App + Active Ads + GA4' },
      { phase: '04 · Monthly Review & Growth Sprint', targetDate: getDueDateString(30), owner: 'Account Director', deliverable: 'KPI Report + Next Sprint Plan' }
    ];
  }
  return [
    { phase: '01 · Brand Audit, Onboarding & Access Setup', targetDate: getDueDateString(3), owner: 'Social Lead + Client', deliverable: 'Access Checklist + Brand Kit' },
    { phase: '02 · Content Calendar, Scripts & Creative Batch', targetDate: getDueDateString(10), owner: 'Creative Team', deliverable: 'Reels & Posts for Client Approval' },
    { phase: '03 · Publishing, Shoots & Meta/Google Ads Live', targetDate: getDueDateString(18), owner: 'Performance Team', deliverable: 'Active Campaigns & Content Feed' },
    { phase: '04 · Monthly Analytics & Optimization Review', targetDate: getDueDateString(30), owner: 'Account Manager', deliverable: 'Monthly ROI & Reach Deck' }
  ];
}

export function createDefaultOnboardingDoc(
  formType = 'service-agreement',
  profile = DEFAULT_PROFILE,
  serviceTrack = 'both',
  sharedContext = null
) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const track = serviceTrack || 'both';
  const trackMeta = getTrackMeta(track);
  const ownerBrand = (p.name || 'TESSUX DIGITAL PRIVATE LIMITED').trim();
  const ownerLogo = p.logo || '/assets/tessux-logo.jpg';
  const ownerLegal = formatOwnerLegalName(p);
  const ownerAddress = formatOwnerAddress(p);
  const ownerEmail = p.email || 'contact@tessuxdigital.com';
  const ownerPhone = p.phone || '+91 63832 58945';
  const ownerRep = p.signatoryName || 'Aditya A B';
  const ownerTitle = p.signatoryTitle || 'Founder & Director, Tessux Digital Private Limited';
  const ownerBank = formatOwnerBankLine(p);
  const ownerHolderUpi = [p.accName || ownerRep, p.upiId].filter(Boolean).join(' / ');
  const today = getTodayString();
  const validUntil = getDueDateString(15);
  const monthEnd = getDueDateString(30);
  const year = new Date().getFullYear();

  const clientName = sharedContext?.clientName || '';
  const clientAddress = sharedContext?.clientAddress || '';
  const clientEmail = sharedContext?.clientEmail || '';
  const clientContact = sharedContext?.clientContact || '';
  const clientRepName = sharedContext?.clientRepName || '';
  const agreementRef = sharedContext?.agreementRef || `TD-SA-${year}-001`;
  const quoteRef = sharedContext?.quoteRef || `TD-QT-${year}-001`;
  const sowRef = sharedContext?.sowRef || `TD-SOW-${year}-001`;

  const resolvedType = formType === 'social-access' ? 'access-handover' : formType;
  const formMeta = ONBOARDING_FORMS.find((f) => f.type === resolvedType) || ONBOARDING_FORMS[0];
  const base = {
    id: null,
    formType: formMeta.type,
    formCode: formMeta.code,
    footerLabel: formMeta.footerLabel,
    title: formMeta.title,
    subtitle: formMeta.subtitle,
    serviceTrack: track,
    ownerBrand,
    ownerLogo,
    ownerTagline: p.tagline || 'Digital Marketing • Software & Web • Mobile Apps • Events',
    themeStyle: 'navy',
    status: 'draft',
    referenceNumber: ''
  };

  switch (formMeta.type) {
    case 'service-agreement':
      return {
        ...base,
        subtitle: trackMeta.subtitle,
        referenceNumber: agreementRef,
        agencyLegalName: ownerLegal,
        agencyAddress: ownerAddress,
        agencyEmail: ownerEmail,
        clientLegalName: clientName,
        clientAddress,
        clientEmail,
        agreementRef,
        signingDate: today,
        effectiveDate: today,
        serviceStartDate: today,
        serviceEndDate: monthEnd,
        noticePeriodDays: '30',
        monthlyProjectFee: '',
        advanceAmount: '50% Advance',
        paymentDueDate: validUntil,
        acceptedQuoteRef: `${quoteRef} / ${sowRef}`,
        termsRef: 'Tessux Digital Pvt Ltd MSA v2.0',
        clause1:
          'The parties agree to the deliverables, milestones, fees and responsibilities in the signed Quotation and Scope of Work identified above. These documents form part of this agreement. Changes require written acceptance by both parties.',
        clause2:
          'Either party may end the engagement by written notice for the agreed period. Outstanding fees for work/sprints performed and authorized committed costs remain payable. Any unearned prepaid balance is reconciled under agreed terms.',
        clause3:
          'Indian law applies (jurisdiction of Coimbatore / Tamil Nadu courts). Intellectual property & source code rights transfer to the client upon full and final payment clearance unless otherwise agreed in writing.',
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: '',
        witnessName: '',
        placeOfSigning: [p.city, p.state].filter(Boolean).join(', ') || 'Coimbatore, Tamil Nadu'
      };

    case 'quotation':
      return {
        ...base,
        subtitle: `Commercial proposal — ${trackMeta.label}`,
        referenceNumber: quoteRef,
        quotationNo: quoteRef,
        issueDate: today,
        validUntil,
        preparedFor: clientName,
        preparedBy: ownerLegal,
        clientContact: clientContact || clientEmail,
        projectPeriod: `${today} to ${monthEnd}`,
        items: getQuotationItemsForTrack(track),
        discountAmount: '0',
        taxAmount: '0',
        advanceAmount: '0',
        commercialNote: trackMeta.defaultNote,
        paymentSchedule: '50% Advance on Confirmation, 50% on Milestone / Delivery',
        estimatedStartDate: today,
        acceptedSowRef: sowRef,
        quotationAcceptedOn: '',
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: ''
      };

    case 'scope-of-work':
      return {
        ...base,
        subtitle: `Deliverables, milestones & boundaries — ${trackMeta.label}`,
        referenceNumber: sowRef,
        clientBrand: clientName,
        agreementQuoteRef: `${agreementRef} / ${quoteRef}`,
        servicePeriodFrom: today,
        servicePeriodTo: monthEnd,
        monthlyFee: '',
        deliverables: getSowDeliverablesForTrack(track),
        platforms: {
          instagram: track !== 'technical',
          facebook: track !== 'technical',
          linkedin: track !== 'technical',
          gbp: track === 'marketing',
          youtube: false,
          webApp: track !== 'marketing',
          mobileApp: track === 'technical',
          apiPostgres: track !== 'marketing',
          cloudDeploy: track !== 'marketing'
        },
        revisionRounds: track === 'technical' ? '2 UAT cycles per milestone' : '2 rounds per asset',
        approvalTurnaround: '2 business days',
        shootPolicy:
          track === 'technical'
            ? 'New features outside signed SRS/wireframes are estimated as Change Requests (CR)'
            : 'Shoot hours & travel outside city limits billed at actuals with prior approval',
        rawFootagePolicy:
          track === 'technical'
            ? 'Full Git repository, database schema & build docs handed over upon final payment'
            : 'Final edited exports delivered; raw source/project files subject to buyout agreement',
        excludedServices: trackMeta.defaultNote,
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: ''
      };

    case 'advance-invoice':
      return {
        ...base,
        referenceNumber: `TD-ADV-${year}-001`,
        invoiceRef: `TD-ADV-${year}-001`,
        issueDate: today,
        dueDate: validUntil,
        supplierName: ownerLegal,
        supplierAddress: ownerAddress,
        supplierGstin: p.gstin || 'Unregistered / Exempt',
        clientName,
        clientAddress,
        clientGstin: '',
        agreementQuoteRef: `${agreementRef} / ${quoteRef}`,
        servicePeriod: `${today} to ${monthEnd}`,
        servicePackageFee: '0',
        otherAgreedCharges: '0',
        discountAmount: '0',
        applicableGst: '0',
        advancePayable: '0',
        accountHolderUpi: ownerHolderUpi,
        bankAccountIfsc: ownerBank,
        amountReceived: '',
        receivedDate: '',
        paymentMode: 'pending',
        transactionUtrRef: '',
        balanceDueDate: monthEnd,
        legalNote:
          'This is a commercial payment request unless receipt details are completed. If GST-registered, use a compliant tax invoice or receipt voucher as required.',
        issuedBy: `${ownerRep} (${ownerBrand})`,
        clientAcknowledgement: ''
      };

    case 'access-handover':
      return {
        ...base,
        referenceNumber: `TD-ACC-${year}-001`,
        subtitle: `Secure role-based permissions — ${trackMeta.label}`,
        clientBrand: clientName,
        accountOwnerAdmin: clientRepName,
        ownerEmailContact: clientContact || clientEmail,
        agencyAccessEmail: `${ownerEmail} / ${ownerPhone}`,
        assets: getAccessAssetsForTrack(track),
        partnerRoleBased: true,
        twoFactorEnabled: true,
        clientOwnsAssets: true,
        adAccountBillingOwner:
          track === 'technical'
            ? 'Client Cloud / Domain / Store Billing Account'
            : 'Client Card / Client Billing Account',
        authorizedMonthlyAdBudget: track === 'technical' ? 'N/A (Cloud billed directly)' : '',
        accessGrantedDate: today,
        accessExpiryDate: '',
        securityNotice:
          'Never share raw master banking passwords or OTPs on paper. Client retains primary administrative ownership across all domains, repositories, cloud accounts, and ad portfolios. TESSUX DIGITAL PRIVATE LIMITED uses least-privilege partner/collaborator roles only.',
        accessRestrictions: '',
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: ''
      };

    case 'kickoff-schedule':
      return {
        ...base,
        referenceNumber: `TD-KCK-${year}-001`,
        clientBrand: clientName,
        projectTitle:
          track === 'technical'
            ? 'Custom Web / Software & App Development'
            : track === 'both'
            ? 'Integrated Platform Engineering & Digital Growth'
            : 'Digital Marketing & Content Retainer',
        agreementSowRef: `${agreementRef} / ${sowRef}`,
        kickoffDate: today,
        targetGoLiveDate: monthEnd,
        agencyProjectLead: `${ownerRep} (${ownerTitle})`,
        clientSpoc: clientRepName || clientEmail,
        commChannel: 'WhatsApp Group + Email + Weekly Review Call',
        reviewCadence: 'Weekly Status Sync (Every Friday)',
        milestones: getMilestonesForTrack(track),
        clientDependencies:
          track === 'technical'
            ? 'Brand guidelines, API/payment credentials, domain DNS access & prompt UAT feedback'
            : 'Brand logo/assets, product photos, ad account billing & timely content approvals',
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: ''
      };

    case 'nda-closure':
      return {
        ...base,
        referenceNumber: `TD-NDA-${year}-001`,
        disclosingParty: clientName || 'Client Entity',
        receivingParty: ownerLegal,
        agreementRef,
        effectiveDate: today,
        confidentialityTerm: '2 Years from Effective Date',
        ipOwnershipRule: '100% Intellectual Property & Deliverables Transfer Upon Full Payment Clearance',
        ndaClause1:
          'Both parties agree to keep confidential all proprietary business data, source code, database schemas, client lists, ad performance analytics, credentials, and commercial pricing shared during the engagement.',
        ndaClause2:
          'Upon full settlement of all agreed invoices, TESSUX DIGITAL PRIVATE LIMITED assigns complete ownership of custom project deliverables, compiled assets, and scoped source code to the Client, while retaining rights to generic non-proprietary utilities.',
        finalDeliverablesConfirmed: true,
        accessRevokedOrTransferred: false,
        balanceSettled: false,
        handoverNotes: 'Git repository / Google Drive links / Final credentials checklist verified.',
        agencyRepName: `${ownerRep} (${ownerTitle})`,
        agencySignDate: today,
        clientRepName,
        clientSignDate: ''
      };

    default:
      return base;
  }
}

export function computeQuotationTotals(doc) {
  const items = doc?.items || [];
  const subtotal = items.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
  const discount = parseFloat(doc?.discountAmount) || 0;
  const tax = parseFloat(doc?.taxAmount) || 0;
  const totalPayable = Math.max(0, subtotal - discount + tax);
  const advance = parseFloat(doc?.advanceAmount) || 0;
  const balance = Math.max(0, totalPayable - advance);
  return { subtotal, discount, tax, totalPayable, advance, balance };
}

export function computeAdvanceInvoiceTotals(doc) {
  const pkg = parseFloat(doc?.servicePackageFee) || 0;
  const other = parseFloat(doc?.otherAgreedCharges) || 0;
  const disc = parseFloat(doc?.discountAmount) || 0;
  const gst = parseFloat(doc?.applicableGst) || 0;
  const totalPackage = Math.max(0, pkg + other - disc + gst);
  const advancePayable = parseFloat(doc?.advancePayable) || 0;
  const remainingBalance = Math.max(0, totalPackage - advancePayable);
  return { pkg, other, disc, gst, totalPackage, advancePayable, remainingBalance };
}
