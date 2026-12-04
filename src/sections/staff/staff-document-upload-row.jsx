import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useFormContext, useFormState } from 'react-hook-form';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import {
  formatOversizedUploadMessage,
  partitionUploadFilesBySize,
} from 'src/store/Reducer/upload-api';
import {
  createPendingUpload,
  revokePendingUploadPreview,
} from 'src/utils/deferred-upload';

const DOCUMENT_ICONS = {
  'Government-issued ID': 'solar:card-bold-duotone',
  'Nursing Degree / Diploma': 'solar:diploma-bold-duotone',
  'Certifications (BLS, ACLS, First Aid)': 'solar:medal-ribbons-star-bold-duotone',
};

export const STAFF_DOCUMENT_ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

function getDocumentIcon(label) {
  return DOCUMENT_ICONS[label] || 'solar:document-add-bold-duotone';
}

function getFileName(file) {
  if (!file) return 'file';
  if (typeof file === 'string') {
    try {
      const path = file.split('?')[0];
      return decodeURIComponent(path.split('/').pop() || file);
    } catch {
      return file.split('/').pop() || file;
    }
  }
  return (
    file.originalName ||
    file.fileName ||
    file.name ||
    (typeof file.file === 'string' && !/^https?:\/\//i.test(file.file) ? file.file : '') ||
    getFileName(file.fileUrl || file.url || '') ||
    'file'
  );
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
        : 'solar:document-bold';

  return <Iconify icon={icon} width={width} />;
}

export function StaffDocumentUploadRow({
  name,
  label,
  existingFiles = [],
  onRemove,
  helperText = 'Upload PDF or Word document',
  accept = STAFF_DOCUMENT_ACCEPT,
}) {
  const { watch, setValue, control } = useFormContext();
  const { errors } = useFormState({ control, name });
  const errorMessage = errors?.[name]?.message;
  const uploadedFiles = watch(name) || [];

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (!acceptedFiles.length) return;

      const { accepted, oversized } = partitionUploadFilesBySize(acceptedFiles);
      if (oversized.length) {
        toast.error(formatOversizedUploadMessage(oversized));
      }
      if (!accepted.length) return;

      const pending = accepted.map((file) => createPendingUpload(file)).filter(Boolean);
      if (pending.length) {
        setValue(name, [...uploadedFiles, ...pending], {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    },
    [name, setValue, uploadedFiles]
  );

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    multiple: true,
    accept,
    noClick: true,
    noKeyboard: true,
    onDrop,
  });

  const hasFiles = existingFiles.length > 0 || uploadedFiles.length > 0;

  return (
    <Box
      {...getRootProps()}
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: (theme) =>
          `1px solid ${errorMessage ? theme.vars.palette.error.main : theme.vars.palette.divider
          }`,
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
          <Iconify icon={getDocumentIcon(label)} width={22} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {label}
          </Typography>
          <Typography variant="caption" color={errorMessage ? 'error.main' : 'text.secondary'}>
            {errorMessage || helperText}
          </Typography>
        </Box>

        <Button
          size="small"
          variant="outlined"
          onClick={open}
          startIcon={<Iconify icon="eva:cloud-upload-fill" width={16} />}
        >
          Add
        </Button>
      </Stack>

      {hasFiles ? (
        <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1.25 }}>
          {existingFiles.map((file, index) => (
            <Chip
              key={`existing-${getFileName(file)}-${index}`}
              size="small"
              icon={<FileTypeIcon file={file} />}
              label={getFileName(file)}
              onDelete={onRemove ? () => onRemove(file, index) : undefined}
              sx={{ maxWidth: 220 }}
            />
          ))}
          {uploadedFiles.map((file, index) => (
            <Chip
              key={`uploaded-${getFileName(file)}-${index}`}
              size="small"
              color="primary"
              variant="outlined"
              icon={<FileTypeIcon file={file} />}
              label={getFileName(file)}
              onDelete={() => {
                revokePendingUploadPreview(file);
                const next = uploadedFiles.filter((_, i) => i !== index);
                setValue(name, next, { shouldValidate: true, shouldDirty: true });
              }}
              sx={{ maxWidth: 220 }}
            />
          ))}
        </Stack>
      ) : null}
    </Box>
  );
}
