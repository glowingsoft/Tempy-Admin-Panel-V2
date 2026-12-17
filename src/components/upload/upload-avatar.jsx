import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

import { resolveProfileAssetUrl } from 'src/store/Reducer/upload-api';

import { Image } from '../image';
import { Iconify } from '../iconify';
import { VerifiedProfileTick } from '../verified-profile-tick';
import { RejectionFiles } from './components/rejection-files';

// ----------------------------------------------------------------------

export function UploadAvatar({
  sx,
  error,
  value,
  disabled,
  helperText,
  verified = false,
  ...other
}) {
  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    multiple: false,
    disabled,
    accept: { 'image/*': [] },
    ...other,
  });

  const hasFile = !!value;

  const hasError = isDragReject || !!error;

  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (typeof value === 'string') {
      setPreview(resolveProfileAssetUrl(value) || value);
    } else if (value instanceof File) {
      setPreview(URL.createObjectURL(value));
    } else if (typeof value?.preview === 'string' && value.preview) {
      setPreview(value.preview);
    } else if (value?.pendingFile instanceof File) {
      setPreview(URL.createObjectURL(value.pendingFile));
    } else if (value?.fileUrl) {
      setPreview(resolveProfileAssetUrl(value.fileUrl) || String(value.fileUrl));
    } else if (typeof value?.file === 'string') {
      setPreview(resolveProfileAssetUrl(value.file) || value.file);
    } else {
      setPreview('');
    }
  }, [value]);

  const renderPreview = hasFile && (
    <Image alt="avatar" src={preview} sx={{ width: 1, height: 1, borderRadius: '50%' }} />
  );

  const renderPlaceholder = (
    <Box
      className="upload-placeholder"
      sx={{
        top: 0,
        gap: 1,
        left: 0,
        width: 1,
        height: 1,
        zIndex: 9,
        display: 'flex',
        borderRadius: '50%',
        position: 'absolute',
        alignItems: 'center',
        color: 'text.disabled',
        flexDirection: 'column',
        justifyContent: 'center',
        bgcolor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
        transition: (theme) =>
          theme.transitions.create(['opacity'], { duration: theme.transitions.duration.shorter }),
        '&:hover': { opacity: 0.72 },
        ...(hasError && {
          color: 'error.main',
          bgcolor: (theme) => varAlpha(theme.vars.palette.error.mainChannel, 0.08),
        }),
        ...(hasFile && {
          zIndex: 9,
          opacity: 0,
          color: 'common.white',
          bgcolor: (theme) => varAlpha(theme.vars.palette.grey['900Channel'], 0.64),
        }),
      }}
    >
      <Iconify icon="solar:camera-add-bold" width={32} />

      <Typography variant="caption">{hasFile ? 'Update photo' : 'Upload photo'}</Typography>
    </Box>
  );

  const renderContent = (
    <Box
      sx={{
        width: 1,
        height: 1,
        overflow: 'hidden',
        borderRadius: '50%',
        position: 'relative',
      }}
    >
      {renderPreview}
      {renderPlaceholder}
    </Box>
  );

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          width: 'fit-content',
          m: 'auto',
          pb: verified ? 1 : 0,
        }}
      >
        <Box
          {...getRootProps()}
          data-no-preview
          sx={{
            p: 1,
            m: 0,
            width: 144,
            height: 144,
            cursor: 'pointer',
            overflow: 'hidden',
            borderRadius: '50%',
            border: (theme) => `1px dashed ${varAlpha(theme.vars.palette.grey['500Channel'], 0.2)}`,
            ...(isDragActive && { opacity: 0.72 }),
            ...(disabled && { opacity: 0.48, pointerEvents: 'none' }),
            ...(hasError && { borderColor: 'error.main' }),
            ...(hasFile && {
              ...(hasError && {
                bgcolor: (theme) => varAlpha(theme.vars.palette.error.mainChannel, 0.08),
              }),
              '&:hover .upload-placeholder': { opacity: 1 },
            }),
            ...sx,
          }}
        >
          <input {...getInputProps()} />

          {renderContent}
        </Box>
        {verified ? <VerifiedProfileTick size={22} sx={{ bottom: 0 }} /> : null}
      </Box>

      {helperText && helperText}

      <RejectionFiles files={fileRejections} />
    </>
  );
}
