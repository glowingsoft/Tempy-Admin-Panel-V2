import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { ModuleLoading } from 'src/components/loading-screen';
import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';

import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { setUser } from 'src/store/slices/userSlice';
import {
  useGetNurseTrustIdStatusQuery,
  useStartNurseTrustIdCheckMutation,
} from 'src/store/Reducer/trustid-api';

import {
  formatDbsLabel,
  formatRightToWorkLabel,
  formatTrustIdDate,
  formatTrustIdDateTime,
  resolveNurseVerificationMode,
} from 'src/sections/trust-id/trust-id-utils';
import {
  StaffProfileNotice,
  StaffProfileSectionHeader,
} from './staff-profile-section-chrome';

// ----------------------------------------------------------------------

const EMPTY = '—';

function DetailCell({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: CLIENT_TEXT.muted,
          mb: 0.35,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: CLIENT_TEXT.primary, lineHeight: 1.4 }}>
        {value == null || String(value).trim() === '' ? EMPTY : value}
      </Typography>
    </Box>
  );
}

function ComplianceBlock({ title, badge, children, footer }) {
  return (
    <Box
      sx={{
        borderRadius: 2,
        border: (t) => `1px solid ${t.vars.palette.divider}`,
        overflow: 'hidden',
        bgcolor: 'common.white',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{
          px: 1.75,
          py: 1,
          bgcolor: WORKSPACE_CHILD_BG,
          borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
        }}
      >
        <Typography
          sx={{
            fontFamily: CLIENT_FONT_STACK,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: CLIENT_TEXT.primary,
          }}
        >
          {title}
        </Typography>
        {badge}
      </Stack>
      <Box sx={{ p: 1.75 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 1.75,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))',
            },
          }}
        >
          {children}
        </Box>
        {footer ? (
          <Typography sx={{ mt: 1.25, fontSize: 12.5, color: 'text.secondary' }}>{footer}</Typography>
        ) : null}
      </Box>
    </Box>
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
  const rtw = trustId.rightToWork || {};
  const dbs = trustId.dbs || {};
  const trustBadge = (
    <Chip
      size="small"
      label={trustId.cleared ? 'TrustID' : 'Pending'}
      color={trustId.cleared ? 'success' : 'default'}
      variant="soft"
      sx={{ height: 22, fontWeight: 800, fontSize: 10 }}
    />
  );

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
    <Box>
      <StaffProfileSectionHeader
        title="Verification"
        description="Complete Right to Work and Enhanced DBS before bidding on shifts."
        badge="Compliance"
      />

      <Stack spacing={2.25}>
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
          <Alert severity="info">
            TrustID is checking your documents. This usually takes a short while.
          </Alert>
        ) : null}

        <ComplianceBlock
          title="Right to work"
          badge={trustBadge}
          footer={`Status: ${formatRightToWorkLabel(rtw)}${
            rtw.decidedAt ? ` · checked ${formatTrustIdDate(rtw.decidedAt)}` : ''
          }`}
        >
          <DetailCell label="Basis of right to work" value={formatRightToWorkLabel(rtw)} />
          <DetailCell label="Share code" value={rtw.shareCode || rtw.code} />
          <DetailCell label="Checked by" value={trustId.cleared ? 'TrustID' : EMPTY} />
          <DetailCell label="Expiry" value={formatTrustIdDate(rtw.followUpDate) || EMPTY} />
        </ComplianceBlock>

        <ComplianceBlock
          title="DBS"
          badge={trustBadge}
          footer={`Status: ${formatDbsLabel(dbs)}`}
        >
          <DetailCell label="Level" value={dbs.level || 'Enhanced'} />
          <DetailCell label="Certificate number" value={dbs.certificateNumber} />
          <DetailCell
            label="Issue date"
            value={formatTrustIdDate(dbs.completedAt || dbs.issueDate) || EMPTY}
          />
          <DetailCell
            label="Update service"
            value={dbs.updateServiceStatus || formatDbsLabel(dbs)}
          />
        </ComplianceBlock>

        {(latestCheck?.sentAt || latestCheck?.expiresAt) && (
          <Box
            sx={{
              p: 1.75,
              borderRadius: 2,
              bgcolor: WORKSPACE_CHILD_BG,
              border: (t) => `1px solid ${t.vars.palette.divider}`,
            }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 0.75, color: CLIENT_TEXT.primary }}>
              Latest check
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              {latestCheck.expiresAt
                ? `Expires ${formatTrustIdDateTime(latestCheck.expiresAt)}`
                : `Sent ${formatTrustIdDateTime(latestCheck.sentAt)}`}
            </Typography>
          </Box>
        )}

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

        <StaffProfileNotice>
          Verification unlocks bidding and bookings. Status updates after you finish the TrustID
          flow on your phone.
        </StaffProfileNotice>
      </Stack>
    </Box>
  );
}
