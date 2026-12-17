import { useMemo } from 'react';

import Box from '@mui/material/Box';

import {
  getProfileUserId,
  isBlueTickActive,
} from 'src/sections/account/account-profile-utils';
import { getStaffSpecialtyLabel } from 'src/_mock/_staff';
import { StaffProfilePreviewSheet } from 'src/sections/staff/staff-profile-preview-sheet';
import { mapStaffToProfilePreview } from 'src/sections/staff/staff-profile-preview-map';

import { StaffProfileSectionHeader } from './staff-profile-section-chrome';

// ----------------------------------------------------------------------

function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function pickText(...values) {
  for (const value of values) {
    if (value == null) continue;
    if (typeof value === 'string') {
      const text = value.trim();
      if (text) return text;
    }
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return '';
}

function formatPhoneValue(phone) {
  if (!phone) return '';
  if (typeof phone === 'string') return phone.trim();
  if (typeof phone === 'object') {
    return `${phone.code || ''}${phone.number || ''}`.trim();
  }
  return '';
}

function specialtyFromSource(source = {}) {
  const values = []
    .concat(source.specialities, source.specialties, source.speciality, source.specialty)
    .flat()
    .filter(Boolean);
  const labels = values
    .map((value) => {
      if (typeof value === 'object') {
        return pickText(value.label, value.title, value.name, getStaffSpecialtyLabel(value.value || value.id));
      }
      return getStaffSpecialtyLabel(value) || String(value);
    })
    .filter(Boolean);
  return labels[0] || '';
}

/**
 * Shape nurse self-profile (GET /users/:id) like supplier staff detail
 * so mapStaffToProfilePreview can read details.roleBand / details.agency.
 */
function buildNursePreviewStaff({ profile, user, name, photoURL }) {
  const mapped = asObject(profile);
  const raw = asObject(mapped.raw || profile);
  const data = asObject(raw.data || raw);
  const basic = asObject(data.basicInfo || mapped.basicInfo || user?.basicInfo || raw.basicInfo);
  const details = asObject(
    data.details ||
      mapped.details ||
      raw.details ||
      data.profileDetails ||
      mapped.profileDetails
  );
  const staffDetails = asObject(data.staffDetails || raw.staffDetails);

  const roleBand = pickText(
    details.roleBand,
    details.role_band,
    details.jobTitle,
    details.roleTitle,
    staffDetails.roleBand,
    mapped.roleBand,
    raw.roleBand,
    specialtyFromSource(details),
    specialtyFromSource(staffDetails),
    specialtyFromSource(data),
    specialtyFromSource(mapped),
    specialtyFromSource(raw),
    specialtyFromSource(user)
  );

  const agency = pickText(
    details.agency,
    details.agencyName,
    details.companyName,
    details.organisationName,
    details.organizationName,
    staffDetails.agency,
    mapped.agencyName,
    mapped.companyName,
    raw.agencyName,
    raw.companyName,
    user?.agencyName,
    user?.companyName
  );

  const fullName = pickText(
    name,
    details.fullName,
    mapped.displayName,
    mapped.name,
    basic.name,
    user?.displayName,
    user?.name
  );

  return {
    name: fullName,
    email: pickText(details.email, mapped.email, basic.email, user?.email),
    phone: formatPhoneValue(
      details.mobile || mapped.phoneNumber || basic.phoneNumber || user?.phoneNumber
    ),
    phoneNumber: mapped.phoneNumber || basic.phoneNumber || user?.phoneNumber,
    dob: pickText(details.dob, mapped.dob, basic.dob, user?.dob),
    postalCode: pickText(
      details.postcode,
      mapped.postalCode,
      mapped.zipCode,
      mapped.location?.postalCode,
      basic.location?.postalCode
    ),
    ratePerHour: pickText(details.hourlyRate, mapped.ratePerHour, staffDetails.ratePerHour),
    gender: pickText(mapped.gender, basic.gender, user?.gender),
    status: pickText(staffDetails.status, mapped.status, user?.accountState?.status),
    taxNumber: pickText(mapped.taxNumber, basic.taxNumber, user?.taxNumber),
    addedOn: pickText(mapped.addedOn, mapped.joinedOn, staffDetails.joinedAt),
    avatarUrl: photoURL || mapped.photoURL || '',
    specialty: roleBand || specialtyFromSource(data) || specialtyFromSource(user) || '',
    specialities: [roleBand || specialtyFromSource(data) || specialtyFromSource(user)].filter(Boolean),
    details: {
      ...details,
      fullName: details.fullName || fullName,
      roleBand: details.roleBand || roleBand,
      agency: details.agency || agency,
      email: details.email || pickText(mapped.email, basic.email, user?.email),
      mobile: details.mobile || formatPhoneValue(mapped.phoneNumber || basic.phoneNumber),
      dob: details.dob || pickText(mapped.dob, basic.dob),
      postcode: details.postcode || pickText(mapped.postalCode, mapped.zipCode),
      hourlyRate: details.hourlyRate ?? mapped.ratePerHour,
    },
    profileDetails: {
      ...details,
      fullName: details.fullName || fullName,
      roleBand: details.roleBand || roleBand,
      agency: details.agency || agency,
    },
    roleBand,
    agencyName: agency,
    rightToWork: data.rightToWork ?? mapped.rightToWork ?? raw.rightToWork ?? null,
    dbs: data.dbs ?? mapped.dbs ?? raw.dbs ?? null,
    training: Array.isArray(data.training)
      ? data.training
      : Array.isArray(mapped.training)
        ? mapped.training
        : [],
    extraTraining: Array.isArray(data.extraTraining)
      ? data.extraTraining
      : Array.isArray(mapped.extraTraining)
        ? mapped.extraTraining
        : [],
    additionalTraining: Array.isArray(data.additionalTraining)
      ? data.additionalTraining
      : Array.isArray(mapped.additionalTraining)
        ? mapped.additionalTraining
        : [],
    checkLog: Array.isArray(data.checkLog)
      ? data.checkLog
      : Array.isArray(mapped.checkLog)
        ? mapped.checkLog
        : [],
    pdfUrl: pickText(mapped.pdfUrl, data.pdfUrl, raw.pdfUrl),
  };
}

export function StaffMemberProfilePreview({ name, photoURL, profile, user, pdfUrl = '' }) {
  const preview = useMemo(() => {
    const staff = buildNursePreviewStaff({ profile, user, name, photoURL });
    return mapStaffToProfilePreview(staff);
  }, [profile, user, name, photoURL]);

  const displayName = String(name || preview.name || '').trim() || 'Staff member';
  const verified = isBlueTickActive(profile || user);
  const profileId = getProfileUserId(profile) || getProfileUserId(user) || '';
  const resolvedPdfUrl = String(pdfUrl || preview.pdfUrl || '').trim();

  // Never fall back to mock Ideal Care / RGN copy — show API parts or empty.
  const subtitle = String(preview.subtitle || '').trim();

  return (
    <Box>
      <StaffProfileSectionHeader
        title="Profile preview"
        description="How care homes see your profile sheet."
      />

      <StaffProfilePreviewSheet
        name={displayName}
        photoURL={photoURL || preview.photoURL}
        subtitle={subtitle}
        details={preview.details}
        rightToWork={preview.rightToWork}
        dbs={preview.dbs}
        mandatoryTraining={preview.mandatoryTraining}
        additionalTraining={preview.additionalTraining}
        checkLog={preview.checkLog}
        pdfUrl={resolvedPdfUrl}
        profileId={profileId}
        verified={verified}
        canAddTraining
        showDownloadPdf={false}
      />
    </Box>
  );
}
