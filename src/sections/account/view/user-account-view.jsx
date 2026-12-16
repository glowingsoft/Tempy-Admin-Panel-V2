import { useCallback, useEffect, useMemo, useRef } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { useTabs } from 'src/hooks/use-tabs';

import { getDashboardRootPath } from 'src/auth/utils/dashboard-path-utils';
import { resolveDashboardRole } from 'src/auth/utils/role-module-redirect';

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { useGetUserByIdQuery } from 'src/store/Reducer/users-api';

import { AccountGeneral } from '../account-general';
import { AccountChangePassword } from '../account-change-password';
import { getProfileUserId, mapUserProfileFromApi } from '../account-profile-utils';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';
import { StaffMemberProfessionalForm } from 'src/sections/staff-member/profile/staff-member-professional-form';
import { StaffMemberCertificatesForm } from 'src/sections/staff-member/profile/staff-member-certificates-form';
import { StaffMemberVerificationForm } from 'src/sections/staff-member/profile/staff-member-verification-form';
import { StaffMemberProfileShell } from 'src/sections/staff-member/profile/staff-member-profile-shell';
import { StaffMemberProfilePreview } from 'src/sections/staff-member/profile/staff-member-profile-preview';
import {
  resolveStaffProfileTab,
  staffProfileTabToSearchParam,
} from 'src/sections/staff-member/profile/staff-member-profile-nav';
import { isSupplierRole } from 'src/sections/job-roles/supplier-job-roles-utils';
import { SupplierJobRolesForm } from 'src/sections/job-roles/supplier-job-roles-form';
import { resolveProfileAssetUrl } from 'src/store/Reducer/upload-api';

// ----------------------------------------------------------------------

const BASE_TABS = [
  { value: 'general', label: 'General', icon: <Iconify icon="solar:user-id-bold" width={24} /> },
  {
    value: 'changePassword',
    label: 'Change Password',
    icon: <Iconify icon="ic:round-vpn-key" width={24} />,
  },
];

const JOB_TYPES_TAB = {
  value: 'jobTypes',
  label: 'My job types',
  icon: <Iconify icon="solar:case-round-bold" width={24} />,
};

const DEEP_LINK_TABS = ['certificates', 'professional', 'verification', JOB_TYPES_TAB.value];

const STAFF_SAVEABLE = new Set([
  'general',
  'professional',
  'certificates',
  'verification',
  'changePassword',
]);

// ----------------------------------------------------------------------

function StaffAccountView({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = resolveStaffProfileTab(requestedTab);
  const contentRef = useRef(null);

  const userId = getProfileUserId(user);
  const { data: apiProfile } = useGetUserByIdQuery(userId, { skip: !userId });

  const mappedProfile = useMemo(
    () => (apiProfile ? mapUserProfileFromApi(apiProfile) : null),
    [apiProfile]
  );

  const displayName =
    mappedProfile?.displayName ||
    mappedProfile?.name ||
    apiProfile?.displayName ||
    apiProfile?.name ||
    [apiProfile?.firstName, apiProfile?.lastName].filter(Boolean).join(' ') ||
    user?.displayName ||
    user?.name ||
    '';

  const photoURL =
    resolveProfileAssetUrl(
      mappedProfile?.photoURL ||
        apiProfile?.photoURL ||
        apiProfile?.avatarUrl ||
        apiProfile?.avatar ||
        user?.photoURL ||
        user?.profileIcon
    ) || '';

  const setTab = useCallback(
    (nextValue) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const param = staffProfileTabToSearchParam(nextValue);
          if (!param) next.delete('tab');
          else next.set('tab', param);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handlePreview = useCallback(() => setTab('preview'), [setTab]);

  const handleSave = useCallback(() => {
    const root = contentRef.current;
    if (!root) return;

    const submitBtn =
      root.querySelector('button[type="submit"]') ||
      [...root.querySelectorAll('button')].find((btn) =>
        /save (changes|personal details|professional profile|certificates|password)|^save$/i.test(
          (btn.textContent || '').trim()
        )
      );

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return;
    }

    toast.info('Open an editable section to save your changes.');
  }, []);

  return (
    <DashboardContent maxWidth="xl">
      <StaffMemberProfileShell
        activeTab={activeTab}
        onTabChange={setTab}
        onPreview={handlePreview}
        onSave={handleSave}
        canSave={STAFF_SAVEABLE.has(activeTab)}
        banner={{
          name: displayName,
          photoURL,
          subtitle: 'Individual worker · Profile visibility managed by you',
          statusLabel: 'Manage details and checks below',
        }}
      >
        <Box ref={contentRef}>
          {activeTab === 'general' && <AccountGeneral />}
          {activeTab === 'professional' && <StaffMemberProfessionalForm />}
          {activeTab === 'certificates' && <StaffMemberCertificatesForm />}
          {activeTab === 'verification' && <StaffMemberVerificationForm />}
          {activeTab === 'changePassword' && <AccountChangePassword />}
          {activeTab === 'preview' && (
            <StaffMemberProfilePreview
              name={displayName}
              photoURL={photoURL}
              profile={mappedProfile || apiProfile}
              user={user}
            />
          )}
        </Box>
      </StaffMemberProfileShell>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

export function AccountView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const tabs = useTabs(DEEP_LINK_TABS.includes(requestedTab) ? requestedTab : 'general');
  const { user } = useSelector((state) => state.user);
  const staffProfile = isStaffMemberAccount(user);
  const dashboardRole = resolveDashboardRole(user);
  const supplierProfile = isSupplierRole(dashboardRole);

  const tabItems = useMemo(
    () => [
      ...BASE_TABS.slice(0, 1),
      ...(supplierProfile ? [JOB_TYPES_TAB] : []),
      ...BASE_TABS.slice(1),
    ],
    [supplierProfile]
  );

  useEffect(() => {
    if (staffProfile) return;
    if (!requestedTab || tabs.value === requestedTab) return;
    if (tabItems.some((tab) => tab.value === requestedTab)) {
      tabs.setValue(requestedTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedTab, staffProfile, tabItems]);

  const handleTabChange = useCallback(
    (_event, newValue) => {
      tabs.setValue(newValue);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!newValue || newValue === 'general') next.delete('tab');
          else next.set('tab', newValue);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams, tabs]
  );

  if (staffProfile) {
    return <StaffAccountView user={user} />;
  }

  const activeTab = tabItems.some((tab) => tab.value === tabs.value) ? tabs.value : 'general';
  const dashboardHref = getDashboardRootPath(
    user?.permission,
    user?.accountState?.accountType || user?.accountType
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Profile"
        links={[
          { name: 'Dashboard', href: dashboardHref || paths.dashboard.root },
          { name: 'Profile' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: { xs: 3, md: 5 } }}>
        {tabItems.map((tab) => (
          <Tab key={tab.value} label={tab.label} icon={tab.icon} value={tab.value} />
        ))}
      </Tabs>

      {activeTab === 'general' && <AccountGeneral />}

      {activeTab === JOB_TYPES_TAB.value && supplierProfile && (
        <SupplierJobRolesForm role={dashboardRole} />
      )}

      {activeTab === 'changePassword' && <AccountChangePassword />}
    </DashboardContent>
  );
}
