import { DEFAULT_PROFILE, getTodayString } from './invoiceLogic.js';

export const OFFER_CATEGORIES = [
  {
    id: 'internship',
    label: 'Internship Offer Letter',
    shortLabel: 'Intern',
    heading: 'INTERNSHIP OFFER LETTER',
    refPrefix: 'TD/HR/INT',
    detailsTitle: 'INTERNSHIP DETAILS',
    conversionTitle: 'STIPEND AND FULL-TIME CONVERSION'
  },
  {
    id: 'employee',
    label: 'Full-Time Employee Offer',
    shortLabel: 'Full-Time',
    heading: 'EMPLOYMENT OFFER LETTER',
    refPrefix: 'TD/HR/EMP',
    detailsTitle: 'EMPLOYMENT DETAILS',
    conversionTitle: 'PROBATION, COMPENSATION & BENEFITS'
  },
  {
    id: 'contract',
    label: 'Part-Time / Retainer Offer',
    shortLabel: 'Part-Time',
    heading: 'ENGAGEMENT OFFER LETTER',
    refPrefix: 'TD/HR/CON',
    detailsTitle: 'ENGAGEMENT DETAILS',
    conversionTitle: 'REMUNERATION & RENEWAL TERMS'
  }
];

export const OFFER_ROLE_PRESETS = [
  {
    id: 'web-intern',
    category: 'internship',
    label: 'Web Developer Intern',
    position: 'Web Developer Intern',
    duration: '6 (Six) months',
    workingMode: 'Hybrid',
    reportingTo: 'Team Lead / Management',
    workingDays: 'Monday to Saturday (as per company schedule)',
    compensationSummary:
      'No stipend for the first 4 months. Based on performance, a stipend of Rs 5,000 per month will be provided thereafter.',
    scopeParagraph:
      'During your internship, you will work on live projects and day-to-day tasks related to website development, frontend and backend support, coding, testing, bug fixing, documentation, and related web development activities under the guidance of our team.',
    conversionTitle: 'STIPEND AND FULL-TIME CONVERSION',
    conversionParagraph:
      'For the first 4 months, no stipend will be paid. During this period, the company will monitor your performance, learning progress, attendance, ownership, and overall contribution. Based on your performance, a stipend of Rs 5,000 per month will be provided after the 4th month. After you complete 4th year of college, and based on your performance, you will be converted to a full-time employee of Tessux Digital Private Limited. The full-time annual CTC will be in the range of 2.5 LPA to 3.5 LPA, and the exact amount will vary based on performance.'
  },
  {
    id: 'dm-intern',
    category: 'internship',
    label: 'Digital Marketing Intern',
    position: 'Digital Marketing Intern',
    duration: '6 (Six) months',
    workingMode: 'Hybrid',
    reportingTo: 'Team Lead / Management',
    workingDays: 'Monday to Saturday (as per company schedule)',
    compensationSummary:
      'No stipend for the first 4 months. Based on performance, a stipend of Rs 5,000 per month will be provided thereafter.',
    scopeParagraph:
      'During your internship, you will work on live projects and day-to-day tasks related to digital marketing, social media management, content creation, SEO, lead generation, campaign tracking, Canva creatives, and related marketing activities under the guidance of our team.',
    conversionTitle: 'STIPEND AND FULL-TIME CONVERSION',
    conversionParagraph:
      'For the first 4 months, no stipend will be paid. During this period, the company will monitor your performance, learning progress, attendance, ownership, and overall contribution. Based on your performance, a stipend of Rs 5,000 per month will be provided after the 4th month. After you complete 4th year of college, and based on your performance, you will be converted to a full-time employee of Tessux Digital Private Limited. The full-time annual CTC will be in the range of 2.5 LPA to 3.5 LPA, and the exact amount will vary based on performance.'
  },
  {
    id: 'web-dm-intern',
    category: 'internship',
    label: 'Web Dev & Digital Marketing Intern',
    position: 'Web Development and Digital Marketing Intern',
    duration: '6 (Six) months',
    workingMode: 'Hybrid',
    reportingTo: 'Team Lead / Management',
    workingDays: 'Monday to Saturday (as per company schedule)',
    compensationSummary:
      'No stipend for the first 4 months. Based on performance, a stipend of Rs 5,000 per month will be provided thereafter.',
    scopeParagraph:
      'During your internship, you will work on live projects and day-to-day tasks related to website development, frontend and backend support, coding, testing, bug fixing, digital marketing, social media management, content creation, SEO, lead generation, campaign tracking, and related web development and digital marketing activities under the guidance of our team.',
    conversionTitle: 'STIPEND AND FULL-TIME CONVERSION',
    conversionParagraph:
      'For the first 4 months, no stipend will be paid. During this period, the company will monitor your performance, learning progress, attendance, ownership, and overall contribution. Based on your performance, a stipend of Rs 5,000 per month will be provided after the 4th month. After you complete 4th year of college, and based on your performance, you will be converted to a full-time employee of Tessux Digital Private Limited. The full-time annual CTC will be in the range of 2.5 LPA to 3.5 LPA, and the exact amount will vary based on performance.'
  },
  {
    id: 'swe-fulltime',
    category: 'employee',
    label: 'Full-Time Software Developer',
    position: 'Software Developer',
    duration: 'Full-Time Permanent (3 Months Probation)',
    workingMode: 'Hybrid / On-site',
    reportingTo: 'Founder & Technical Lead',
    workingDays: 'Monday to Saturday (as per company schedule)',
    compensationSummary: 'INR 3,00,000 per annum (INR 25,000/month CTC, subject to statutory deductions if applicable).',
    scopeParagraph:
      'In this role, you will design, develop, test, deploy, and maintain production web applications, REST APIs, database architectures, and client platforms alongside our engineering and product teams.',
    conversionTitle: 'PROBATION, COMPENSATION & BENEFITS',
    conversionParagraph:
      'Your initial 3 months of employment will serve as a probationary evaluation period, during which performance, code quality, delivery ownership, and team collaboration will be reviewed. Upon successful completion of probation, your employment will be confirmed with annual performance appraisals and growth-linked increments.'
  },
  {
    id: 'dm-fulltime',
    category: 'employee',
    label: 'Full-Time Digital Marketing Exec',
    position: 'Digital Marketing Executive',
    duration: 'Full-Time Permanent (3 Months Probation)',
    workingMode: 'Hybrid / On-site',
    reportingTo: 'Founder & Growth Lead',
    workingDays: 'Monday to Saturday (as per company schedule)',
    compensationSummary: 'INR 2,80,000 per annum (performance incentives & bonuses evaluated quarterly).',
    scopeParagraph:
      'In this role, you will spearhead client social media strategy, Meta/Google Ads performance campaigns, SEO execution, content calendars, analytics reporting, and client growth coordination.',
    conversionTitle: 'PROBATION, COMPENSATION & BENEFITS',
    conversionParagraph:
      'Your initial 3 months of employment will serve as a probationary evaluation period. Upon confirmation, salary revisions and performance incentives are reviewed annually based on client retention, campaign ROAS, and leadership contribution.'
  }
];

export const DEFAULT_INTERN_TERMS = [
  'No stipend will be paid for the first 4 months of the internship. During this period, your performance will be monitored.',
  'Based on performance, a stipend of Rs 5,000 per month will be provided after the 4th month.',
  'After completing 4th year of college, and based on performance, you will be converted to a full-time employee.',
  'The full-time annual CTC will be 2.5 LPA to 3.5 LPA, varying based on performance.',
  'The full-time designation and exact salary will be communicated at the time of conversion.',
  'You are expected to maintain professionalism, confidentiality, and company discipline at all times.',
  'All work, designs, code, content, and materials created during the internship shall remain the property of Tessux Digital Private Limited.',
  'You shall not disclose any confidential company, client, or project information during or after the internship.',
  'Either party may discontinue the internship with reasonable notice, subject to company policy.',
  'Upon successful completion of the internship, a certificate may be issued based on attendance and performance.'
].join('\n');

export const DEFAULT_EMPLOYEE_TERMS = [
  'You will be on probation for a period of 3 (Three) months from the date of joining, extendable based on performance review.',
  'Salary will be credited monthly in accordance with company payroll schedules and applicable statutory norms.',
  'During your employment, you will devote your full working time and professional skills to Tessux Digital Private Limited.',
  'All intellectual property, source code, designs, campaigns, and documentation produced during employment belong solely to Tessux Digital Private Limited.',
  'You shall maintain strict confidentiality regarding client accounts, credentials, pricing, and proprietary internal workflows during and after employment.',
  'Notice period after confirmation is 30 days (or 15 days during probation) from either side in writing.',
  'You are expected to uphold company code of conduct, ethical standards, and attendance schedules at all times.'
].join('\n');

export function formatOfferLongDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatOfferShortDate(isoStr) {
  if (!isoStr) return '';
  if (/^\d{2}-\d{2}-\d{4}$/.test(isoStr)) return isoStr;
  const parts = isoStr.split('-');
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return isoStr;
}

export function createBlankOfferLetter(profile = DEFAULT_PROFILE, category = 'internship', refNumber = null) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const cat = OFFER_CATEGORIES.find((c) => c.id === category) || OFFER_CATEGORIES[0];
  const preset =
    OFFER_ROLE_PRESETS.find((r) => r.category === cat.id) || OFFER_ROLE_PRESETS[0];
  const year = new Date().getFullYear();

  return {
    id: null,
    offerCategory: cat.id,
    themeStyle: 'teal',
    status: 'draft',

    companyLogo: p.logo || '/assets/tessux-logo.jpg',
    companyBrand: 'Tessux Digital',
    companySubBrand: 'Private Limited',
    companyLegalName: p.name || 'Tessux Digital Private Limited',
    companyLocation: [p.city || 'Coimbatore', p.state || 'Tamil Nadu', p.country || 'India'].filter(Boolean).join(', '),
    companyEmail: p.email || 'tessuxdigital@gmail.com',
    companyPhone: p.phone || '+91 63832 58945',
    companyWebsite: p.website || 'www.tessuxdigital.com',

    letterHeading: cat.heading,
    refNumber: refNumber || `${cat.refPrefix}/${year}/001`,
    issueDate: getTodayString(),

    candidateName: '',
    candidateQualification: '',
    candidateEmail: '',
    candidatePhone: '',
    candidateAddress: '',

    subject: `${cat.id === 'internship' ? 'Offer of Internship' : 'Offer of Employment'} – ${preset.position}`,
    salutationName: '',
    introParagraph:
      cat.id === 'internship'
        ? `We are pleased to offer you an internship opportunity with ${p.name || 'Tessux Digital Private Limited'} for the position of `
        : `We are pleased to offer you full-time employment with ${p.name || 'Tessux Digital Private Limited'} for the position of `,

    detailsTitle: cat.detailsTitle,
    position: preset.position,
    duration: preset.duration,
    workLocation: `${p.name || 'Tessux Digital Private Limited'}, ${p.city || 'Coimbatore'}, ${p.state || 'Tamil Nadu'}`,
    workingMode: preset.workingMode,
    reportingTo: preset.reportingTo,
    workingDays: preset.workingDays,
    joiningDate: getTodayString(),
    compensationSummary: preset.compensationSummary,
    scopeParagraph: preset.scopeParagraph,

    conversionTitle: preset.conversionTitle,
    conversionParagraph: preset.conversionParagraph,
    termsText: cat.id === 'internship' ? DEFAULT_INTERN_TERMS : DEFAULT_EMPLOYEE_TERMS,

    closingParagraph:
      cat.id === 'internship'
        ? 'We look forward to having you as part of the Tessux Digital team and wish you a successful internship journey.'
        : 'We are excited to welcome you to the Tessux Digital team and look forward to a mutually rewarding association.',
    warmRegardsText: 'Warm regards,',

    forCompanyLabel: `For ${p.name || 'Tessux Digital Private Limited'}`,
    signatoryName: p.signatoryName || 'Aditya A B',
    signatoryTitle: 'Management',
    candidateAcceptLabel: 'Accepted by Candidate',
    pdf: null
  };
}
