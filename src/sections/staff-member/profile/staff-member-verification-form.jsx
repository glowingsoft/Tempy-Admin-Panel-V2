import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import LoadingButton from '@mui/lab/LoadingButton';

import { toast } from 'src/components/snackbar';
import { Upload } from 'src/components/upload';
import { Iconify } from 'src/components/iconify';
import { ModuleLoading } from 'src/components/loading-screen';
import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';

import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { setUser } from 'src/store/slices/userSlice';
import {
  useCancelNurseTrustIdCheckMutation,
  useGetNurseTrustIdStatusQuery,
  useStartNurseTrustIdCheckMutation,
  useSubmitNurseTrustIdManualMutation,
} from 'src/store/Reducer/trustid-api';
import {
  isGoCardlessBankSetupUrl,
  useSetupGoCardlessMandateMutation,
} from 'src/store/Reducer/gocardless-api';
import {
  MAX_UPLOAD_FILE_BYTES,
  useUploadAwsFileMutation,
} from 'src/store/Reducer/upload-api';

import {
  formatDbsLabel,
  formatRightToWorkLabel,
  formatTrustIdDate,
  formatTrustIdDateTime,
  isTrustIdVerified,
  messageForTrustIdError,
  pickTrustIdTranslationKey,
  resolveNurseVerificationMode,
} from 'src/sections/trust-id/trust-id-utils';
import {
  StaffProfileNotice,
  StaffProfileSectionHeader,
} from './staff-profile-section-chrome';

// ----------------------------------------------------------------------

const EMPTY = '—';

const RTW_DOCUMENT_TYPES = [
  { value: 'passport', label: 'Passport' },
  { value: 'brp', label: 'BRP' },
  { value: 'share_code', label: 'Share code' },
  { value: 'visa', label: 'Visa' },
  { value: 'other', label: 'Other' },
];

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

function OptionCard({ title, subtitle, disabled, children }) {
  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        opacity: disabled ? 0.55 : 1,
        borderColor: 'divider',
        bgcolor: 'common.white',
      }}
    >
      <Stack spacing={1}>
        <Typography sx={{ fontSize: 15, fontWeight: 800, color: CLIENT_TEXT.primary }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{subtitle}</Typography>
        {children}
      </Stack>
    </Card>
  );
}

function fileUploadKey(result) {
  return String(result?.file || '').trim();
}

export function StaffMemberVerificationForm() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetNurseTrustIdStatusQuery(
    undefined,
    { pollingInterval: 0 }
  );
  const [startCheck, { isLoading: isStarting }] = useStartNurseTrustIdCheckMutation();
  const [cancelCheck, { isLoading: isCancelling }] = useCancelNurseTrustIdCheckMutation();
  const [submitManual, { isLoading: isSubmittingManual }] = useSubmitNurseTrustIdManualMutation();
  const [setupMandate, { isLoading: isSettingMandate }] = useSetupGoCardlessMandateMutation();
  const [uploadAwsFile] = useUploadAwsFileMutation();

  const [manualOpen, setManualOpen] = useState(false);
  const [rtwType, setRtwType] = useState('passport');
  const [shareCode, setShareCode] = useState('');
  const [dbsCertNumber, setDbsCertNumber] = useState('');
  const [dbsIssueDate, setDbsIssueDate] = useState('');
  const [rtwFiles, setRtwFiles] = useState([]);
  const [dbsFiles, setDbsFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const mandatePollRef = useRef(0);

  const trustId = data?.trustId || {};
  const latestCheck = data?.latestCheck || {};
  const fee = Number(data?.fee ?? 0);
  const isDirectDebitSetup = Boolean(data?.isDirectDebitSetup);
  const manualReviewPending = Boolean(data?.manualReviewPending);
  const verified = isTrustIdVerified(trustId);
  const mode = resolveNurseVerificationMode({
    trustId,
    latestCheck,
    manualReviewPending,
  });
  const optionsLocked = mode !== 'verify';
  const latestStatus = String(latestCheck?.status || trustId.checkStatus || '')
    .trim()
    .toLowerCase();
  const canCancelCheck = latestStatus === 'link_sent';
  const rtw = trustId.rightToWork || {};
  const dbs = trustId.dbs || {};
  const feeLabel = fee > 0 ? `£${fee.toFixed(fee % 1 ? 2 : 0)}` : 'Free';

  const trustBadge = (
    <Chip
      size="small"
      label={verified ? 'Verified' : 'Pending'}
      color={verified ? 'success' : 'default'}
      variant="soft"
      sx={{ height: 22, fontWeight: 800, fontSize: 10 }}
    />
  );

  const stopMandatePoll = () => {
    if (mandatePollRef.current) {
      window.clearInterval(mandatePollRef.current);
      mandatePollRef.current = 0;
    }
  };

  useEffect(() => () => stopMandatePoll(), []);

  useEffect(() => {
    if (!user || !data?.trustId) return;
    const prev = user?.accountState?.verificationStatus?.trustId;
    if (
      prev?.isVerified === data.trustId.isVerified &&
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

  const toastTrustIdError = (err, fallback) => {
    toast.error(messageForTrustIdError(err, handleApiError(err) || fallback));
  };

  const handleStartTrustIdCheck = async () => {
    try {
      const response = await startCheck().unwrap();
      toast.success(
        pickApiToastMessage(
          response,
          'Check your email to complete TrustID verification.'
        )
      );
      refetch();
    } catch (err) {
      const key = pickTrustIdTranslationKey(err);
      if (key === 'direct_debit_mandate_required') {
        toast.error(messageForTrustIdError(err));
        await handleSetupDirectDebit({ thenStart: false });
        return;
      }
      toastTrustIdError(err, 'Could not start TrustID verification');
      refetch();
    }
  };

  const handleSetupDirectDebit = async ({ thenStart = false } = {}) => {
    const popup = window.open('about:blank', '_blank');
    try {
      if (popup && !popup.closed) {
        popup.document.write(
          '<p style="font-family:sans-serif;padding:24px">Opening GoCardless bank setup…</p>'
        );
      }
    } catch {
      // ignore
    }

    try {
      const result = await setupMandate().unwrap();
      const authUrl = String(
        result?.authorisationUrl ||
          result?.authorizationUrl ||
          result?.setupUrl ||
          result?.redirectUrl ||
          ''
      ).trim();

      if (!authUrl) {
        if (popup) popup.close();
        toast.success(pickApiToastMessage(result, 'Direct Debit is already set up'));
        await refetch();
        if (thenStart) await handleStartTrustIdCheck();
        return;
      }

      if (!isGoCardlessBankSetupUrl(authUrl)) {
        if (popup) popup.close();
        toast.error('GoCardless bank form link missing. Please try again.');
        return;
      }

      if (popup && !popup.closed) {
        popup.location.replace(authUrl);
        stopMandatePoll();
        const started = Date.now();
        mandatePollRef.current = window.setInterval(async () => {
          if (popup?.closed || Date.now() - started > 180000) {
            stopMandatePoll();
            await refetch();
            return;
          }
          const next = await refetch();
          if (next?.data?.isDirectDebitSetup) {
            stopMandatePoll();
            if (!popup.closed) popup.close();
            toast.success('Direct Debit set up');
            if (thenStart) await handleStartTrustIdCheck();
          }
        }, 5000);
        return;
      }

      window.location.assign(authUrl);
    } catch (err) {
      if (popup) popup.close();
      toastTrustIdError(err, 'Could not set up Direct Debit');
    }
  };

  const handleTrustIdAction = async () => {
    if (fee > 0 && !isDirectDebitSetup) {
      await handleSetupDirectDebit({ thenStart: true });
      return;
    }
    await handleStartTrustIdCheck();
  };

  const uploadKeys = async (files) => {
    const keys = [];
    for (const item of files) {
      const file = item instanceof File ? item : item?.file || item;
      if (!(file instanceof File)) continue;
      if (file.size > MAX_UPLOAD_FILE_BYTES) {
        throw new Error(`${file.name} is over 10 MB`);
      }
      const uploaded = await uploadAwsFile(file).unwrap();
      const key = fileUploadKey(uploaded);
      if (!key) throw new Error('Upload succeeded but no file key was returned.');
      keys.push(key);
    }
    return keys;
  };

  const handleSubmitManual = async () => {
    if (!rtwFiles.length) {
      toast.error('Upload at least one Right to Work document.');
      return;
    }
    if (!dbsFiles.length) {
      toast.error('Upload your DBS certificate.');
      return;
    }
    if (!String(dbsCertNumber || '').trim()) {
      toast.error('Enter the DBS certificate number.');
      return;
    }
    if (!dbsIssueDate) {
      toast.error('Enter the DBS issue date.');
      return;
    }

    setIsUploading(true);
    try {
      const [rtwKeys, dbsKeys] = await Promise.all([
        uploadKeys(rtwFiles.slice(0, 5)),
        uploadKeys(dbsFiles.slice(0, 5)),
      ]);

      const response = await submitManual({
        rightToWork: {
          documentType: rtwType,
          shareCode: String(shareCode || '').trim(),
          documents: rtwKeys,
        },
        dbs: {
          certificateNumber: String(dbsCertNumber || '').trim(),
          issueDate: dbsIssueDate,
          documents: dbsKeys,
        },
      }).unwrap();

      toast.success(
        pickApiToastMessage(response, 'Documents submitted — under review.')
      );
      setManualOpen(false);
      setRtwFiles([]);
      setDbsFiles([]);
      refetch();
    } catch (err) {
      toastTrustIdError(err, 'Could not submit documents for review');
      refetch();
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelCheck = async () => {
    try {
      const response = await cancelCheck().unwrap();
      toast.success(
        pickApiToastMessage(response, 'Verification link cancelled. You can start again or use manual review.')
      );
      refetch();
    } catch (err) {
      toastTrustIdError(err, 'Could not cancel TrustID check');
      refetch();
    }
  };

  const busy =
    isStarting ||
    isCancelling ||
    isSettingMandate ||
    isSubmittingManual ||
    isUploading ||
    isFetching;

  const trustIdCtaLabel = useMemo(() => {
    if (fee > 0 && !isDirectDebitSetup) return `Set up Direct Debit · ${feeLabel}`;
    if (fee > 0) return `Start TrustID · ${feeLabel}`;
    return 'Start TrustID verification';
  }, [fee, feeLabel, isDirectDebitSetup]);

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
            Check your email to complete TrustID. We&apos;ve sent you a secure link.
          </Alert>
        ) : null}

        {mode === 'processing' ? (
          <Alert severity="info">
            TrustID is checking your documents. This usually takes a short while.
          </Alert>
        ) : null}

        {mode === 'manual_review' ? (
          <Alert severity="info">
            Documents under review. An admin will notify you when a decision is made.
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
          <DetailCell label="Checked by" value={verified ? 'TrustID' : EMPTY} />
          <DetailCell label="Expiry" value={formatTrustIdDate(rtw.followUpDate) || EMPTY} />
        </ComplianceBlock>

        <ComplianceBlock title="DBS" badge={trustBadge} footer={`Status: ${formatDbsLabel(dbs)}`}>
          <DetailCell label="Level" value={dbs.level || 'Enhanced'} />
          <DetailCell label="Certificate number" value={dbs.certificateNumber} />
          <DetailCell
            label="Issue date"
            value={formatTrustIdDate(dbs.completedAt || dbs.issueDate) || EMPTY}
          />
          <DetailCell label="Update service" value={dbs.updateServiceStatus || formatDbsLabel(dbs)} />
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
          <Stack spacing={1.75}>
            <Alert severity="warning">
              Your Right to Work and DBS checks are not complete yet. Choose TrustID (paid online
              check) or free manual review.
            </Alert>

            <Box
              sx={{
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              }}
            >
              <OptionCard
                title="TrustID"
                subtitle={
                  fee > 0
                    ? `Paid online check · ${feeLabel} by Direct Debit. TrustID emails you a link.`
                    : 'Online check — free for your account. TrustID emails you a link.'
                }
                disabled={optionsLocked}
              >
                <LoadingButton
                  variant="contained"
                  color="primary"
                  loading={isStarting || isSettingMandate}
                  disabled={busy || optionsLocked}
                  onClick={handleTrustIdAction}
                  startIcon={<Iconify icon="solar:shield-check-bold" />}
                  sx={{ alignSelf: 'flex-start', mt: 0.5 }}
                >
                  {trustIdCtaLabel}
                </LoadingButton>
              </OptionCard>

              <OptionCard
                title="Manual review"
                subtitle="Free. Upload Right to Work and DBS documents for an admin to review."
                disabled={optionsLocked}
              >
                <Button
                  variant="outlined"
                  color="primary"
                  disabled={busy || optionsLocked}
                  onClick={() => setManualOpen(true)}
                  startIcon={<Iconify icon="solar:upload-bold" />}
                  sx={{ alignSelf: 'flex-start', mt: 0.5 }}
                >
                  Upload documents
                </Button>
              </OptionCard>
            </Box>
          </Stack>
        ) : null}

        <Dialog
          open={manualOpen}
          onClose={() => {
            if (isUploading || isSubmittingManual) return;
            setManualOpen(false);
          }}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Upload documents for review</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Upload Right to Work and DBS documents. An admin will review them — this is free.
              </Typography>

              <TextField
                select
                label="Right to Work document type"
                value={rtwType}
                onChange={(event) => setRtwType(event.target.value)}
                fullWidth
                size="small"
              >
                {RTW_DOCUMENT_TYPES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Share code (optional)"
                value={shareCode}
                onChange={(event) => setShareCode(event.target.value)}
                fullWidth
                size="small"
              />

              <Box>
                <Typography sx={{ fontSize: 12, fontWeight: 700, mb: 1 }}>
                  Right to Work documents (1–5)
                </Typography>
                <Upload
                  multiple
                  thumbnail
                  value={rtwFiles}
                  disabled={busy}
                  onDrop={(accepted) => setRtwFiles((prev) => [...prev, ...accepted].slice(0, 5))}
                  onRemove={(file) => setRtwFiles((prev) => prev.filter((item) => item !== file))}
                  onRemoveAll={() => setRtwFiles([])}
                  accept={{ 'image/*': [], 'application/pdf': [] }}
                  maxSize={MAX_UPLOAD_FILE_BYTES}
                />
              </Box>

              <TextField
                label="DBS certificate number"
                value={dbsCertNumber}
                onChange={(event) => setDbsCertNumber(event.target.value)}
                fullWidth
                size="small"
              />

              <TextField
                type="date"
                label="DBS issue date"
                value={dbsIssueDate}
                onChange={(event) => setDbsIssueDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                size="small"
              />

              <Box>
                <Typography sx={{ fontSize: 12, fontWeight: 700, mb: 1 }}>
                  DBS certificate (1–5)
                </Typography>
                <Upload
                  multiple
                  thumbnail
                  value={dbsFiles}
                  disabled={busy}
                  onDrop={(accepted) => setDbsFiles((prev) => [...prev, ...accepted].slice(0, 5))}
                  onRemove={(file) => setDbsFiles((prev) => prev.filter((item) => item !== file))}
                  onRemoveAll={() => setDbsFiles([])}
                  accept={{ 'image/*': [], 'application/pdf': [] }}
                  maxSize={MAX_UPLOAD_FILE_BYTES}
                />
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              color="inherit"
              onClick={() => setManualOpen(false)}
              disabled={isUploading || isSubmittingManual}
            >
              Cancel
            </Button>
            <LoadingButton
              variant="contained"
              loading={isUploading || isSubmittingManual}
              disabled={busy}
              onClick={handleSubmitManual}
              startIcon={<Iconify icon="solar:check-circle-bold" />}
            >
              Submit for review
            </LoadingButton>
          </DialogActions>
        </Dialog>

        {mode !== 'verify' && mode !== 'verified' ? (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              color="inherit"
              onClick={() => refetch()}
              disabled={busy}
              startIcon={<Iconify icon="solar:refresh-bold" />}
            >
              Refresh status
            </Button>
            {canCancelCheck ? (
              <LoadingButton
                size="small"
                color="error"
                variant="outlined"
                loading={isCancelling}
                disabled={busy}
                onClick={handleCancelCheck}
                startIcon={<Iconify icon="solar:close-circle-bold" />}
              >
                Cancel
              </LoadingButton>
            ) : null}
          </Stack>
        ) : null}

        <StaffProfileNotice>
          Verification unlocks bidding and bookings. TrustID emails a link after payment; manual
          review is free and decided by an admin.
        </StaffProfileNotice>
      </Stack>
    </Box>
  );
}
