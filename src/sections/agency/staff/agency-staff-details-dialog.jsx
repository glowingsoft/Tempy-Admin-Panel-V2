import { useCallback, useMemo } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';
import CircularProgress from '@mui/material/CircularProgress';

import { useBoolean } from 'src/hooks/use-boolean';
import { useViewOnly } from 'src/hooks/use-view-only';

import { isDeletedStatus } from 'src/utils/status-counts';

import {
  useDeleteAgencyStaffMutation,
  useGetAgencyStaffByIdQuery,
} from 'src/store/Reducer/agency-staff-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { ModuleLoading } from 'src/components/loading-screen';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { AgencyStaffDetailsContent } from './agency-staff-details-content';

// ----------------------------------------------------------------------

function hasDocuments(documents) {
  return Boolean(
    documents?.governmentId?.length ||
    documents?.nursingDegree?.length ||
    documents?.certifications?.length
  );
}

function pickPreferred(detailValue, listValue) {
  if (detailValue == null || detailValue === '') return listValue ?? '';
  return detailValue;
}

export function AgencyStaffDetailsDialog({ open, onClose, staff, onDeleted }) {
  const viewOnly = useViewOnly();
  const confirm = useBoolean();
  const [deleteAgencyStaff, { isLoading: deleting }] = useDeleteAgencyStaffMutation();

  const detailLookupId = useMemo(() => {
    if (!open || !staff) return '';
    return String(staff.staffId || staff.membershipId || staff.id || '').trim();
  }, [open, staff]);

  const membershipId = open && staff?.id ? String(staff.id) : '';

  const {
    currentData: currentByStaffId,
    isLoading: loadingByStaffId,
    isFetching: fetchingByStaffId,
    isSuccess: successByStaffId,
    isError: errorByStaffId,
  } = useGetAgencyStaffByIdQuery(detailLookupId, {
    skip: !detailLookupId,
  });

  const membershipFallbackId =
    membershipId && membershipId !== detailLookupId && errorByStaffId ? membershipId : '';

  const {
    currentData: currentByMembershipId,
    isLoading: loadingByMembershipId,
    isFetching: fetchingByMembershipId,
    isSuccess: successByMembershipId,
  } = useGetAgencyStaffByIdQuery(membershipFallbackId, {
    skip: !membershipFallbackId,
  });

  const detailStaff = currentByStaffId || currentByMembershipId || undefined;
  const detailSuccess = Boolean(
    (successByStaffId && currentByStaffId) || (successByMembershipId && currentByMembershipId)
  );
  const detailBusy =
    Boolean(detailLookupId) &&
    !detailSuccess &&
    (loadingByStaffId ||
      fetchingByStaffId ||
      loadingByMembershipId ||
      fetchingByMembershipId ||
      (!errorByStaffId && !currentByStaffId));

  const currentStaff = useMemo(() => {
    if (!staff) return null;
    if (!detailSuccess || !detailStaff) return null;

    return {
      ...staff,
      ...detailStaff,
      id: staff.id || detailStaff.id,
      membershipId: staff.membershipId || staff.id || detailStaff.membershipId,
      staffId: staff.staffId || detailStaff.staffId || '',
      taxNumber: pickPreferred(detailStaff.taxNumber, staff.taxNumber),
      gender: pickPreferred(detailStaff.gender, staff.gender),
      branch: pickPreferred(detailStaff.branch, staff.branch),
      branchName: pickPreferred(detailStaff.branchName, staff.branchName),
      documents: hasDocuments(detailStaff.documents) ? detailStaff.documents : staff.documents,
      reviews: detailStaff.reviews?.length ? detailStaff.reviews : staff.reviews || [],
      jobs: detailStaff.jobs || staff.jobs,
      metrics: detailStaff.metrics || staff.metrics,
      profileDetails: detailStaff.profileDetails || staff.profileDetails,
      rightToWork: detailStaff.rightToWork ?? staff.rightToWork ?? null,
      dbs: detailStaff.dbs ?? staff.dbs ?? null,
      training: detailStaff.training || staff.training || [],
      extraTraining: detailStaff.extraTraining || staff.extraTraining || [],
      additionalTraining:
        detailStaff.additionalTraining ||
        detailStaff.extraTraining ||
        staff.additionalTraining ||
        staff.extraTraining ||
        [],
      checkLog: detailStaff.checkLog || staff.checkLog || [],
      pdfUrl: detailStaff.pdfUrl || staff.pdfUrl || '',
      dob: pickPreferred(detailStaff.dob, staff.dob),
      postalCode: pickPreferred(detailStaff.postalCode, staff.postalCode),
      agencyName: pickPreferred(detailStaff.agencyName, staff.agencyName),
      roleBand: pickPreferred(detailStaff.roleBand, staff.roleBand),
      specialities: detailStaff.specialities?.length
        ? detailStaff.specialities
        : staff.specialities,
    };
  }, [detailStaff, detailSuccess, staff]);

  const busy = deleting;
  const isDeleted = isDeletedStatus(currentStaff?.status || staff?.status);

  const handleDelete = useCallback(async () => {
    if (!currentStaff?.id || busy) return;

    try {
      const response = await deleteAgencyStaff(currentStaff.id).unwrap();
      toast.success(pickApiToastMessage(response, 'Staff deleted successfully!'));
      confirm.onFalse();
      onDeleted?.(currentStaff.id);
      onClose?.();
    } catch (error) {
      toast.error(handleApiError(error) || 'Failed to delete staff');
    }
  }, [busy, confirm, currentStaff, deleteAgencyStaff, onClose, onDeleted]);

  if (!staff) return null;

  return (
    <>
      <Dialog
        fullWidth
        maxWidth="lg"
        open={open}
        onClose={busy ? undefined : onClose}
        scroll="paper"
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 3, py: 2, borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}` }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <IconButton onClick={onClose} disabled={busy}>
              <Iconify icon="eva:arrow-ios-back-fill" />
            </IconButton>
            <Typography variant="h6">Staff details</Typography>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1}>
            {isDeleted || viewOnly || !currentStaff ? null : (
              <IconButton color="error" onClick={confirm.onTrue} disabled={busy} aria-label="Delete">
                {deleting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <Iconify icon="solar:trash-bin-trash-bold" />
                )}
              </IconButton>
            )}

            <IconButton aria-label="Close staff details" onClick={onClose} disabled={busy}>
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </Stack>
        </Stack>

        <DialogContent sx={{ p: 3 }}>
          {detailBusy || !currentStaff ? (
            <ModuleLoading sx={{ py: 6 }} />
          ) : (
            <AgencyStaffDetailsContent key={detailLookupId} staff={currentStaff} />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirm.value}
        onClose={busy ? undefined : confirm.onFalse}
        title="Delete Staff"
        content={
          <>
            Are you sure you want to delete <strong>{currentStaff?.name || staff.name}</strong>? This
            action cannot be undone.
          </>
        }
        action={
          <Button variant="contained" color="error" onClick={handleDelete} disabled={busy}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        }
      />
    </>
  );
}
