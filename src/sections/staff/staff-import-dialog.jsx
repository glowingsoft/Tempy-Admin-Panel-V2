import { useCallback, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import LoadingButton from '@mui/lab/LoadingButton';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import {
  downloadStaffImportTemplate,
  parseStaffImportCsv,
} from './staff-import-utils';

// ----------------------------------------------------------------------

/**
 * Staff CSV import preview.
 *
 * The chosen CSV is parsed locally for the preview and handed to `onImport` as
 * the raw File, so callers can post it to their own import endpoint.
 * Prefer the server template via `onDownloadTemplate`.
 *
 * `onImport` may return `true` / `{ ok: true }` to clear the file, or
 * `{ ok: false, summary }` so server skip/fail reasons can stay visible.
 */
export function StaffImportDialog({
  open,
  onClose,
  onImport,
  onDownloadTemplate,
  importing = false,
  downloadingTemplate = false,
}) {
  const [fileName, setFileName] = useState('');
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [serverFeedback, setServerFeedback] = useState(null);

  const reset = useCallback(() => {
    setFileName('');
    setFile(null);
    setRows([]);
    setErrors([]);
    setServerFeedback(null);
  }, []);

  const handleClose = () => {
    if (importing) return;
    reset();
    onClose?.();
  };

  const handleFile = async (event) => {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;

    setFileName(selected.name);
    setFile(selected);
    setServerFeedback(null);
    try {
      const text = await selected.text();
      const parsed = parseStaffImportCsv(text);
      setRows(parsed.rows);
      setErrors(parsed.errors);
    } catch {
      setRows([]);
      setErrors(['Could not read that file']);
    }
  };

  const handleDownloadTemplate = async () => {
    if (downloadingTemplate) return;
    if (onDownloadTemplate) {
      await onDownloadTemplate();
      return;
    }
    downloadStaffImportTemplate();
  };

  const roleSummary = useMemo(() => {
    const set = new Set(rows.map((row) => row.team || row.role).filter(Boolean));
    return Array.from(set);
  }, [rows]);

  const handleImport = async () => {
    if (!rows.length || importing) return;
    setServerFeedback(null);
    const result = await onImport?.(rows, file);
    const ok = result === true || result?.ok === true;
    if (ok) {
      reset();
      return;
    }
    if (result?.summary) setServerFeedback(result.summary);
  };

  const feedbackLines = useMemo(() => {
    if (!serverFeedback) return [];
    if (serverFeedback.errors?.length) return serverFeedback.errors.slice(0, 8);
    if (serverFeedback.skipMessages?.length) return serverFeedback.skipMessages.slice(0, 8);
    return [];
  }, [serverFeedback]);

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle>Import staff</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Download the server template, add one real staff member per row (unique email, valid
            branch, tax number for new nurses), then upload the CSV.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <LoadingButton
              variant="outlined"
              loading={downloadingTemplate}
              startIcon={<Iconify icon="solar:download-bold" />}
              onClick={handleDownloadTemplate}
            >
              Download template
            </LoadingButton>
            <Button
              variant="contained"
              component="label"
              startIcon={<Iconify icon="solar:upload-bold" />}
            >
              Choose CSV
              <input hidden type="file" accept=".csv,text/csv" onChange={handleFile} />
            </Button>
            {fileName ? (
              <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                {fileName}
              </Typography>
            ) : null}
          </Stack>

          {errors.length > 0 ? (
            <Box sx={{ p: 1.5, borderRadius: 1, bgcolor: 'warning.lighter' }}>
              {errors.slice(0, 8).map((error) => (
                <Typography key={error} variant="caption" display="block" color="warning.darker">
                  {error}
                </Typography>
              ))}
              {errors.length > 8 ? (
                <Typography variant="caption" color="warning.darker">
                  +{errors.length - 8} more
                </Typography>
              ) : null}
            </Box>
          ) : null}

          {serverFeedback ? (
            <Alert severity={serverFeedback.outcome === 'failed' ? 'error' : 'warning'}>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                {serverFeedback.imported > 0
                  ? `Imported ${serverFeedback.imported}`
                  : 'No staff imported'}
                {serverFeedback.skipped > 0 ? ` · ${serverFeedback.skipped} skipped` : ''}
                {serverFeedback.failed > 0 ? ` · ${serverFeedback.failed} failed` : ''}
              </Typography>
              {feedbackLines.length ? (
                feedbackLines.map((line) => (
                  <Typography key={line} variant="caption" display="block">
                    {line}
                  </Typography>
                ))
              ) : (
                <Typography variant="caption" display="block">
                  Replace sample template rows with real staff details and try again.
                </Typography>
              )}
            </Alert>
          ) : null}

          {rows.length > 0 ? (
            <>
              <Typography variant="subtitle2">
                {rows.length} staff
                {roleSummary.length
                  ? ` · ${roleSummary.length} team${roleSummary.length === 1 ? '' : 's'}: ${roleSummary
                      .slice(0, 6)
                      .join(', ')}${roleSummary.length > 6 ? '…' : ''}`
                  : ''}
              </Typography>
              <Scrollbar sx={{ maxHeight: 320 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Phone</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Team</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={`${row.email}-${row.name}`}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.email || '—'}</TableCell>
                        <TableCell>{row.phone || '—'}</TableCell>
                        <TableCell>{row.role || '—'}</TableCell>
                        <TableCell>{row.team || '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Scrollbar>
            </>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Typical columns: name (or first name + last name), email, phone, role / specialty,
              team. Always prefer the downloaded server template.
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" onClick={handleClose} disabled={importing}>
          Cancel
        </Button>
        <LoadingButton
          variant="contained"
          loading={importing}
          disabled={!rows.length}
          onClick={handleImport}
        >
          Import {rows.length ? `(${rows.length})` : ''}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
