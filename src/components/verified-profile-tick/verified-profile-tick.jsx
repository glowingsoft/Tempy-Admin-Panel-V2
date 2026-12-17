import Box from '@mui/material/Box';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const GREEN = '#22C55E';

/**
 * Green verified check for profile photos when API isVerified is true.
 * Place as absolute child under an avatar (bottom-center).
 */
export function VerifiedProfileTick({ size = 22, iconSize, sx, ...other }) {
  const mark = iconSize ?? Math.max(10, Math.round(size * 0.55));

  return (
    <Box
      aria-label="Verified"
      sx={{
        position: 'absolute',
        left: '50%',
        bottom: -6,
        transform: 'translateX(-50%)',
        width: size,
        height: size,
        borderRadius: '50%',
        bgcolor: GREEN,
        border: '2px solid #FFFFFF',
        display: 'grid',
        placeItems: 'center',
        boxShadow: '0 1px 4px rgba(0,0,0,0.22)',
        zIndex: 2,
        ...sx,
      }}
      {...other}
    >
      <Iconify icon="eva:checkmark-fill" width={mark} sx={{ color: 'common.white' }} />
    </Box>
  );
}

/** Wraps children (avatar) and optionally shows the green tick underneath. */
export function VerifiedProfileAvatarWrap({
  verified = false,
  size = 56,
  tickSize = 22,
  children,
  sx,
}) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        ...sx,
      }}
    >
      {children}
      {verified ? <VerifiedProfileTick size={tickSize} /> : null}
    </Box>
  );
}
