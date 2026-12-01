import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';

export const LANDING_HERO_IMAGE = `${CONFIG.site.basePath}/assets/images/faqs/${encodeURIComponent('tempy-hero (1).webp')}`;

export const HERO_CONTENT = {
  eyebrow: 'A clearer way to find care cover',
  titleLead: 'Find the right care.',
  titleAccent: 'Compare bids, choose with confidence.',
  description:
    'Whether you need staff for a care setting or support at home, post your requirements and compare bids from relevant agencies, home care providers and independent professionals. Review rates, experience, feedback and verified credentials in one place.',
  notes: [
    { icon: 'solar:scale-bold', label: 'Compare options, not just response times' },
    { icon: 'solar:user-check-rounded-bold', label: 'You choose who covers the shift' },
  ],
  bids: [
    {
      avatar: `${CONFIG.site.basePath}/assets/images/landing/avatar-agency.svg`,
      label: 'Agency bid',
      chip: 'Rate · profile',
    },
    {
      avatar: `${CONFIG.site.basePath}/assets/images/landing/avatar-professional.svg`,
      label: 'Professional bid',
      chip: 'Reviews · checks',
    },
  ],
  bidsFootnote: 'Illustrative example. Bids and availability vary by shift.',
};

export const HIGHLIGHTS = [
  {
    icon: 'solar:users-group-rounded-linear',
    title: 'More choice for every shift',
    description: 'Invite competing bids from agencies and independent professionals in one place.',
  },
  {
    icon: 'solar:star-linear',
    title: 'Choose on quality and fit',
    description: 'Review relevant experience, qualifications, ratings and rates before deciding.',
  },
  {
    icon: 'solar:shield-check-linear',
    title: 'Compliance built into the process',
    description: 'Credential and shift-rule checks help prevent ineligible bookings.',
  },
];

export const STEPS = [
  {
    icon: 'solar:calendar-add-linear',
    title: 'Post the shift once',
    description:
      'Share the role, dates, location and requirements with the relevant staffing network.',
  },
  {
    icon: 'solar:chat-square-like-linear',
    title: 'Receive bids',
    description:
      "Agencies and eligible independent professionals can respond with rates and relevant details. Professionals may work through an agency, directly with a customer as self-employed, or under Tempy's banner, depending on the preferred arrangement.",
  },
  {
    icon: 'solar:star-linear',
    title: 'Compare and choose',
    description:
      'Assess each bid by rate, profile, experience, reviews and relevant compliance information. You stay in control.',
  },
  {
    icon: 'solar:clock-circle-linear',
    title: 'Manage the booking',
    description:
      'Keep shift details, communication and attendance information together in your workflow.',
  },
];

export const FLEXIBILITY = [
  {
    icon: 'solar:calendar-linear',
    title: 'Post multiple shifts',
    description:
      'Create several shift requests at once, rather than repeating the same steps one by one.',
    tag: 'Available',
    highlighted: true,
  },
  {
    icon: 'solar:checklist-minimalistic-linear',
    title: 'Choose how bookings are made',
    description:
      'Agree rates with an agency or professional, then choose to auto-book within those terms or review available staff and select each person yourself.',
  },
  {
    icon: 'solar:verified-check-linear',
    title: 'Verified attendance and timesheets',
    description:
      'No more lost, unconfirmed or unsigned timesheets. Electronic timesheets are verified and time-stamped, with attendance linked to the worker’s profile. The person agreed for the shift must be the one who attends; an agency that sends someone else is marked down.',
  },
  {
    icon: 'solar:case-round-linear',
    title: 'Temp-to-perm pathway',
    description:
      'Where both sides agree, a temporary placement could lead to a permanent role after a defined period. Make requirements and current status easy to review when comparing bids. The standard period is 12 weeks and can be adjusted by agreement.',
  },
];

export const FLEXIBILITY_FOOTNOTE =
  'Agreed rate and booking options depend on the terms set between the provider and staffing partner. Any temp-to-perm arrangement must comply with applicable employment law.';

export const SAFEGUARDS_CONTENT = {
  eyebrow: 'Checks that support safe staffing',
  title: 'Clearer safeguards, before a shift is confirmed.',
  description:
    'Tempy builds key compliance checks into the staffing workflow. This helps providers see relevant verification status and prevents bookings that fail required checks or platform rules.',
  notice:
    "Verification and scheduling checks support safer staffing, but do not replace a provider's own recruitment, suitability, supervision or safeguarding responsibilities. Compliance requirements depend on each person's circumstances and applicable rules.",
};

export const SAFEGUARDS = [
  {
    icon: 'solar:document-text-linear',
    title: 'Right to work checks',
    description:
      'The platform blocks shift acceptance if the required right-to-work status is missing or if the shift would take the worker over their permitted right-to-work hours.',
  },
  {
    icon: 'solar:shield-user-linear',
    title: 'DBS and identity checks',
    description:
      'Required DBS and identity information is checked as part of verification. Make requirements and current status easy to review when comparing bids.',
  },
  {
    icon: 'solar:diploma-linear',
    title: 'Training and qualifications',
    description:
      'Verified training and qualification details help you assess whether a professional matches the needs of the role.',
  },
  {
    icon: 'solar:moon-sleep-linear',
    title: 'Rest-aware shift checks',
    description:
      'The platform blocks back-to-back bookings where a night shift is followed by a day shift, helping protect time for rest between shifts.',
  },
  {
    icon: 'solar:danger-triangle-linear',
    title: 'Concerns are taken seriously',
    description:
      'If a concern or complaint is raised, the worker is blocked from accepting shifts while the matter is reviewed and until it is resolved. This precaution does not, by itself, mean that a complaint has been upheld.',
    wide: true,
  },
];

export const QUALITY_CONTENT = {
  eyebrow: 'More than a rate comparison',
  title: 'Choose for quality, not just price.',
  description:
    'A low rate alone does not tell you whether someone is right for a shift. Tempy helps bring relevant profile details and reviews alongside each offer, so your team can weigh experience, qualifications, suitability and cost before confirming cover.',
  bullets: [
    { icon: 'solar:transfer-horizontal-bold', label: 'Compare bids side by side and make the final selection.' },
    { icon: 'solar:medal-ribbons-star-bold', label: 'Build confidence through reviews and relevant work history.' },
    { icon: 'solar:shield-check-bold', label: 'Keep compliance information part of the decision.' },
  ],
  cards: [
    {
      icon: 'solar:star-linear',
      title: 'Reviews with context',
      description:
        'Use feedback and relevant history as part of a wider assessment, alongside credentials and role fit.',
    },
    {
      icon: 'solar:graph-up-linear',
      title: 'Quality made visible',
      description:
        'Give reliable, well-qualified professionals a clearer way to demonstrate their experience.',
    },
  ],
};

export const AUDIENCES_CONTENT = {
  eyebrow: 'One marketplace, clear paths',
  title: 'Care and staffing, connected.',
  subtitle:
    'The same compare-and-choose marketplace supports care organisations, home care providers, professionals and people looking for care at home.',
};

export const AUDIENCES = [
  {
    icon: 'solar:buildings-2-linear',
    title: 'Care homes, clinics & hospitals',
    description:
      'Post one or more staffing shifts, compare bids from agencies and professionals, and choose cover that fits your setting and requirements.',
    linkLabel: 'Find staff',
  },
  {
    icon: 'solar:heart-linear',
    title: 'Home care providers',
    description:
      'Connect with people seeking care at home, respond to their requirements and present the services and support you can provide.',
    linkLabel: 'Join as a home care provider',
  },
  {
    icon: 'solar:user-heart-linear',
    title: 'People seeking home care',
    description:
      'Share the care you are looking for, compare responses from home care providers and review details before choosing the support that suits you.',
    linkLabel: 'Find home care',
  },
  {
    icon: 'solar:case-minimalistic-linear',
    title: 'Staffing agencies',
    description:
      'See relevant shift opportunities, submit bids and manage staffing activity in a care-focused marketplace.',
    linkLabel: 'Join as an agency',
  },
  {
    icon: 'solar:stethoscope-linear',
    title: 'Care professionals',
    description:
      'Set your availability, find local opportunities and bid on shifts suited to your skills and credentials.',
    linkLabel: 'Find shifts',
  },
];

export const WORK_ROUTES = {
  eyebrow: 'Different ways to work together',
  title: 'Choose the route that suits the customer and professional.',
  description:
    "Tempy brings the options together. It does not mean every booking removes an agency. The working arrangement can be through an agency, directly with a self-employed professional, or under Tempy's banner when the worker or customer prefers.",
  options: [
    {
      title: 'Through an agency',
      description: 'Compare agency bids and staffing services for the shift or care requirement.',
    },
    {
      title: 'Direct and self-employed',
      description: 'Where both sides prefer, work directly with an independent professional.',
    },
    {
      title: "Under Tempy's banner",
      description: 'An alternative arrangement for professionals or customers who prefer it.',
    },
  ],
};

export const WORKFLOW_CONTENT = {
  eyebrow: 'The staffing workflow, together',
  title: 'From shift request to reviewed timesheet.',
  description:
    'Keep bids, confirmations, communications, attendance records and timesheet approvals in one place, helping teams stay organised from start to finish.',
  tiles: [
    { icon: 'solar:calendar-linear', label: 'Shifts' },
    { icon: 'solar:tag-price-linear', label: 'Bids' },
    { icon: 'solar:clock-circle-linear', label: 'Attendance' },
    { icon: 'solar:document-text-linear', label: 'Timesheets' },
  ],
};

export const FAQS_CONTENT = {
  eyebrow: 'Good to know',
  title: 'Questions about safe staffing?',
  description: 'A few quick answers about bidding, verification and shift safeguards.',
  linkLabel: 'Visit all FAQs',
  items: [
    {
      question: 'How does bidding work?',
      answer:
        'You post a shift or care requirement once. Relevant agencies and eligible professionals respond with their rate and details, and you compare the bids side by side before choosing who covers it.',
    },
    {
      question: 'What checks are included?',
      answer:
        'Verification covers right-to-work status, DBS and identity information, and training and qualification details. Shift rules such as rest-aware checks are applied before a booking is confirmed.',
    },
    {
      question: "Can a worker accept a shift if their right-to-work hours would be exceeded?",
      answer:
        'No. The platform blocks shift acceptance if the required right-to-work status is missing or if the shift would take the worker over their permitted hours.',
    },
    {
      question: 'What happens if someone raises a concern?',
      answer:
        'The worker is blocked from accepting shifts while the concern is reviewed and until it is resolved. This is a precaution and does not, by itself, mean the complaint has been upheld.',
    },
    {
      question: 'Does Tempy prevent back-to-back shifts?',
      answer:
        'Yes. Bookings where a night shift is followed directly by a day shift are blocked, helping protect time for rest between shifts.',
    },
  ],
};

export const CTA_CONTENT = {
  eyebrow: 'Make your next shift easier to fill',
  title: 'Post your care needs. Compare bids. Choose with confidence.',
  description: 'Bring staffing options into one place and make an informed choice for your care setting.',
  buttonLabel: 'Get started',
};

export const FOOTER_CONTENT = {
  blurb:
    'A care staffing marketplace built to bring shift requests, bids and verified professionals together.',
  account: [
    { label: 'Create an account', href: paths.auth.jwt.signUp },
    { label: 'Sign in', href: paths.auth.jwt.signIn },
    { label: 'About Tempy', href: paths.about },
  ],
  legal: [
    { label: 'Privacy policy', href: paths.privacy },
    { label: 'Terms of service', href: paths.terms },
    { label: 'FAQs', href: paths.faqs },
  ],
  legalNote: 'For support, use the contact details listed in your Tempy account.',
};
