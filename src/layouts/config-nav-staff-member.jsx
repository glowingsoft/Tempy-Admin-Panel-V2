import { paths } from 'src/routes/paths';

import { NAV_ICONS } from './nav-icons';

export const navDataStaffMember = [
  {
    subheader: 'My workspace',
    items: [
      { title: 'Dashboard', path: paths.dashboard.staffMember.root, icon: NAV_ICONS.dashboard },
      {
        title: 'Find shifts',
        countKey: 'jobs',
        path: paths.dashboard.staffMember.jobs,
        icon: NAV_ICONS.job,
      },
      {
        title: 'My shifts',
        countKey: 'shifts',
        path: paths.dashboard.staffMember.shifts,
        icon: NAV_ICONS.calendar,
      },
      {
        title: 'Messages',
        countKey: 'chat',
        path: paths.dashboard.staffMember.messages,
        icon: NAV_ICONS.chat,
      },
      { title: 'Payments', path: paths.dashboard.staffMember.payments, icon: NAV_ICONS.banking },
      {
        title: 'My bids',
        countKey: 'bids',
        path: paths.dashboard.staffMember.bids,
        icon: NAV_ICONS.order,
      },
      {
        title: 'Agreed rates',
        countKey: 'agreedRates',
        path: paths.dashboard.staffMember.agreedRates,
        icon: NAV_ICONS.contract,
      },
      {
        title: 'Hiring and Onboarding',
        countKey: 'permanentHires',
        path: paths.dashboard.staffMember.permanentHires,
        icon: NAV_ICONS.user,
      },
      {
        title: 'Reviews',
        countKey: 'reviews',
        path: paths.dashboard.staffMember.reviews,
        icon: NAV_ICONS.star,
      },
      { title: 'Earnings', path: paths.dashboard.staffMember.earnings, icon: NAV_ICONS.analytics },
    ],
  },
  {
    subheader: 'My account',
    items: [
      {
        title: 'My profile',
        path: paths.dashboard.user.account,
        icon: NAV_ICONS.profile,
      },
      {
        title: 'Verification',
        path: paths.dashboard.staffMember.verification,
        icon: NAV_ICONS.verification,
      },
      {
        title: 'Help & support',
        path: paths.dashboard.staffMember.faqs,
        icon: NAV_ICONS.faqs,
        deep: true,
        children: [
          { title: 'FAQs', path: paths.dashboard.staffMember.faqs },
          { title: 'Support', path: paths.dashboard.staffMember.support },
          { title: 'Terms and Conditions', path: paths.dashboard.staffMember.terms },
          { title: 'About Us', path: paths.dashboard.staffMember.aboutUs },
          { title: 'Privacy Policy', path: paths.dashboard.staffMember.privacyPolicy },
          { title: 'Contact Us', path: paths.dashboard.staffMember.contactUs },
        ],
      },
    ],
  },
];
