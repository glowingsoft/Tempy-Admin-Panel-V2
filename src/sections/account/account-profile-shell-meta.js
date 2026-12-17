import { STAFF_PAGE_EYEBROW } from 'src/layouts/staff-page-eyebrows';


const ROLE_BANNER = {
  nurse: {
    subtitle: 'Individual worker · Profile visibility managed by you',
    statusLabel: 'Manage details and checks below',
    chips: [
      { label: 'Profile details', variant: 'filled' },
      { label: 'Checks kept private', variant: 'outlined' },
    ],
  },
  careHome: {
    subtitle: 'Care home · Account and location details',
    statusLabel: 'Keep organisation details up to date',
    chips: [
      { label: 'Organisation details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
  agency: {
    subtitle: 'Agency · Account and location details',
    statusLabel: 'Keep agency details up to date',
    chips: [
      { label: 'Agency details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
  hospital: {
    subtitle: 'Hospital / NHS · Account and location details',
    statusLabel: 'Keep organisation details up to date',
    chips: [
      { label: 'Organisation details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
  localAuthority: {
    subtitle: 'Local authority · Account and location details',
    statusLabel: 'Keep organisation details up to date',
    chips: [
      { label: 'Organisation details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
  homeCareCompany: {
    subtitle: 'Home care company · Account and location details',
    statusLabel: 'Keep company details up to date',
    chips: [
      { label: 'Company details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
  user: {
    subtitle: 'Individual home care · Account and location details',
    statusLabel: 'Keep your details up to date',
    chips: [
      { label: 'Account details', variant: 'filled' },
      { label: 'Private to Tempy', variant: 'outlined' },
    ],
  },
};

const DEFAULT_BANNER = {
  subtitle: 'Your Tempy account',
  statusLabel: 'Manage account details below',
  chips: [
    { label: 'Account details', variant: 'filled' },
    { label: 'Private to Tempy', variant: 'outlined' },
  ],
};

export function getAccountProfileBannerMeta(dashboardRole) {
  return ROLE_BANNER[dashboardRole] || DEFAULT_BANNER;
}

export function getAccountProfileHeaderMeta(dashboardRole) {
  if (dashboardRole === 'nurse') {
    return {
      eyebrow: STAFF_PAGE_EYEBROW.profile,
      title: 'My profile',
      description: 'Keep your details current and show care homes the experience and roles you bring.',
    };
  }

  return {
    eyebrow: 'Your account',
    title: 'My profile',
    description: 'Keep your account, contact and location details up to date.',
  };
}

export const ACCOUNT_PROFILE_NAV = {
  general: {
    value: 'general',
    label: 'General',
    icon: 'solar:user-id-bold',
  },
  jobTypes: {
    value: 'jobTypes',
    label: 'My job types',
    icon: 'solar:case-round-bold',
  },
  changePassword: {
    value: 'changePassword',
    label: 'Change Password',
    icon: 'ic:round-vpn-key',
  },
};
