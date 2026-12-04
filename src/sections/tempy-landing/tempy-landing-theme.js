

import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';

export const LANDING_FONTS = {
  heading: '"Manrope", ui-sans-serif, system-ui, sans-serif',
  body: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

export const LANDING_COLORS = {
  navy: '#0B3D70',
  primary: '#1D72BD',
  sky: '#A8DCF8',
  ice: '#EFF8FD',
  ink: '#142B40',

  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CAD5E2',
  slate400: '#90A1B9',
  slate500: '#62748E',
  slate600: '#45556C',
  slate700: '#314158',
  slate950: '#020618',
  sky50: '#F0F9FF',
  sky100: '#DFF2FE',
  sky200: '#B8E6FE',
  sky300: '#74D4FF',
  blue100: '#DBEAFE',

  white: '#FFFFFF',
};

export const LANDING_GRADIENTS = {
  hero: `linear-gradient(to bottom right, ${LANDING_COLORS.white}, ${LANDING_COLORS.ice}, ${LANDING_COLORS.sky100})`,
  workflowBanner: `linear-gradient(to bottom right, ${LANDING_COLORS.navy}, ${LANDING_COLORS.primary})`,
};

export const LANDING_SHADOWS = {
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  lgBlue: '0 10px 15px -3px rgba(28, 57, 142, 0.15), 0 4px 6px -4px rgba(28, 57, 142, 0.15)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  heroImage: '0 25px 50px -12px rgba(11, 61, 112, 0.15)',
};

export const LANDING_RADIUS = {
  xl: '12px',
  '2xl': '16px',
  '3xl': '24px',
  banner: '32px',
  pill: '999px',
};

export const LANDING_NAV_HEIGHT = 68;

export const LANDING_CONTAINER_SX = {
  width: 1,
  maxWidth: 1280 + 64,
  mx: 'auto',
  px: { xs: 2.5, sm: 4 },
};

export const LANDING_SECTION_PADDING_SX = {
  py: { xs: 10, sm: 12 },
};

export const LANDING_TYPE = {
  h1: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: { xs: 36, sm: 48, lg: 60 },
    lineHeight: 1.07,
    fontWeight: 800,
    letterSpacing: '-0.025em',
  },
  h2: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: { xs: 30, sm: 36 },
    lineHeight: { xs: 1.2, sm: 1.11 },
    fontWeight: 800,
    letterSpacing: '-0.025em',
  },
  cardTitle: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: 18,
    lineHeight: 1.55,
    fontWeight: 700,
  },
  body: {
    fontSize: 16,
    lineHeight: '28px',
  },
  small: {
    fontSize: 14,
    lineHeight: '24px',
  },
};

export const landingEyebrowSx = {
  fontSize: 12,
  lineHeight: '16px',
  fontWeight: 800,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: LANDING_COLORS.primary,
};

export const landingCardSx = {
  height: 1,
  p: 3,
  bgcolor: LANDING_COLORS.white,
  border: `1px solid ${LANDING_COLORS.slate200}`,
  borderRadius: LANDING_RADIUS['3xl'],
  boxShadow: LANDING_SHADOWS.sm,
};

export const landingIconBadgeSx = {
  width: 48,
  height: 48,
  flexShrink: 0,
  display: 'grid',
  placeItems: 'center',
  borderRadius: LANDING_RADIUS['2xl'],
  bgcolor: LANDING_COLORS.ice,
  color: LANDING_COLORS.primary,
};

export const landingArrowLinkSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  fontSize: 14,
  lineHeight: '20px',
  fontWeight: 700,
  color: LANDING_COLORS.primary,
  transition: 'color 0.15s',
  '&:hover': { color: LANDING_COLORS.navy },
};


export const landingSectionAnchorSx = {
  scrollMarginTop: `${LANDING_NAV_HEIGHT - 1}px`,
};
