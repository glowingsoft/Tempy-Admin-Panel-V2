import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TableContainer from '@mui/material/TableContainer';
import LoadingButton from '@mui/lab/LoadingButton';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { ModuleLoading } from 'src/components/loading-screen';
import { Scrollbar } from 'src/components/scrollbar';

import { handleApiError, pickApiToastMessage } from 'src/store/handleApiError';
import { saveBlobAsFile } from 'src/sections/staff/staff-import-utils';

import {
  useCancelAdminTrustIdCheckMutation,
  useDownloadAdminTrustIdReportMutation,
  useGetAdminTrustIdUserQuery,
  useRecordAdminTrustIdManualMutation,
  useRefreshAdminTrustIdCheckMutation,
  useReviewAdminTrustIdCheckMutation,
  useSendAdminTrustIdCheckMutation,
  useSubmitAdminTrustIdDbsMutation,
} from 'src/store/Reducer/trustid-api';

import {
  DEFAULT_DBS_SUBMIT_BODY,
  canAdminCancelCheck,
  canAdminDownloadReport,
  canAdminRefreshCheck,
  canAdminReviewManualCheck,
  canAdminSendTrustIdLink,
  canAdminSubmitDbs,
  formatCheckStatusLabel,
  formatDbsLabel,
  formatRightToWorkLabel,
  formatTrustIdDate,
  formatTrustIdDateTime,
  isTrustIdVerified,
} from 'src/sections/trust-id/trust-id-utils';


const RTW_OUTCOMES = [
  { value: 'continuous', label: 'Continuous' },
  { value: 'time_limited', label: 'Time-limited' },
  { value: 'rejected', label: 'Rejected' },
];

const DBS_STAGES = [
  { value: 'clear', label: 'Clear' },
  { value: 'not_clear', label: 'Not clear' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'ready_to_submit', label: 'Ready to submit' },
  { value: 'not_started', label: 'Not started' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

function documentList(documents) {
  if (!Array.isArray(documents) || !documents.length) return [];
  return documents
    .map((item) => {
      if (typeof item === 'string') return { url: item, label: item.split('/').pop() || 'Document' };
      const url = String(item?.url || item?.fileUrl || item?.file || '').trim();
      if (!url) return null;
      return {
        url,
        label: String(item?.originalName || item?.name || url.split('/').pop() || 'Document'),
      };
    })
    .filter(Boolean);
}

function CheckActions({
  check,
  busyKey,
  onRefresh,
  onCancel,
  onReport,
  onDbs,
  onReview,
}) {
  const id = check?._id || check?.id;
  const actions = [];

  if (canAdminReviewManualCheck(check)) {
    actions.push(
      <LoadingButton
        key="review"
        size="small"
        variant="contained"
        color="warning"
        loading={busyKey === `review:${id}`}
        disabled={Boolean(busyKey)}
        onClick={() => onReview(check)}
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
      >
        Review
      </LoadingButton>
    );
  }

  if (canAdminRefreshCheck(check)) {
    actions.push(
      <LoadingButton
        key="refresh"
        size="small"
        variant="outlined"
        color="inherit"
        loading={busyKey === `refresh:${id}`}
        disabled={Boolean(busyKey)}
        onClick={() => onRefresh(check)}
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
      >
        Refresh
      </LoadingButton>
    );
  }
  if (canAdminCancelCheck(check)) {
    actions.push(
      <LoadingButton
        key="cancel"
        size="small"
        variant="outlined"
        color="info"
        loading={busyKey === `cancel:${id}`}
        disabled={Boolean(busyKey)}
        onClick={() => onCancel(check)}
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
      >
        Cancel
      </LoadingButton>
    );
  }
  if (canAdminDownloadReport(check)) {
    actions.push(
      <Tooltip key="report" title="Download TrustID report (PDF)">
        <span>
          <LoadingButton
            size="small"
            variant="outlined"
            color="inherit"
            loading={busyKey === `report:${id}`}
            disabled={Boolean(busyKey)}
            onClick={() => onReport(check)}
            startIcon={<Iconify icon="solar:download-minimalistic-bold" width={16} />}
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            Report
          </LoadingButton>
        </span>
      </Tooltip>
    );
  }
  if (canAdminSubmitDbs(check)) {
    actions.push(
      <Button
        key="dbs"
        size="small"
        variant="contained"
        color="primary"
        disabled={Boolean(busyKey)}
        onClick={() => onDbs(check)}
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
      >
        Submit DBS
      </Button>
    );
  }

  if (!actions.length) return '—';

  return (
    <Stack direction="row" spacing={1} flexWrap="nowrap" useFlexGap sx={{ justifyContent: 'flex-end' }}>
      {actions}
    </Stack>
  );
}

export function AdminTrustIdCard({ userId }) {
  const { data, isLoading, isError, error, refetch } = useGetAdminTrustIdUserQuery(userId, {
    skip: !userId,
  });
  const [sendCheck, { isLoading: isSending }] = useSendAdminTrustIdCheckMutation();
  const [refreshCheck] = useRefreshAdminTrustIdCheckMutation();
  const [cancelCheck] = useCancelAdminTrustIdCheckMutation();
  const [downloadReport] = useDownloadAdminTrustIdReportMutation();
  const [submitDbs] = useSubmitAdminTrustIdDbsMutation();
  const [recordManual, { isLoading: isRecording }] = useRecordAdminTrustIdManualMutation();
  const [reviewCheck, { isLoading: isReviewing }] = useReviewAdminTrustIdCheckMutation();

  const [busyKey, setBusyKey] = useState('');
  const [dbsCheck, setDbsCheck] = useState(null);
  const [dbsConsent, setDbsConsent] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    decision: 'approve',
    outcome: 'continuous',
    followUpDate: '',
    stage: 'clear',
    note: '',
  });
  const [manualForm, setManualForm] = useState({
    outcome: 'continuous',
    followUpDate: '',
    stage: 'clear',
    certificateNumber: '',
    note: '',
  });

  const trustId = data?.trustId || {};
  const verified = isTrustIdVerified(trustId);
  const checks = useMemo(() => (Array.isArray(data?.checks) ? data.checks : []), [data?.checks]);
  const canSend = canAdminSendTrustIdLink(checks);
  const reviewRtwDocs = documentList(reviewTarget?.manual?.rightToWork?.documents);
  const reviewDbsDocs = documentList(reviewTarget?.manual?.dbs?.documents);

  const handleSendLink = async () => {
    try {
      const response = await sendCheck(userId).unwrap();
      toast.success(pickApiToastMessage(response, 'TrustID link sent'));
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not send TrustID link');
    }
  };

  const handleRefresh = async (check) => {
    const id = check?._id || check?.id;
    setBusyKey(`refresh:${id}`);
    try {
      const response = await refreshCheck({ id, userId }).unwrap();
      toast.success(pickApiToastMessage(response, 'Status refreshed'));
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not refresh status');
    } finally {
      setBusyKey('');
    }
  };

  const handleCancel = async (check) => {
    const id = check?._id || check?.id;
    setBusyKey(`cancel:${id}`);
    try {
      const response = await cancelCheck({ id, userId }).unwrap();
      toast.success(pickApiToastMessage(response, 'Link cancelled'));
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not cancel link');
    } finally {
      setBusyKey('');
    }
  };

  const handleReport = async (check) => {
    const id = check?._id || check?.id;
    setBusyKey(`report:${id}`);
    try {
      const response = await downloadReport(id).unwrap();
      if (response?.blob) {
        const blob =
          response.blob.type && response.blob.type !== 'application/octet-stream'
            ? response.blob
            : new Blob([response.blob], { type: 'application/pdf' });
        saveBlobAsFile(blob, response.filename || `trustid-${id}.pdf`);
        toast.success('Report downloaded');
        return;
      }
      if (response?.json) {
        toast.error(handleApiError({ data: response.json }) || 'Report not available');
        return;
      }
      toast.error('Report not available');
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not download report');
    } finally {
      setBusyKey('');
    }
  };

  const handleSubmitDbs = async () => {
    if (!dbsCheck || !dbsConsent) return;
    if (!canAdminSubmitDbs(dbsCheck)) {
      toast.error(
        'DBS can only be submitted after the worker completes a TrustID check (not a manual record).'
      );
      setDbsCheck(null);
      setDbsConsent(false);
      return;
    }
    const id = dbsCheck._id || dbsCheck.id;
    setBusyKey(`dbs:${id}`);
    try {
      const response = await submitDbs({
        id,
        userId,
        ...DEFAULT_DBS_SUBMIT_BODY,
        applicationConsent: true,
      }).unwrap();
      toast.success(pickApiToastMessage(response, 'DBS application submitted'));
      setDbsCheck(null);
      setDbsConsent(false);
    } catch (err) {
      toast.error(handleApiError(err) || err?.data?.message || 'Could not submit DBS');
      setDbsCheck(null);
      setDbsConsent(false);
    } finally {
      setBusyKey('');
    }
  };

  const openReview = (check) => {
    setReviewForm({
      decision: 'approve',
      outcome: 'continuous',
      followUpDate: '',
      stage: 'clear',
      note: '',
    });
    setReviewTarget(check);
  };

  const handleReview = async () => {
    const id = reviewTarget?._id || reviewTarget?.id;
    if (!id) return;

    if (reviewForm.decision === 'reject' && !String(reviewForm.note || '').trim()) {
      toast.error('Add a note explaining the rejection');
      return;
    }

    if (reviewForm.decision === 'approve' && reviewForm.outcome === 'time_limited' && !reviewForm.followUpDate) {
      toast.error('Follow-up date is required for time-limited Right to Work');
      return;
    }

    const body =
      reviewForm.decision === 'reject'
        ? { decision: 'reject', note: String(reviewForm.note || '').trim() }
        : {
            decision: 'approve',
            rightToWork: {
              outcome: reviewForm.outcome,
              followUpDate:
                reviewForm.outcome === 'time_limited' ? reviewForm.followUpDate : null,
            },
            dbs: { stage: reviewForm.stage },
            note: String(reviewForm.note || '').trim(),
          };

    setBusyKey(`review:${id}`);
    try {
      const response = await reviewCheck({ id, userId, ...body }).unwrap();
      toast.success(
        pickApiToastMessage(
          response,
          reviewForm.decision === 'approve' ? 'Submission approved' : 'Submission rejected'
        )
      );
      setReviewTarget(null);
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not save review decision');
    } finally {
      setBusyKey('');
    }
  };

  const handleRecordManual = async () => {
    const body = {
      rightToWork: { outcome: manualForm.outcome },
      dbs: {
        stage: manualForm.stage,
        ...(manualForm.certificateNumber
          ? { certificateNumber: manualForm.certificateNumber.trim() }
          : {}),
      },
      ...(manualForm.note.trim() ? { note: manualForm.note.trim() } : {}),
    };
    if (manualForm.outcome === 'time_limited') {
      if (!manualForm.followUpDate) {
        toast.error('Follow-up date is required for time-limited Right to Work');
        return;
      }
      body.rightToWork.followUpDate = manualForm.followUpDate;
    }

    try {
      const response = await recordManual({ userId, ...body }).unwrap();
      toast.success(response?.message || pickApiToastMessage(response, 'Verification result recorded.'));
      setManualOpen(false);
    } catch (err) {
      toast.error(handleApiError(err) || 'Could not record manual result');
    }
  };

  if (!userId) return null;

  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h6">Right to Work & DBS</Typography>
            <Typography variant="body2" color="text.secondary">
              TrustID verification history for this nurse.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => setManualOpen(true)}
              startIcon={<Iconify icon="solar:pen-bold" width={18} />}
            >
              Record manual result
            </Button>
            <LoadingButton
              size="small"
              variant="contained"
              loading={isSending}
              disabled={!canSend || isSending}
              onClick={handleSendLink}
              startIcon={<Iconify icon="solar:letter-bold" width={18} />}
            >
              Send link
            </LoadingButton>
          </Stack>
        </Stack>

        {isLoading ? <ModuleLoading /> : null}

        {isError && !data ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => refetch()}>
                Retry
              </Button>
            }
          >
            {handleApiError(error) || 'Could not load TrustID data.'}
          </Alert>
        ) : null}

        {!isLoading && data ? (
          <>
            {!verified ? (
              <Alert severity="warning">
                This nurse is not verified for Right to Work / DBS yet
                {trustId.checkStatus === 'completed' && trustId.dbs?.status === 'submitted'
                  ? ' — RTW is approved but DBS is still in progress (submitted).'
                  : '. Review a manual submission, send a TrustID link, or record a manual result.'}
              </Alert>
            ) : (
              <Alert severity="success">Verified — this nurse can bid and be booked for shifts.</Alert>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} flexWrap="wrap" useFlexGap>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Verified
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  {verified ? (
                    <Label variant="soft" color="success">
                      true
                    </Label>
                  ) : (
                    <Label variant="soft" color="info">
                      false
                    </Label>
                  )}
                </Box>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Right to Work
                </Typography>
                <Typography variant="subtitle2">
                  {formatRightToWorkLabel(trustId.rightToWork)}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  status: {trustId.rightToWork?.status || '—'}
                  {trustId.rightToWork?.valid != null
                    ? ` · valid: ${String(trustId.rightToWork.valid)}`
                    : ''}
                  {trustId.rightToWork?.followUpDate
                    ? ` · followUp: ${formatTrustIdDate(trustId.rightToWork.followUpDate)}`
                    : ''}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  DBS
                </Typography>
                <Typography variant="subtitle2">{formatDbsLabel(trustId.dbs)}</Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  status: {trustId.dbs?.status || trustId.dbs?.stage || '—'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Check status
                </Typography>
                <Typography variant="subtitle2">
                  {formatCheckStatusLabel(trustId.checkStatus || data?.latestCheck?.status)}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  checkStatus: {trustId.checkStatus || data?.latestCheck?.status || '—'}
                </Typography>
              </Box>
            </Stack>
          </>
        ) : null}

        {!isLoading && checks.length ? (
          <TableContainer sx={{ borderRadius: 1, border: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Scrollbar>
              <Table size="small" sx={{ minWidth: 880 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Provider</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>RTW outcome</TableCell>
                    <TableCell>DBS stage</TableCell>
                    <TableCell>Review</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {checks.map((check) => {
                    const id = check._id || check.id;
                    const rtw = check.rightToWork || check.rtw || {};
                    const dbs = check.dbs || {};
                    const rtwValue = rtw.outcome || rtw.status || '';
                    const dbsValue = dbs.stage || dbs.status || '';
                    return (
                      <TableRow key={id} hover>
                        <TableCell>
                          {formatTrustIdDateTime(
                            rtw.decidedAt || check.sentAt || check.createdAt
                          ) || '—'}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {check.provider || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatCheckStatusLabel(check.status)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {check.status || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{formatRightToWorkLabel(rtw)}</Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            outcome: {rtwValue || '—'}
                            {rtw.valid != null ? ` · valid: ${String(rtw.valid)}` : ''}
                          </Typography>
                          {rtw.followUpDate ? (
                            <Typography variant="caption" display="block" color="text.secondary">
                              followUpDate: {formatTrustIdDate(rtw.followUpDate)}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{formatDbsLabel(dbs)}</Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            stage: {dbsValue || '—'}
                          </Typography>
                          {dbs.certificateNumber ? (
                            <Typography variant="caption" display="block" color="text.secondary">
                              cert: {dbs.certificateNumber}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          {check.needsAdminReview ? (
                            <Label variant="soft" color="error">
                              Needs review
                            </Label>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              false
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap', verticalAlign: 'middle' }}>
                          <CheckActions
                            check={check}
                            busyKey={busyKey}
                            onRefresh={handleRefresh}
                            onCancel={handleCancel}
                            onReport={handleReport}
                            onReview={openReview}
                            onDbs={(row) => {
                              setDbsConsent(false);
                              setDbsCheck(row);
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Scrollbar>
          </TableContainer>
        ) : null}

        {!isLoading && data && !checks.length ? (
          <Typography variant="body2" color="text.secondary">
            No TrustID checks yet. Send a link or record a manual result.
          </Typography>
        ) : null}
      </Stack>

      <Dialog
        open={Boolean(dbsCheck)}
        onClose={() => {
          if (busyKey.startsWith('dbs:')) return;
          setDbsCheck(null);
          setDbsConsent(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Submit DBS application</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Submits the Enhanced DBS application for this completed TrustID check.
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={dbsConsent}
                  onChange={(event) => setDbsConsent(event.target.checked)}
                />
              }
              label="I confirm application consent has been obtained"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            onClick={() => {
              setDbsCheck(null);
              setDbsConsent(false);
            }}
            disabled={busyKey.startsWith('dbs:')}
          >
            Cancel
          </Button>
          <LoadingButton
            variant="contained"
            loading={busyKey.startsWith('dbs:')}
            disabled={!dbsConsent}
            onClick={handleSubmitDbs}
          >
            Submit DBS
          </LoadingButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(reviewTarget)}
        onClose={() => {
          if (isReviewing || busyKey.startsWith('review:')) return;
          setReviewTarget(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Review manual submission</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {(reviewRtwDocs.length || reviewDbsDocs.length) ? (
              <Stack spacing={1.25}>
                {reviewRtwDocs.length ? (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Right to Work documents
                      {reviewTarget?.manual?.rightToWork?.documentType
                        ? ` · ${reviewTarget.manual.rightToWork.documentType}`
                        : ''}
                    </Typography>
                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                      {reviewRtwDocs.map((doc) => (
                        <Link key={doc.url} href={doc.url} target="_blank" rel="noopener" variant="body2">
                          {doc.label}
                        </Link>
                      ))}
                    </Stack>
                  </Box>
                ) : null}
                {reviewDbsDocs.length ? (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      DBS documents
                      {reviewTarget?.manual?.dbs?.certificateNumber
                        ? ` · ${reviewTarget.manual.dbs.certificateNumber}`
                        : ''}
                    </Typography>
                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                      {reviewDbsDocs.map((doc) => (
                        <Link key={doc.url} href={doc.url} target="_blank" rel="noopener" variant="body2">
                          {doc.label}
                        </Link>
                      ))}
                    </Stack>
                  </Box>
                ) : null}
              </Stack>
            ) : (
              <Alert severity="info">No document URLs on this check.</Alert>
            )}

            <TextField
              select
              label="Decision"
              value={reviewForm.decision}
              onChange={(event) =>
                setReviewForm((prev) => ({ ...prev, decision: event.target.value }))
              }
              fullWidth
            >
              <MenuItem value="approve">Approve</MenuItem>
              <MenuItem value="reject">Reject</MenuItem>
            </TextField>

            {reviewForm.decision === 'approve' ? (
              <>
                <TextField
                  select
                  label="Right to Work outcome"
                  value={reviewForm.outcome}
                  onChange={(event) =>
                    setReviewForm((prev) => ({ ...prev, outcome: event.target.value }))
                  }
                  fullWidth
                >
                  {RTW_OUTCOMES.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>

                {reviewForm.outcome === 'time_limited' ? (
                  <TextField
                    type="date"
                    label="Follow-up date"
                    value={reviewForm.followUpDate}
                    onChange={(event) =>
                      setReviewForm((prev) => ({ ...prev, followUpDate: event.target.value }))
                    }
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                ) : null}

                <TextField
                  select
                  label="DBS stage"
                  value={reviewForm.stage}
                  onChange={(event) =>
                    setReviewForm((prev) => ({ ...prev, stage: event.target.value }))
                  }
                  fullWidth
                >
                  <MenuItem value="clear">Clear</MenuItem>
                  <MenuItem value="not_clear">Not clear</MenuItem>
                </TextField>
              </>
            ) : null}

            <TextField
              label={reviewForm.decision === 'reject' ? 'Rejection reason' : 'Note (optional)'}
              value={reviewForm.note}
              onChange={(event) =>
                setReviewForm((prev) => ({ ...prev, note: event.target.value }))
              }
              multiline
              minRows={2}
              fullWidth
              required={reviewForm.decision === 'reject'}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            onClick={() => setReviewTarget(null)}
            disabled={isReviewing || busyKey.startsWith('review:')}
          >
            Cancel
          </Button>
          <LoadingButton
            variant="contained"
            color={reviewForm.decision === 'reject' ? 'error' : 'primary'}
            loading={isReviewing || busyKey.startsWith('review:')}
            onClick={handleReview}
          >
            {reviewForm.decision === 'reject' ? 'Reject' : 'Approve'}
          </LoadingButton>
        </DialogActions>
      </Dialog>

      <Dialog
        open={manualOpen}
        onClose={() => {
          if (isRecording) return;
          setManualOpen(false);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Record manual result</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              select
              label="Right to Work outcome"
              value={manualForm.outcome}
              onChange={(event) =>
                setManualForm((prev) => ({ ...prev, outcome: event.target.value }))
              }
              fullWidth
            >
              {RTW_OUTCOMES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            {manualForm.outcome === 'time_limited' ? (
              <TextField
                type="date"
                label="Follow-up date"
                value={manualForm.followUpDate}
                onChange={(event) =>
                  setManualForm((prev) => ({ ...prev, followUpDate: event.target.value }))
                }
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            ) : null}

            <TextField
              select
              label="DBS stage"
              value={manualForm.stage}
              onChange={(event) =>
                setManualForm((prev) => ({ ...prev, stage: event.target.value }))
              }
              fullWidth
            >
              {DBS_STAGES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Certificate number"
              value={manualForm.certificateNumber}
              onChange={(event) =>
                setManualForm((prev) => ({ ...prev, certificateNumber: event.target.value }))
              }
              fullWidth
            />

            <TextField
              label="Note"
              value={manualForm.note}
              onChange={(event) =>
                setManualForm((prev) => ({ ...prev, note: event.target.value }))
              }
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setManualOpen(false)} disabled={isRecording}>
            Cancel
          </Button>
          <LoadingButton variant="contained" loading={isRecording} onClick={handleRecordManual}>
            Save
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
