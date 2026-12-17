import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

import { useTabs } from 'src/hooks/use-tabs';

import { resolveDashboardRole } from 'src/auth/utils/role-module-redirect';

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';

import { useGetUserByIdQuery } from 'src/store/Reducer/users-api';
import { resolveProfileAssetUrl } from 'src/store/Reducer/upload-api';

import { downloadProfileSheetById } from 'src/sections/staff/download-staff-profile-pdf';

import { AccountGeneral } from '../account-general';
import { AccountChangePassword } from '../account-change-password';
import {
  getProfileUserId,
  isBlueTickActive,
  mapUserProfileFromApi,
} from '../account-profile-utils';
import {
  ACCOUNT_PROFILE_NAV,
  getAccountProfileBannerMeta,
  getAccountProfileHeaderMeta,
} from '../account-profile-shell-meta';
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


const STAFF_SAVEABLE = new Set([
  'general',
  'professional',
  'certificates',
  'verification',
  'changePassword',
]);

const ORG_SAVEABLE = new Set(['general', 'jobTypes', 'changePassword']);


function useAccountProfileIdentity(user) {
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
    user?.basicInfo?.name ||
    '';

  const photoURL =
    resolveProfileAssetUrl(
      mappedProfile?.photoURL ||
        apiProfile?.photoURL ||
        apiProfile?.avatarUrl ||
        apiProfile?.avatar ||
        user?.photoURL ||
        user?.profileIcon ||
        user?.basicInfo?.profileIcon
    ) || '';

  const pdfUrl =
    mappedProfile?.pdfUrl ||
    apiProfile?.pdfUrl ||
    apiProfile?.raw?.pdfUrl ||
    user?.pdfUrl ||
    '';

  const blueTickActive = isBlueTickActive(mappedProfile || apiProfile || user);

  return { apiProfile, mappedProfile, displayName, photoURL, pdfUrl, blueTickActive };
}

function useProfileSaveClick(contentRef) {
  return useCallback(() => {
    const root = contentRef.current;
    if (!root) return;

    const submitBtn =
      root.querySelector('button[type="submit"]') ||
      [...root.querySelectorAll('button')].find((btn) =>
        /save (changes|personal details|professional profile|certificates|password|job types)|^save$/i.test(
          (btn.textContent || '').trim()
        )
      );

    if (submitBtn && !submitBtn.disabled) {
      submitBtn.click();
      return;
    }

    toast.info('Open an editable section to save your changes.');
  }, [contentRef]);
}


function StaffAccountView({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = resolveStaffProfileTab(requestedTab);
  const contentRef = useRef(null);
  const { apiProfile, mappedProfile, displayName, photoURL, pdfUrl, blueTickActive } =
    useAccountProfileIdentity(user);
  const handleSave = useProfileSaveClick(contentRef);
  const bannerMeta = getAccountProfileBannerMeta('nurse');
  const headerMeta = getAccountProfileHeaderMeta('nurse');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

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

  const nurseUserId =
    getProfileUserId(user) ||
    getProfileUserId(mappedProfile) ||
    getProfileUserId(apiProfile) ||
    '';

  const handleDownloadPdf = useCallback(async () => {
    // Nurse / staff member: use own userId for profile-sheet PDF
    if (!nurseUserId) {
      toast.error('Could not resolve your user id for the profile PDF.');
      return;
    }
    if (downloadingPdf) return;

    setDownloadingPdf(true);
    try {
      await downloadProfileSheetById(nurseUserId, { name: displayName });
      toast.success('PDF downloaded');
    } catch (error) {
      toast.error(error?.message || 'Could not download PDF');
    } finally {
      setDownloadingPdf(false);
    }
  }, [displayName, downloadingPdf, nurseUserId]);

  return (
    <DashboardContent maxWidth="xl">
      <StaffMemberProfileShell
        activeTab={activeTab}
        onTabChange={setTab}
        onPreview={() => setTab('preview')}
        onDownloadPdf={handleDownloadPdf}
        downloadingPdf={downloadingPdf}
        onSave={handleSave}
        canSave={STAFF_SAVEABLE.has(activeTab)}
        showPreview
        showDownloadPdf={activeTab === 'preview'}
        header={headerMeta}
        banner={{
          name: displayName,
          photoURL,
          blueTickActive,
          ...bannerMeta,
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
              pdfUrl={pdfUrl}
            />
          )}
        </Box>
      </StaffMemberProfileShell>
    </DashboardContent>
  );
}


function OrganisationAccountView({ user, dashboardRole, supplierProfile }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const contentRef = useRef(null);
  const { displayName, photoURL, blueTickActive } = useAccountProfileIdentity(user);
  const handleSave = useProfileSaveClick(contentRef);
  const bannerMeta = getAccountProfileBannerMeta(dashboardRole);
  const headerMeta = getAccountProfileHeaderMeta(dashboardRole);

  const navItems = useMemo(
    () => [
      ACCOUNT_PROFILE_NAV.general,
      ...(supplierProfile ? [ACCOUNT_PROFILE_NAV.jobTypes] : []),
      ACCOUNT_PROFILE_NAV.changePassword,
    ],
    [supplierProfile]
  );

  const tabs = useTabs(
    navItems.some((tab) => tab.value === requestedTab) ? requestedTab : 'general'
  );

  useEffect(() => {
    if (!requestedTab || tabs.value === requestedTab) return;
    if (navItems.some((tab) => tab.value === requestedTab)) {
      tabs.setValue(requestedTab);
    }
  }, [requestedTab, navItems]);

  const activeTab = navItems.some((tab) => tab.value === tabs.value) ? tabs.value : 'general';

  const setTab = useCallback(
    (nextValue) => {
      tabs.setValue(nextValue);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!nextValue || nextValue === 'general') next.delete('tab');
          else next.set('tab', nextValue);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams, tabs]
  );

  return (
    <DashboardContent maxWidth="xl">
      <StaffMemberProfileShell
        activeTab={activeTab}
        onTabChange={setTab}
        onSave={handleSave}
        canSave={ORG_SAVEABLE.has(activeTab)}
        showPreview={false}
        navItems={navItems}
        header={headerMeta}
        banner={{
          name: displayName,
          photoURL,
          blueTickActive,
          ...bannerMeta,
        }}
      >
        <Box ref={contentRef}>
          {activeTab === 'general' && <AccountGeneral />}
          {activeTab === ACCOUNT_PROFILE_NAV.jobTypes.value && supplierProfile ? (
            <SupplierJobRolesForm role={dashboardRole} />
          ) : null}
          {activeTab === 'changePassword' && <AccountChangePassword />}
        </Box>
      </StaffMemberProfileShell>
    </DashboardContent>
  );
}


export function AccountView() {
  const { user } = useSelector((state) => state.user);
  const staffProfile = isStaffMemberAccount(user);
  const dashboardRole = resolveDashboardRole(user);
  const supplierProfile = isSupplierRole(dashboardRole);

  if (staffProfile) {
    return <StaffAccountView user={user} />;
  }

  return (
    <OrganisationAccountView
      user={user}
      dashboardRole={dashboardRole}
      supplierProfile={supplierProfile}
    />
  );
}
