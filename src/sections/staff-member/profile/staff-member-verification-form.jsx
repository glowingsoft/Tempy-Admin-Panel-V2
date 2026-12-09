import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { ModuleLoading } from 'src/components/loading-screen';

import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { setUser } from 'src/store/slices/userSlice';
import {
  useGetNurseTrustIdStatusQuery,
  useStartNurseTrustIdCheckMutation,
} from 'src/store/Reducer/trustid-api';

import {
  formatDbsLabel,
  formatRightToWorkLabel,
  formatTrustIdDateTime,
  resolveNurseVerificationMode,
} from 'src/sections/trust-id/trust-id-utils';

// ----------------------------------------------------------------------

function ResultRow({ label, value }) {
  return (
    <Stack spacing={0.25}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="subtitle2">{value}</Typography>
    </Stack>
  );
}

export function StaffMemberVerificationForm() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetNurseTrustIdStatusQuery();
  const [startCheck, { isLoading: isStarting }] = useStartNurseTrustIdCheckMutation();

  const trustId = data?.trustId || {};
  const latestCheck = data?.latestCheck || {};
  const mode = resolveNurseVerificationMode({ trustId, latestCheck });

  // Keep login/profile cache in sync so the dashboard banner / bid gate update without re-login.
  useEffect(() => {
    if (!user || !data?.trustId) return;
    const prev = user?.accountState?.verificationStatus?.trustId;
    if (
      prev?.cleared === data.trustId.cleared &&
      prev?.checkStatus === data.trustId.checkStatus &&
      prev?.rightToWork?.status === data.trustId.rightToWork?.status &&
      prev?.dbs?.status === data.trustId.dbs?.status
    ) {
      return;
    }
    dispatch(
      setUser({
        ...user,
        accountState: {
          ...(user.accountState || {}),
          verificationStatus: {
            ...(user.accountState?.verificationStatus || {}),
            trustId: data.trustId,
          },
        },
      })
    );
  }, [data?.trustId, dispatch, user]);

  const handleVerify = async () => {
    try {
      const response = await startCheck().unwrap();
      toast.success(
        pickApiToastMessage(
          response,
          'We have emailed you a secure TrustID link. Open it on your phone to continue.'
        )
      );
      // invalidatesTags refreshes status — no extra refetch
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not start TrustID verification');
    }
  };

  if (isLoading) {
    return <ModuleLoading />;
  }

  if (isError && !data) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => refetch()}>
            Retry
          </Button>
        }
      >
        {handleApiError(error) || 'Could not load TrustID status.'}
      </Alert>
    );
  }

  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="h6">Right to Work & DBS</Typography>
          <Typography variant="body2" color="text.secondary">
            You must pass Right to Work and an Enhanced DBS check before bidding on or being booked
            for shifts.
          </Typography>
        </Stack>

        {mode === 'verified' ? (
          <Alert severity="success" icon={<Iconify icon="solar:verified-check-bold" width={22} />}>
            Verified ✓ — your Right to Work and DBS checks are clear.
          </Alert>
        ) : null}

        {mode === 'link_sent' ? (
          <Alert severity="info">
            We&apos;ve emailed you a TrustID link. Open it on your phone to complete verification.
          </Alert>
        ) : null}

        {mode === 'processing' ? (
          <Alert severity="info">TrustID is checking your documents. This usually takes a short while.</Alert>
        ) : null}

        {mode === 'results' || mode === 'verified' ? (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
            }}
          >
            <ResultRow label="Right to Work" value={formatRightToWorkLabel(trustId.rightToWork)} />
            <ResultRow label="DBS" value={formatDbsLabel(trustId.dbs)} />
            {latestCheck?.sentAt || latestCheck?.expiresAt ? (
              <ResultRow
                label="Latest check"
                value={
                  latestCheck.expiresAt
                    ? `Expires ${formatTrustIdDateTime(latestCheck.expiresAt)}`
                    : `Sent ${formatTrustIdDateTime(latestCheck.sentAt)}`
                }
              />
            ) : null}
          </Stack>
        ) : null}

        {mode === 'verify' ? (
          <Stack spacing={1.5}>
            <Alert severity="warning">
              Your Right to Work and DBS checks are not complete yet. Start verification to unlock
              bidding and bookings.
            </Alert>
            <LoadingButton
              variant="contained"
              color="primary"
              loading={isStarting}
              disabled={isStarting || isFetching}
              onClick={handleVerify}
              startIcon={<Iconify icon="solar:shield-check-bold" />}
              sx={{ alignSelf: 'flex-start' }}
            >
              Verify Right to Work & DBS
            </LoadingButton>
          </Stack>
        ) : null}

        {mode !== 'verify' && mode !== 'verified' ? (
          <Button
            size="small"
            color="inherit"
            onClick={() => refetch()}
            disabled={isFetching}
            startIcon={<Iconify icon="solar:refresh-bold" />}
            sx={{ alignSelf: 'flex-start' }}
          >
            Refresh status
          </Button>
        ) : null}
      </Stack>
    </Card>
  );
}
