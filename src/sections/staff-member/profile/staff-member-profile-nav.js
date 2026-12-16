// ----------------------------------------------------------------------

/**
 * Staff My profile sections — same functional tabs as before (design shell only).
 * Labels/values match the working account tabs.
 */
export const STAFF_PROFILE_NAV = [
  {
    value: 'general',
    label: 'General',
    icon: 'solar:user-id-bold',
    aliases: ['personal'],
  },
  {
    value: 'professional',
    label: 'Professional',
    icon: 'solar:shield-check-bold',
    aliases: [],
  },
  {
    value: 'certificates',
    label: 'Certificates',
    icon: 'solar:diploma-bold',
    aliases: ['qualifications'],
  },
  {
    value: 'verification',
    label: 'Verification',
    icon: 'solar:user-check-rounded-bold',
    aliases: ['rtw'],
  },
  {
    value: 'changePassword',
    label: 'Change Password',
    icon: 'ic:round-vpn-key',
    aliases: ['security'],
  },
  {
    value: 'preview',
    label: 'Profile Preview',
    icon: 'solar:eye-bold',
    aliases: ['profile-preview'],
  },
];

export function resolveStaffProfileTab(requested) {
  const raw = String(requested || '').trim();
  if (!raw) return 'general';

  const direct = STAFF_PROFILE_NAV.find((item) => item.value === raw);
  if (direct) return direct.value;

  const aliased = STAFF_PROFILE_NAV.find((item) => item.aliases?.includes(raw));
  if (aliased) return aliased.value;

  // Legacy concept URLs → functional tabs
  if (raw === 'roles' || raw === 'reviews') return 'general';
  return 'general';
}

/** Persist tab in URL (same params as before). */
export function staffProfileTabToSearchParam(value) {
  if (!value || value === 'general') return null;
  if (value === 'preview') return 'preview';
  return value;
}
