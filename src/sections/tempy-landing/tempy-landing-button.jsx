import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { Iconify } from 'src/components/iconify';

import { LANDING_FONTS, LANDING_COLORS, LANDING_RADIUS, LANDING_SHADOWS } from './tempy-landing-theme';

const VARIANT_SX = {
  // bg-tempy-blue text-white hover:bg-tempy-navy
  primary: {
    bgcolor: LANDING_COLORS.primary,
    color: LANDING_COLORS.white,
    border: '1px solid transparent',
    '&:hover': { bgcolor: LANDING_COLORS.navy },
  },
  // border border-slate-300 bg-white/70 text-tempy-navy hover:border-tempy-blue hover:bg-white
  outlined: {
    bgcolor: 'rgba(255, 255, 255, 0.7)',
    color: LANDING_COLORS.navy,
    border: `1px solid ${LANDING_COLORS.slate300}`,
    '&:hover': { bgcolor: LANDING_COLORS.white, borderColor: LANDING_COLORS.primary },
  },
  // bg-white text-tempy-navy hover:bg-sky-100
  white: {
    bgcolor: LANDING_COLORS.white,
    color: LANDING_COLORS.navy,
    border: '1px solid transparent',
    '&:hover': { bgcolor: LANDING_COLORS.sky100 },
  },
};

/**
 * size="large": px-6 py-3.5 font-bold (16px)
 * size="medium": px-6 py-3 font-bold (16px)
 * size="small": px-5 py-2.5 text-sm font-bold
 */
const SIZE_SX = {
  large: { px: 3, py: 0, minHeight: 52, fontSize: 16 },
  medium: { px: 3, py: 0, minHeight: 48, fontSize: 16 },
  small: { px: { xs: 2, sm: 2.5 }, py: 0, minHeight: 40, fontSize: 14 },
};

export function TempyLandingButton({
  tone = 'primary',
  arrow = false,
  size = 'large',
  elevated = false,
  children,
  sx,
  ...other
}) {
  const iconSize = size === 'small' ? 16 : 18;

  return (
    <Button
      disableElevation
      disableRipple
      sx={{
        minWidth: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: LANDING_RADIUS.pill,
        fontFamily: LANDING_FONTS.body,
        fontWeight: 700,
        textTransform: 'none',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        boxShadow: elevated ? LANDING_SHADOWS.lgBlue : 'none',
        transition: 'background-color 0.15s, border-color 0.15s, transform 0.15s',
        ...SIZE_SX[size],
        ...VARIANT_SX[tone],
        ...(elevated && {
          '&:hover': {
            ...VARIANT_SX[tone]['&:hover'],
            transform: 'translateY(-2px)',
            boxShadow: LANDING_SHADOWS.lgBlue,
          },
        }),
        ...sx,
      }}
      {...other}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          lineHeight: 1,
        }}
      >
        <Box component="span" sx={{ display: 'block', lineHeight: 1.25 }}>
          {children}
        </Box>
        {arrow ? (
          <Iconify
            icon="tempy:arrow-right"
            width={iconSize}
            sx={{ flexShrink: 0, display: 'block', lineHeight: 0, position: 'relative', top: '1.5px' }}
          />
        ) : null}
      </Box>
    </Button>
  );
}
