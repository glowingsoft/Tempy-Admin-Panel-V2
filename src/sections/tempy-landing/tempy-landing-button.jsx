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
  large: { px: 3, py: 1.75, fontSize: 16, lineHeight: '24px' },
  medium: { px: 3, py: 1.5, fontSize: 16, lineHeight: '24px' },
  small: { px: { xs: 2, sm: 2.5 }, py: 1.25, fontSize: 14, lineHeight: '20px' },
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
  return (
    <Button
      disableElevation
      disableRipple
      endIcon={arrow ? <Iconify icon="tempy:arrow-right" width={size === 'small' ? 16 : 18} /> : undefined}
      sx={{
        minWidth: 0,
        gap: 1,
        borderRadius: LANDING_RADIUS.pill,
        fontFamily: LANDING_FONTS.body,
        fontWeight: 700,
        textTransform: 'none',
        whiteSpace: 'nowrap',
        boxShadow: elevated ? LANDING_SHADOWS.lgBlue : 'none',
        transition: 'background-color 0.15s, border-color 0.15s, transform 0.15s',
        '& .MuiButton-endIcon': { m: 0 },
        '& .MuiButton-startIcon': { m: 0 },
        ...SIZE_SX[size],
        ...VARIANT_SX[tone],
        ...(elevated && {
          '&:hover': { ...VARIANT_SX[tone]['&:hover'], transform: 'translateY(-2px)', boxShadow: LANDING_SHADOWS.lgBlue },
        }),
        ...sx,
      }}
      {...other}
    >
      {children}
    </Button>
  );
}
