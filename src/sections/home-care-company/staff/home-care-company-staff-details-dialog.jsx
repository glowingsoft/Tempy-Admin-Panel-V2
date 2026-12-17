import { useMemo } from 'react';

import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { Iconify } from 'src/components/iconify';
import { ModuleLoading } from 'src/components/loading-screen';

import { useGetHomeCareCompanyStaffByIdQuery } from 'src/store/Reducer/home-care-company-staff-api';

import { StaffProfilePreviewSheet } from 'src/sections/staff/staff-profile-preview-sheet';
import { mapStaffToProfilePreview } from 'src/sections/staff/staff-profile-preview-map';

// ----------------------------------------------------------------------

function pickPreferred(detailValue, listValue) {
  if (detailValue == null || detailValue === '') return listValue ?? '';
  return detailValue;
}

function staffIdsMatch(detail, lookupId) {
  if (!detail || !lookupId) return false;
  const ids = [detail.id, detail._id, detail.staffId, detail.membershipId]
    .map((value) => String(value || '').trim())
    .filter(Boolean);
  return ids.includes(String(lookupId));
}

export function HomeCareCompanyStaffDetailsDialog({ open, onClose, staff }) {
  const detailLookupId = useMemo(() => {
    if (!open || !staff) return '';
    return String(staff.staffId || staff.membershipId || staff.id || '').trim();
  }, [open, staff]);

  const {
    currentData,
    isLoading,
    isFetching,
    isError,
  } = useGetHomeCareCompanyStaffByIdQuery(detailLookupId, {
    skip: !detailLookupId,
  });

  // currentData is only for this staff id — never flash another person's cache
  const resolvedDetail = currentData || undefined;
  const detailReady = Boolean(
    detailLookupId && resolvedDetail && staffIdsMatch(resolvedDetail, detailLookupId)
  );

  const currentStaff = useMemo(() => {
    if (!staff || !detailReady || !resolvedDetail) return null;

    return {
      ...staff,
      ...resolvedDetail,
      id: staff.id || resolvedDetail.id,
      membershipId: staff.membershipId || staff.id || resolvedDetail.membershipId,
      staffId: staff.staffId || resolvedDetail.staffId || '',
      taxNumber: pickPreferred(resolvedDetail.taxNumber, staff.taxNumber),
      gender: pickPreferred(resolvedDetail.gender, staff.gender),
      branchName: pickPreferred(resolvedDetail.branchName, staff.branchName),
      specialty: pickPreferred(resolvedDetail.specialty, staff.specialty),
      specialities: resolvedDetail.specialities?.length
        ? resolvedDetail.specialities
        : staff.specialities,
      ratePerHour: resolvedDetail.ratePerHour ?? staff.ratePerHour,
      documents: resolvedDetail.documents || staff.documents,
      profileDetails: resolvedDetail.profileDetails || staff.profileDetails,
      rightToWork: resolvedDetail.rightToWork ?? staff.rightToWork ?? null,
      dbs: resolvedDetail.dbs ?? staff.dbs ?? null,
      training: resolvedDetail.training || staff.training || [],
      extraTraining: resolvedDetail.extraTraining || staff.extraTraining || [],
      additionalTraining:
        resolvedDetail.additionalTraining ||
        resolvedDetail.extraTraining ||
        staff.additionalTraining ||
        staff.extraTraining ||
        [],
      checkLog: resolvedDetail.checkLog || staff.checkLog || [],
      pdfUrl: resolvedDetail.pdfUrl || staff.pdfUrl || '',
      dob: pickPreferred(resolvedDetail.dob, staff.dob),
      postalCode: pickPreferred(resolvedDetail.postalCode, staff.postalCode),
      agencyName: pickPreferred(resolvedDetail.agencyName, staff.agencyName),
      roleBand: pickPreferred(resolvedDetail.roleBand, staff.roleBand),
    };
  }, [detailReady, resolvedDetail, staff]);

  const preview = useMemo(
    () => (currentStaff ? mapStaffToProfilePreview(currentStaff) : null),
    [currentStaff]
  );

  const waitingForDetail =
    Boolean(detailLookupId) && !detailReady && !isError && (isLoading || isFetching || !resolvedDetail);

  if (!staff) return null;

  return (
    <Dialog fullWidth maxWidth="lg" open={open} onClose={onClose} scroll="paper">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 3, py: 2, borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}` }}
      >
        <Typography variant="h6">Staff profile</Typography>
        <IconButton aria-label="Close staff details" onClick={onClose}>
          <Iconify icon="eva:close-fill" />
        </IconButton>
      </Stack>

      <DialogContent sx={{ p: 3 }}>
        {waitingForDetail || !preview ? (
          <ModuleLoading sx={{ py: 6 }} />
        ) : (
          <StaffProfilePreviewSheet
            key={detailLookupId}
            name={preview.name}
            photoURL={preview.photoURL}
            subtitle={preview.subtitle}
            details={preview.details}
            rightToWork={preview.rightToWork}
            dbs={preview.dbs}
            mandatoryTraining={preview.mandatoryTraining}
            additionalTraining={preview.additionalTraining}
            checkLog={preview.checkLog}
            pdfUrl={preview.pdfUrl}
            profileId={
              currentStaff.staffId ||
              currentStaff.nurseId ||
              currentStaff.userId ||
              resolvedDetail?.staffId ||
              resolvedDetail?.id ||
              detailLookupId ||
              currentStaff.id ||
              ''
            }
            canAddTraining={false}
            showDownloadPdf
          />
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
