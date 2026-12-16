import { paths } from 'src/routes/paths';

import { NAV_ICONS } from './nav-icons';

// ----------------------------------------------------------------------

export const navDataLocalAuthority = [
  {
    subheader: 'Commission',
    items: [
      { title: 'Dashboard', path: paths.dashboard.localAuthority.root, icon: NAV_ICONS.dashboard },
      {
        title: 'Book a shift',
        countKey: 'shifts',
        path: paths.dashboard.localAuthority.shifts,
        icon: NAV_ICONS.calendar,
      },
      {
        title: 'Jobs',
        path: paths.dashboard.localAuthority.jobs.created,
        icon: NAV_ICONS.job,
        deep: true,
        children: [
          { title: 'Created Jobs', path: paths.dashboard.localAuthority.jobs.created },
          { title: 'Job Bids', countKey: 'jobBids', path: paths.dashboard.localAuthority.jobs.bids },
        ],
      },
      { title: 'Staff', path: paths.dashboard.localAuthority.staff, icon: NAV_ICONS.user },
      {
        title: 'Locations',
        path: paths.dashboard.localAuthority.branches,
        icon: NAV_ICONS.branches,
        deep: true,
      },
    ],
  },
  {
    subheader: 'Providers',
    items: [
      {
        title: 'Compliance',
        path: paths.dashboard.localAuthority.compliance,
        icon: NAV_ICONS.lock,
      },
      {
        title: 'Agreed rates',
        path: paths.dashboard.localAuthority.agreedRates,
        icon: NAV_ICONS.jobTypes,
      },
      {
        title: 'Contracts',
        path: paths.dashboard.localAuthority.contracts,
        icon: NAV_ICONS.contract,
      },
    ],
  },
  {
    subheader: 'Money and reports',
    items: [
      {
        title: 'Messages',
        countKey: 'chat',
        path: paths.dashboard.localAuthority.messages,
        icon: NAV_ICONS.chat,
      },
      {
        title: 'Payments',
        path: paths.dashboard.localAuthority.payments,
        icon: NAV_ICONS.banking,
      },
    ],
  },
  {
    subheader: 'Account',
    items: [
      {
        title: 'Help & support',
        path: paths.dashboard.localAuthority.faqs,
        icon: NAV_ICONS.faqs,
        deep: true,
        children: [
          { title: 'FAQs', path: paths.dashboard.localAuthority.faqs },
          { title: 'Support', path: paths.dashboard.localAuthority.support },
          { title: 'Terms and Conditions', path: paths.dashboard.localAuthority.terms },
          { title: 'About Us', path: paths.dashboard.localAuthority.aboutUs },
          { title: 'Privacy Policy', path: paths.dashboard.localAuthority.privacyPolicy },
          { title: 'Contact Us', path: paths.dashboard.localAuthority.contactUs },
        ],
      },
    ],
  },
];
