import Button from '@mui/material/Button';

import { Iconify } from 'src/components/iconify';

import { LANDING_COLORS, LANDING_RADIUS } from './tempy-landing-theme';

const VARIANT_SX = {
  primary: {
    bgcolor: LANDING_COLORS.primary,
    color: LANDING_COLORS.white,
    border: `1px solid ${LANDING_COLORS.primary}`,
    '&:hover': { bgcolor: LANDING_COLORS.primaryDark, borderColor: LANDING_COLORS.primaryDark },
  },
  outlined: {
    bgcolor: LANDING_COLORS.white,
    color: LANDING_COLORS.navy,
    border: `1px solid ${LANDING_COLORS.border}`,
    '&:hover': { bgcolor: LANDING_COLORS.primarySofter, borderColor: LANDING_COLORS.primary },
  },
  white: {
    bgcolor: LANDING_COLORS.white,
    color: LANDING_COLORS.navy,
    border: `1px solid ${LANDING_COLORS.white}`,
    '&:hover': { bgcolor: LANDING_COLORS.primarySoft },
  },
};

export function TempyLandingButton({
  tone = 'primary',
  arrow = false,
  size = 'large',
  children,
  sx,
  ...other
}) {
  return (
    <Button
      disableElevation
      endIcon={arrow ? <Iconify icon="solar:arrow-right-linear" width={18} /> : undefined}
      sx={{
        borderRadius: LANDING_RADIUS.pill,
        px: size === 'small' ? 2.25 : 3,
        py: size === 'small' ? 0.75 : 1.25,
        fontSize: size === 'small' ? 14 : 15,
        fontWeight: 700,
        textTransform: 'none',
        whiteSpace: 'nowrap',
        boxShadow: 'none',
        transition: 'background-color 0.2s, border-color 0.2s',
        ...VARIANT_SX[tone],
        ...sx,
      }}
      {...other}
    >
      {children}
    </Button>
  );
}
