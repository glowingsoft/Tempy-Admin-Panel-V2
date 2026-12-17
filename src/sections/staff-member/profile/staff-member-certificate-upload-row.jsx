import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

import { Iconify } from 'src/components/iconify';
import { useViewOnly } from 'src/hooks/use-view-only';
import {
  createPendingUpload,
  isPendingUploadFile,
  revokePendingUploadPreview,
} from 'src/utils/deferred-upload';

// ----------------------------------------------------------------------

export const CERTIFICATE_ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
};

function getFileName(file) {
  if (!file) return 'file';
  if (typeof file === 'string') return file.split('/').pop() || file;
  return file.name || file.originalName || file.fileName || 'file';
}

function getFileExt(file) {
  const name = getFileName(file).toLowerCase();
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx + 1) : '';
}

function FileTypeIcon({ file, width = 16 }) {
  const ext = getFileExt(file);
  const icon =
    ext === 'pdf'
      ? 'solar:file-text-bold'
      : ext === 'doc' || ext === 'docx'
        ? 'solar:document-text-bold'
        : ext === 'jpg' || ext === 'jpeg' || ext === 'png'
          ? 'solar:gallery-bold'
          : 'solar:document-bold';

  return <Iconify icon={icon} width={width} />;
}

export function StaffMemberCertificateUploadRow({
  label,
  icon = 'solar:document-add-bold-duotone',
  files = [],
  onChange,
  helperText = 'PDF, Word or image',
}) {
  // Admin viewing the account: files can be opened, not uploaded or removed.
  const viewOnly = useViewOnly();

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (!acceptedFiles.length) return;
      const pending = acceptedFiles.map((file) => createPendingUpload(file)).filter(Boolean);
      if (pending.length) onChange?.([...files, ...pending]);
    },
    [files, onChange]
  );

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    multiple: true,
    accept: CERTIFICATE_ACCEPT,
    noClick: true,
    noKeyboard: true,
    disabled: viewOnly,
    onDrop,
  });

  return (
    <Box
      {...getRootProps()}
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: (theme) => `1px solid ${theme.vars.palette.divider}`,
        bgcolor: (theme) =>
          isDragActive
            ? varAlpha(theme.vars.palette.primary.mainChannel, 0.08)
            : 'background.paper',
      }}
    >
      <input {...getInputProps()} />

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          <Iconify icon={icon} width={22} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
            <Typography variant="subtitle2" noWrap>
              {label}
            </Typography>
            <Chip
              size="small"
              label={files.length ? `${files.length} on file` : 'Not held'}
              color={files.length ? 'success' : 'default'}
              variant="soft"
              sx={{ height: 22, fontWeight: 700, fontSize: 11 }}
            />
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {helperText}
          </Typography>
        </Box>

        {!viewOnly ? (
          <Button
            size="small"
            variant="outlined"
            onClick={open}
            startIcon={<Iconify icon="eva:cloud-upload-fill" width={16} />}
          >
            Add
          </Button>
        ) : null}
      </Stack>

      {files.length ? (
        <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1.25 }}>
          {files.map((file, index) => (
            <Chip
              key={`${getFileName(file)}-${index}`}
              size="small"
              color={isPendingUploadFile(file) ? 'primary' : 'default'}
              variant="outlined"
              icon={<FileTypeIcon file={file} />}
              label={getFileName(file)}
              onDelete={
                viewOnly
                  ? undefined
                  : () => {
                      revokePendingUploadPreview(file);
                      onChange?.(files.filter((_, i) => i !== index));
                    }
              }
              sx={{ maxWidth: 220 }}
            />
          ))}
        </Stack>
      ) : null}
    </Box>
  );
}
