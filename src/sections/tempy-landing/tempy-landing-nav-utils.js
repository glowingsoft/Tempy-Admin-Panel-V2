export { scrollToTempySection as scrollToLandingSection } from 'src/sections/tempy-home/tempy-nav-utils';

export const LANDING_SECTION_IDS = {
  howItWorks: 'how-it-works',
  safeStaffing: 'safe-staffing',
  whoItsFor: 'who-its-for',
  faqs: 'faqs',
};

export const LANDING_NAV_LINKS = [
  { label: 'How it works', hash: LANDING_SECTION_IDS.howItWorks },
  { label: 'Safe staffing', hash: LANDING_SECTION_IDS.safeStaffing },
  { label: "Who it's for", hash: LANDING_SECTION_IDS.whoItsFor },
  { label: 'FAQs', hash: LANDING_SECTION_IDS.faqs },
];
