import { useCallback, useEffect, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import Avatar from '@mui/material/Avatar';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import TableContainer from '@mui/material/TableContainer';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { HEALTH_CARE_LOGO } from 'src/components/logo';
import { WORKSPACE_CHILD_BG } from 'src/layouts/staff-page-eyebrows';
import { CLIENT_FONT_STACK, CLIENT_TEXT } from 'src/theme/styles/fonts';
import { fDate } from 'src/utils/format-time';

import { VerifiedProfileTick } from 'src/components/verified-profile-tick';

import { downloadProfileSheetById, downloadStaffProfilePdfFromUrl } from './download-staff-profile-pdf';

function formatTrainingDate(value) {
  if (!value) return '—';
  return fDate(value) || String(value);
}

// ----------------------------------------------------------------------

const EMPTY_MANDATORY = {
  course: '',
  completed: '',
  refreshDue: '',
  provider: '',
  verified: 'MANUAL',
  status: 'VALID',
};

const EMPTY_ADDITIONAL = {
  title: '',
  awardingBody: '',
  date: '',
  expiry: '',
  evidence: 'On file',
};

const VERIFIED_OPTIONS = ['VERIFIED', 'MANUAL'];
const STATUS_OPTIONS = ['VALID', 'GREEN', 'NOT HELD'];

function DocBadge({ label, tone = 'success', onDark = false }) {
  if (label === '—') return '—';

  const solid =
    onDark || label === 'TRUSTID'
      ? {
          bgcolor: tone === 'danger' ? '#EF4444' : tone === 'muted' ? '#94A3B8' : '#22C55E',
          color: tone === 'muted' ? '#0F172A' : '#FFFFFF',
          '& .MuiChip-label': { color: 'inherit' },
        }
      : {};

  return (
    <Chip
      size="small"
      label={label}
      color={tone === 'danger' ? 'error' : tone === 'muted' ? 'default' : 'success'}
      variant={onDark || label === 'TRUSTID' ? 'filled' : 'soft'}
      sx={{
        height: 22,
        fontWeight: 800,
        fontSize: 10,
        letterSpacing: '0.04em',
        ...solid,
      }}
    />
  );
}

function badgeTone(label) {
  const key = String(label || '').toUpperCase();
  if (key === 'NOT HELD') return 'danger';
  if (key === 'MANUAL' || key === '—') return 'muted';
  return 'success';
}

function SectionBar({ title, end }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      spacing={1}
      flexWrap="wrap"
      useFlexGap
      sx={{
        px: 1.5,
        py: 0.9,
        borderRadius: 1,
        bgcolor: 'primary.dark',
        color: 'common.white',
      }}
    >
      <Typography
        sx={{
          fontFamily: CLIENT_FONT_STACK,
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Typography>
      {end}
    </Stack>
  );
}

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
          mb: 0.4,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: CLIENT_TEXT.primary, lineHeight: 1.4 }}>
        {value}
      </Typography>
    </Box>
  );
}

function SheetTable({ columns, rows }) {
  if (!rows?.length) {
    return (
      <Box
        sx={{
          py: 2.5,
          px: 2,
          borderRadius: 1.5,
          border: (t) => `1px solid ${t.vars.palette.divider}`,
          bgcolor: 'common.white',
          textAlign: 'center',
        }}
      >
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>No records yet</Typography>
      </Box>
    );
  }

  return (
    <TableContainer
      sx={{
        borderRadius: 1.5,
        border: (t) => `1px solid ${t.vars.palette.divider}`,
        bgcolor: 'common.white',
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow
            sx={{
              bgcolor: WORKSPACE_CHILD_BG,
              '& th': {
                color: CLIENT_TEXT.secondary,
                fontSize: 11,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                py: 1,
                borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
              },
            }}
          >
            {columns.map((col) => (
              <TableCell key={col.key} sx={col.width ? { width: col.width } : undefined}>
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={row.id || index}
              sx={{
                '& td': {
                  color: CLIENT_TEXT.primary,
                  fontSize: 12.5,
                  py: 1,
                  borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
                  verticalAlign: 'middle',
                },
              }}
            >
              {columns.map((col) => (
                <TableCell key={col.key}>{col.render ? col.render(row, index) : row[col.key]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function AddSectionButton({ onClick, label = 'Add' }) {
  return (
    <Button
      size="small"
      variant="contained"
      color="inherit"
      onClick={onClick}
      startIcon={<Iconify icon="mingcute:add-line" width={16} />}
      sx={{
        height: 28,
        px: 1.25,
        bgcolor: 'common.white',
        color: 'primary.dark',
        fontWeight: 800,
        fontSize: 12,
        '&:hover': { bgcolor: 'grey.100' },
      }}
    >
      {label}
    </Button>
  );
}

function TrainingAddDialog({ open, mode, values, onChange, onClose, onSubmit }) {
  const isMandatory = mode === 'mandatory';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isMandatory ? 'Add training' : 'Add additional training'}</DialogTitle>
      <DialogContent sx={{ pt: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            mt: 0.5,
          }}
        >
          {isMandatory ? (
            <>
              <TextField
                label="Course name"
                value={values.course}
                onChange={(e) => onChange('course', e.target.value)}
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
              />
              <TextField
                type="date"
                label="Completed"
                value={values.completed}
                onChange={(e) => onChange('completed', e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                type="date"
                label="Refresh due"
                value={values.refreshDue}
                onChange={(e) => onChange('refreshDue', e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Provider"
                value={values.provider}
                onChange={(e) => onChange('provider', e.target.value)}
                fullWidth
              />
              <TextField
                select
                label="Verified"
                value={values.verified}
                onChange={(e) => onChange('verified', e.target.value)}
                fullWidth
              >
                {VERIFIED_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Status"
                value={values.status}
                onChange={(e) => onChange('status', e.target.value)}
                fullWidth
              >
                {STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </>
          ) : (
            <>
              <TextField
                label="Additional training"
                value={values.title}
                onChange={(e) => onChange('title', e.target.value)}
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
              />
              <TextField
                label="Awarding body"
                value={values.awardingBody}
                onChange={(e) => onChange('awardingBody', e.target.value)}
                fullWidth
              />
              <TextField
                type="date"
                label="Date"
                value={values.date}
                onChange={(e) => onChange('date', e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                type="date"
                label="Expiry"
                value={values.expiry}
                onChange={(e) => onChange('expiry', e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Evidence"
                value={values.evidence}
                onChange={(e) => onChange('evidence', e.target.value)}
                fullWidth
              />
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onSubmit}>
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function withRowIds(rows, prefix) {
  return (Array.isArray(rows) ? rows : []).map((row, index) => ({
    ...row,
    id: row.id || `${prefix}-${index}`,
  }));
}

/**
 * Shared staff Profile Preview sheet.
 * - canAddTraining: true only on staff self-view
 * - showDownloadPdf: available for staff and supplier views
 */
export function StaffProfilePreviewSheet({
  name,
  photoURL,
  subtitle,
  details = [],
  rightToWork = {},
  dbs = {},
  mandatoryTraining: mandatoryTrainingProp = [],
  additionalTraining: additionalTrainingProp = [],
  checkLog = [],
  pdfUrl = '',
  profileId = '',
  verified = false,
  canAddTraining = false,
  showDownloadPdf = true,
  toolbarEnd = null,
}) {
  const displayName = String(name || '').trim() || 'Staff member';
  const hasPhoto = Boolean(photoURL);

  const [mandatoryTraining, setMandatoryTraining] = useState(() =>
    withRowIds(mandatoryTrainingProp, 'mt')
  );
  const [additionalTraining, setAdditionalTraining] = useState(() =>
    withRowIds(additionalTrainingProp, 'at')
  );

  useEffect(() => {
    setMandatoryTraining(withRowIds(mandatoryTrainingProp, 'mt'));
    setAdditionalTraining(withRowIds(additionalTrainingProp, 'at'));
  }, [mandatoryTrainingProp, additionalTrainingProp, name]);

  const [addMode, setAddMode] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_MANDATORY);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const openAddModal = (mode) => {
    setAddMode(mode);
    setFormValues(mode === 'mandatory' ? { ...EMPTY_MANDATORY } : { ...EMPTY_ADDITIONAL });
  };

  const closeAddModal = () => {
    setAddMode(null);
    setFormValues(EMPTY_MANDATORY);
  };

  const handleFormChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSubmit = () => {
    if (addMode === 'mandatory') {
      if (!String(formValues.course || '').trim()) {
        toast.error('Course name is required');
        return;
      }
      setMandatoryTraining((prev) => [
        ...prev,
        {
          ...formValues,
          id: `mt-${Date.now()}`,
          course: String(formValues.course).trim(),
          completed: formatTrainingDate(formValues.completed),
          refreshDue: formatTrainingDate(formValues.refreshDue),
          canRemove: true,
        },
      ]);
      toast.success('Training added');
    } else if (addMode === 'additional') {
      if (!String(formValues.title || '').trim()) {
        toast.error('Training name is required');
        return;
      }
      setAdditionalTraining((prev) => [
        ...prev,
        {
          ...formValues,
          id: `at-${Date.now()}`,
          title: String(formValues.title).trim(),
          date: formatTrainingDate(formValues.date),
          expiry: formatTrainingDate(formValues.expiry),
          canRemove: true,
        },
      ]);
      toast.success('Additional training added');
    }
    closeAddModal();
  };

  const removeMandatoryRow = (id) => {
    setMandatoryTraining((prev) => prev.filter((row) => row.id !== id));
  };

  const removeAdditionalRow = (id) => {
    setAdditionalTraining((prev) => prev.filter((row) => row.id !== id));
  };

  const handleDownloadPdf = useCallback(async () => {
    const id = String(profileId || '').trim();
    const apiPdf = String(pdfUrl || '').trim();
    if (!id && !apiPdf) {
      toast.error('PDF is not available for this staff member yet.');
      return;
    }
    if (downloadingPdf) return;

    setDownloadingPdf(true);
    try {
      // Prefer profile-sheet/:id/pdf (nurse → userId, agency/HCC → staff id)
      if (id) {
        await downloadProfileSheetById(id, { name: displayName });
      } else {
        await downloadStaffProfilePdfFromUrl(apiPdf, { name: displayName });
      }
      toast.success('PDF downloaded');
    } catch (error) {
      toast.error(error?.message || 'Could not download PDF');
    } finally {
      setDownloadingPdf(false);
    }
  }, [displayName, downloadingPdf, pdfUrl, profileId]);

  const mandatoryColumns = useMemo(
    () => [
      { key: 'course', label: 'Course' },
      { key: 'completed', label: 'Completed' },
      { key: 'refreshDue', label: 'Refresh due' },
      { key: 'provider', label: 'Provider' },
      {
        key: 'verified',
        label: 'Verified',
        render: (row) => <DocBadge label={row.verified} tone={badgeTone(row.verified)} />,
      },
      {
        key: 'status',
        label: 'Status',
        render: (row) => (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <DocBadge label={row.status} tone={badgeTone(row.status)} />
            {canAddTraining && row.canRemove ? (
              <IconButton
                size="small"
                color="error"
                onClick={() => removeMandatoryRow(row.id)}
                aria-label="Remove training row"
              >
                <Iconify icon="solar:trash-bin-trash-bold" width={16} />
              </IconButton>
            ) : null}
          </Stack>
        ),
      },
    ],
    [canAddTraining]
  );

  const additionalColumns = useMemo(
    () => [
      { key: 'title', label: 'Additional training' },
      { key: 'awardingBody', label: 'Awarding body' },
      { key: 'date', label: 'Date' },
      { key: 'expiry', label: 'Expiry' },
      {
        key: 'evidence',
        label: 'Evidence',
        render: (row) => (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Typography sx={{ fontSize: 12.5 }}>{row.evidence}</Typography>
            {canAddTraining && row.canRemove ? (
              <IconButton
                size="small"
                color="error"
                onClick={() => removeAdditionalRow(row.id)}
                aria-label="Remove additional training row"
              >
                <Iconify icon="solar:trash-bin-trash-bold" width={16} />
              </IconButton>
            ) : null}
          </Stack>
        ),
      },
    ],
    [canAddTraining]
  );

  return (
    <Box>
      {(showDownloadPdf || toolbarEnd) && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
          sx={{ mb: 1.5 }}
        >
          {toolbarEnd}
          {showDownloadPdf ? (
            <Button
              size="small"
              variant="outlined"
              disabled={downloadingPdf}
              startIcon={<Iconify icon="solar:download-minimalistic-bold" width={16} />}
              onClick={handleDownloadPdf}
            >
              {downloadingPdf ? 'Downloading…' : 'Download PDF'}
            </Button>
          ) : null}
        </Stack>
      )}

      <Box
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'common.white',
          border: (t) => `1px solid ${t.vars.palette.divider}`,
        }}
      >
        <Box
          sx={{
            p: { xs: 1.5, md: 2 },
            bgcolor: WORKSPACE_CHILD_BG,
            borderBottom: (t) => `1px solid ${t.vars.palette.divider}`,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
              <Box
                component="img"
                src={HEALTH_CARE_LOGO}
                alt="Tempy"
                sx={{
                  display: 'block',
                  width: 110,
                  height: 40,
                  objectFit: 'contain',
                  objectPosition: 'left center',
                  mb: 1,
                  ml: 0,
                  mr: 'auto',
                }}
              />
              <Typography
                sx={{
                  fontFamily: CLIENT_FONT_STACK,
                  fontSize: { xs: 22, md: 26 },
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: CLIENT_TEXT.primary,
                  textAlign: 'left',
                }}
              >
                {displayName}
              </Typography>
              <Typography sx={{ mt: 0.35, fontSize: 13.5, color: 'text.secondary', textAlign: 'left' }}>
                {subtitle}
              </Typography>
            </Box>

            <Box
              sx={{
                position: 'relative',
                width: { xs: 112, md: 128 },
                height: { xs: 112, md: 128 },
                flexShrink: 0,
                pb: verified ? 0.5 : 0,
              }}
            >
              <Box
                sx={{
                  width: 1,
                  height: 1,
                  borderRadius: 1.5,
                  border: (t) =>
                    hasPhoto
                      ? `1px solid ${t.vars.palette.divider}`
                      : `1px dashed ${t.vars.palette.divider}`,
                  bgcolor: 'common.white',
                  overflow: 'hidden',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {hasPhoto ? (
                  <Avatar
                    src={photoURL}
                    alt={displayName}
                    variant="square"
                    sx={{ width: 1, height: 1, borderRadius: 0 }}
                  />
                ) : (
                  <Typography
                    sx={{
                      color: CLIENT_TEXT.muted,
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                    }}
                  >
                    PHOTO
                  </Typography>
                )}
              </Box>
              {verified ? <VerifiedProfileTick size={22} sx={{ bottom: -6 }} /> : null}
            </Box>
          </Stack>
        </Box>

        <Stack spacing={2.25} sx={{ p: { xs: 1.75, md: 2.25 } }}>
          <Box>
            <SectionBar title="Details" />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              {details.map((item) => (
                <DetailCell key={item.label} label={item.label} value={item.value} />
              ))}
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="Right to work"
              end={
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  {rightToWork.statusNote && rightToWork.statusNote !== '—' ? (
                    <>
                      <DocBadge label="TRUSTID" onDark />
                      <Typography sx={{ fontSize: 12, color: 'common.white' }}>
                        {rightToWork.statusNote}
                      </Typography>
                    </>
                  ) : null}
                </Stack>
              }
            />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              <DetailCell label="Basis of right to work" value={rightToWork.basis || '—'} />
              <DetailCell label="Share code" value={rightToWork.shareCode || '—'} />
              <DetailCell label="Checked by" value={rightToWork.checkedBy || '—'} />
              <DetailCell label="Expiry or re-check due" value={rightToWork.expiry || '—'} />
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="DBS"
              end={
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  {dbs.statusNote && dbs.statusNote !== '—' ? (
                    <>
                      <DocBadge label="TRUSTID" onDark />
                      <Typography sx={{ fontSize: 12, color: 'common.white' }}>
                        {dbs.statusNote}
                      </Typography>
                    </>
                  ) : null}
                </Stack>
              }
            />
            <Box
              sx={{
                mt: 1.25,
                display: 'grid',
                gap: 1.75,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
              }}
            >
              <DetailCell label="Level" value={dbs.level || '—'} />
              <DetailCell label="Certificate number" value={dbs.certificateNumber || '—'} />
              <DetailCell label="Issue date" value={dbs.issueDate || '—'} />
              <DetailCell label="Update service status" value={dbs.updateService || '—'} />
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="Training, as required for this role band"
              end={
                canAddTraining ? (
                  <AddSectionButton onClick={() => openAddModal('mandatory')} label="Add" />
                ) : null
              }
            />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable columns={mandatoryColumns} rows={mandatoryTraining} />
            </Box>
          </Box>

          <Box>
            <SectionBar
              title="Additional training this worker has chosen to share"
              end={
                canAddTraining ? (
                  <AddSectionButton onClick={() => openAddModal('additional')} label="Add" />
                ) : null
              }
            />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable columns={additionalColumns} rows={additionalTraining} />
            </Box>
          </Box>

          <Box>
            <SectionBar title="Check log" />
            <Box sx={{ mt: 1.25 }}>
              <SheetTable
                columns={[
                  { key: 'date', label: 'Date' },
                  { key: 'check', label: 'Check' },
                  { key: 'checkedBy', label: 'Checked by' },
                  { key: 'method', label: 'Organisation and method' },
                ]}
                rows={checkLog}
              />
            </Box>
          </Box>
        </Stack>
      </Box>

      {canAddTraining ? (
        <TrainingAddDialog
          open={Boolean(addMode)}
          mode={addMode || 'mandatory'}
          values={formValues}
          onChange={handleFormChange}
          onClose={closeAddModal}
          onSubmit={handleAddSubmit}
        />
      ) : null}
    </Box>
  );
}
