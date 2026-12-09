import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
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
  useSendAdminTrustIdCheckMutation,
  useSubmitAdminTrustIdDbsMutation,
} from 'src/store/Reducer/trustid-api';

import {
  DEFAULT_DBS_SUBMIT_BODY,
  canAdminCancelCheck,
  canAdminDownloadReport,
  canAdminRefreshCheck,
  canAdminSendTrustIdLink,
  canAdminSubmitDbs,
  formatCheckStatusLabel,
  formatDbsLabel,
  formatRightToWorkLabel,
  formatTrustIdDate,
  formatTrustIdDateTime,
} from 'src/sections/trust-id/trust-id-utils';

// ----------------------------------------------------------------------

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

function CheckActions({
  check,
  busyKey,
  onRefresh,
  onCancel,
  onReport,
  onDbs,
}) {
  const id = check?._id || check?.id;
  const actions = [];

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
        color="warning"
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

  const [busyKey, setBusyKey] = useState('');
  const [dbsCheck, setDbsCheck] = useState(null);
  const [dbsConsent, setDbsConsent] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    outcome: 'continuous',
    followUpDate: '',
    stage: 'clear',
    certificateNumber: '',
    note: '',
  });

  const trustId = data?.trustId || {};
  const checks = useMemo(() => (Array.isArray(data?.checks) ? data.checks : []), [data?.checks]);
  const canSend = canAdminSendTrustIdLink(checks);

  const handleSendLink = async () => {
    try {
      const response = await sendCheck(userId).unwrap();
      toast.success(pickApiToastMessage(response, 'TrustID link sent'));
      // invalidatesTags refetches TrustID status — no extra user/profile calls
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
      // Surface BE copy as-is (e.g. 409 "The worker has not started this verification yet.")
      toast.error(handleApiError(err) || err?.data?.message || 'Could not submit DBS');
      setDbsCheck(null);
      setDbsConsent(false);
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
      // Cache patched in mutation onQueryStarted; invalidatesTags refreshes list.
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
            {!trustId.cleared ? (
              <Alert severity="warning">
                This nurse is not cleared for Right to Work / DBS yet
                {trustId.checkStatus === 'completed' && trustId.dbs?.status === 'submitted'
                  ? ' — RTW is approved but DBS is still in progress (submitted).'
                  : '. Send a TrustID link or record a manual result.'}
              </Alert>
            ) : (
              <Alert severity="success">Cleared — this nurse can bid and be booked for shifts.</Alert>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} flexWrap="wrap" useFlexGap>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Cleared
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  {trustId.cleared ? (
                    <Label variant="soft" color="success">
                      true
                    </Label>
                  ) : (
                    <Label variant="soft" color="warning">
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
