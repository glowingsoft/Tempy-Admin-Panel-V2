/**
 * Tempy landing page theme.
 *
 * Self-contained design tokens for the public landing page only.
 * Nothing here touches the global MUI theme (src/theme), so dashboards,
 * auth pages and legal pages are unaffected.
 *
 * Values mirror the client's reference site (Tailwind v4 build): the `tempy-*`
 * brand colors plus the Tailwind slate / sky / blue shades it uses, converted to hex.
 * Tailwind's spacing unit is 4px, which equals MUI's spacing unit of 8px / 2, so a
 * Tailwind `p-6` (24px) is MUI `p: 3`.
 */

import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';

export const LANDING_FONTS = {
  heading: '"Manrope", ui-sans-serif, system-ui, sans-serif',
  // The reference site asks for Inter but never loads it, so visitors see the
  // system UI font (Segoe UI on Windows). We match what they actually see.
  body: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

export const LANDING_COLORS = {
  // Brand (tempy-*)
  navy: '#0B3D70',
  primary: '#1D72BD',
  sky: '#A8DCF8',
  ice: '#EFF8FD',
  ink: '#142B40',

  // Tailwind shades used by the reference site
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
  // bg-gradient-to-br from-white via-tempy-ice to-sky-100
  hero: `linear-gradient(to bottom right, ${LANDING_COLORS.white}, ${LANDING_COLORS.ice}, ${LANDING_COLORS.sky100})`,
  // bg-gradient-to-br from-tempy-navy to-tempy-blue
  workflowBanner: `linear-gradient(to bottom right, ${LANDING_COLORS.navy}, ${LANDING_COLORS.primary})`,
};

/** Tailwind shadow scale. */
export const LANDING_SHADOWS = {
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  lgBlue: '0 10px 15px -3px rgba(28, 57, 142, 0.15), 0 4px 6px -4px rgba(28, 57, 142, 0.15)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  heroImage: '0 25px 50px -12px rgba(11, 61, 112, 0.15)',
};

/** Tailwind radius scale. */
export const LANDING_RADIUS = {
  xl: '12px',
  '2xl': '16px',
  '3xl': '24px',
  banner: '32px',
  pill: '999px',
};

/** py-3.5 (14px) around a 40px logo. */
export const LANDING_NAV_HEIGHT = 68;

/** mx-auto max-w-7xl px-5 sm:px-8 */
export const LANDING_CONTAINER_SX = {
  width: 1,
  maxWidth: 1280 + 64,
  mx: 'auto',
  px: { xs: 2.5, sm: 4 },
};

/** py-20 sm:py-24 */
export const LANDING_SECTION_PADDING_SX = {
  py: { xs: 10, sm: 12 },
};

export const LANDING_TYPE = {
  // text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.07] font-extrabold tracking-tight
  h1: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: { xs: 36, sm: 48, lg: 60 },
    lineHeight: 1.07,
    fontWeight: 800,
    letterSpacing: '-0.025em',
  },
  // text-3xl sm:text-4xl font-extrabold tracking-tight
  h2: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: { xs: 30, sm: 36 },
    lineHeight: { xs: 1.2, sm: 1.11 },
    fontWeight: 800,
    letterSpacing: '-0.025em',
  },
  // text-lg font-bold
  cardTitle: {
    fontFamily: LANDING_FONTS.heading,
    fontSize: 18,
    lineHeight: 1.55,
    fontWeight: 700,
  },
  // text-base leading-7
  body: {
    fontSize: 16,
    lineHeight: '28px',
  },
  // text-sm leading-6
  small: {
    fontSize: 14,
    lineHeight: '24px',
  },
};

// text-xs font-extrabold uppercase tracking-[0.2em] text-tempy-blue
export const landingEyebrowSx = {
  fontSize: 12,
  lineHeight: '16px',
  fontWeight: 800,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: LANDING_COLORS.primary,
};

// rounded-3xl border border-slate-200 bg-white p-6 shadow-sm
export const landingCardSx = {
  height: 1,
  p: 3,
  bgcolor: LANDING_COLORS.white,
  border: `1px solid ${LANDING_COLORS.slate200}`,
  borderRadius: LANDING_RADIUS['3xl'],
  boxShadow: LANDING_SHADOWS.sm,
};

// grid h-12 w-12 place-items-center rounded-2xl bg-tempy-ice text-tempy-blue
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

// Plain-text link with an arrow: text-sm font-bold text-tempy-blue hover:text-tempy-navy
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

/**
 * Sections scroll to sit flush under the fixed navbar.
 * The 1px overlap hides sub-pixel rounding gaps between the navbar and the section.
 */
export const landingSectionAnchorSx = {
  scrollMarginTop: `${LANDING_NAV_HEIGHT - 1}px`,
};
