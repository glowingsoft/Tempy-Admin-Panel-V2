import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';
import { alpha } from '@mui/material/styles';

import { AnimateLogo1 } from 'src/components/animate';

// ----------------------------------------------------------------------

export function LoadingScreen({ portal, sx, ...other }) {
  const content = (
    <Box
      sx={{
        px: 5,
        width: 1,
        flexGrow: 1,
        minHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
      {...other}
    >
      <AnimateLogo1 />
    </Box>
  );

  if (portal) {
    return <Portal>{content}</Portal>;
  }

  return content;
}

/**
 * In-page module loader.
 * - Default: padded block for full-module empty states / early returns.
 * - `overlay`: sits on top of a `position: relative` parent (e.g. table Card)
 *   so toolbar + table stay in place instead of being pushed down.
 */
export function ModuleLoading({ sx, overlay = false, ...other }) {
  if (overlay) {
    return (
      <Box
        role="status"
        aria-label="Loading"
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 280,
          bgcolor: (theme) => alpha(theme.palette.background.paper, 0.72),
          ...sx,
        }}
        {...other}
      >
        <AnimateLogo1 />
      </Box>
    );
  }

  return <LoadingScreen role="status" aria-label="Loading" sx={{ py: 8, ...sx }} {...other} />;
}
