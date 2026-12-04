import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';

import { varAlpha } from 'src/theme/styles';

import { resolveUploadedAssetUrl } from 'src/store/Reducer/upload-api';

import { Iconify } from '../../iconify';

// ----------------------------------------------------------------------

export function SingleFilePreview({ file }) {
  const fileName =
    typeof file === 'string'
      ? file
      : file?.name || file?.originalName || file?.fileName || 'file';

  const previewUrl =
    typeof file === 'string'
      ? resolveUploadedAssetUrl(file) || file
      : file instanceof File
        ? URL.createObjectURL(file)
        : typeof file?.preview === 'string' && file.preview
          ? file.preview
          : file?.pendingFile instanceof File
            ? URL.createObjectURL(file.pendingFile)
            : resolveUploadedAssetUrl(file);

  return (
    <Box
      sx={{
        p: 1,
        top: 0,
        left: 0,
        width: 1,
        height: 1,
        position: 'absolute',
      }}
    >
      <Box
        component="img"
        alt={fileName}
        src={previewUrl}
        sx={{
          width: 1,
          height: 1,
          borderRadius: 1,
          objectFit: 'cover',
        }}
      />
    </Box>
  );
}

// ----------------------------------------------------------------------

export function DeleteButton({ sx, ...other }) {
  return (
    <IconButton
      size="small"
      sx={{
        top: 16,
        right: 16,
        zIndex: 9,
        position: 'absolute',
        color: (theme) => varAlpha(theme.vars.palette.common.whiteChannel, 0.8),
        bgcolor: (theme) => varAlpha(theme.vars.palette.grey['900Channel'], 0.72),
        '&:hover': { bgcolor: (theme) => varAlpha(theme.vars.palette.grey['900Channel'], 0.48) },
        ...sx,
      }}
      {...other}
    >
      <Iconify icon="mingcute:close-line" width={18} />
    </IconButton>
  );
}
