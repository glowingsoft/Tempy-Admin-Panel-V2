/**
 * Tempy landing page theme.
 *
 * Self-contained design tokens for the public landing page only.
 * Nothing here touches the global MUI theme (src/theme), so dashboards,
 * auth pages and legal pages are unaffected.
 */

export const LANDING_COLORS = {
  navy: '#0B2F5B',
  navyDeep: '#08254A',
  footerBg: '#020618',
  navyCard: 'rgba(255, 255, 255, 0.06)',
  navyCardBorder: 'rgba(255, 255, 255, 0.12)',
  primary: '#1565D8',
  primaryDark: '#0F4FB0',
  primarySoft: '#EAF2FD',
  primarySofter: '#F4F8FE',
  pageBg: '#FFFFFF',
  sectionBg: '#F5F8FC',
  textPrimary: '#0F1E36',
  textSecondary: '#5B6B82',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.72)',
  border: '#E3EAF3',
  success: '#1E9E6A',
  white: '#FFFFFF',
};

export const LANDING_GRADIENTS = {
  hero: `linear-gradient(180deg, #FFFFFF 0%, #EEF5FE 100%)`,
  workflowBanner: `linear-gradient(120deg, ${LANDING_COLORS.navy} 0%, ${LANDING_COLORS.primary} 100%)`,
};

export const LANDING_SHADOWS = {
  card: '0 1px 2px rgba(15, 30, 54, 0.04), 0 8px 24px rgba(15, 30, 54, 0.06)',
  cardHover: '0 4px 8px rgba(15, 30, 54, 0.06), 0 16px 40px rgba(15, 30, 54, 0.10)',
  floating: '0 12px 40px rgba(15, 30, 54, 0.18)',
  nav: '0 2px 16px rgba(15, 30, 54, 0.08)',
};

export const LANDING_RADIUS = {
  sm: '10px',
  md: '16px',
  lg: '24px',
  pill: '999px',
};

export const LANDING_NAV_HEIGHT = 72;

export const LANDING_CONTAINER_SX = {
  width: '90%',
  maxWidth: 1440,
  mx: 'auto',
};

export const LANDING_SECTION_PADDING_SX = {
  py: { xs: 8, md: 12 },
};

export const LANDING_TYPE = {
  h1: {
    fontSize: { xs: 34, sm: 44, md: 52, lg: 58 },
    lineHeight: 1.1,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  },
  h2: {
    fontSize: { xs: 26, sm: 32, md: 38 },
    lineHeight: 1.2,
    fontWeight: 800,
    letterSpacing: '-0.01em',
  },
  h3: {
    fontSize: { xs: 18, md: 20 },
    lineHeight: 1.35,
    fontWeight: 700,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 1.4,
    fontWeight: 700,
  },
  body: {
    fontSize: { xs: 15, md: 16 },
    lineHeight: 1.65,
  },
  small: {
    fontSize: 14,
    lineHeight: 1.6,
  },
};

export const landingEyebrowSx = {
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: LANDING_COLORS.primary,
};

export const landingCardSx = {
  height: 1,
  p: { xs: 2.5, md: 3 },
  bgcolor: LANDING_COLORS.white,
  border: `1px solid ${LANDING_COLORS.border}`,
  borderRadius: LANDING_RADIUS.md,
  boxShadow: LANDING_SHADOWS.card,
  transition: 'transform 0.25s ease, box-shadow 0.25s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: LANDING_SHADOWS.cardHover,
  },
};

export const landingIconBadgeSx = {
  width: 44,
  height: 44,
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: LANDING_RADIUS.sm,
  bgcolor: LANDING_COLORS.primarySoft,
  color: LANDING_COLORS.primary,
};

/**
 * Sections scroll to sit flush under the fixed navbar.
 * The 1px overlap hides sub-pixel rounding gaps between the navbar and the section.
 */
export const landingSectionAnchorSx = {
  scrollMarginTop: `${LANDING_NAV_HEIGHT - 1}px`,
};
