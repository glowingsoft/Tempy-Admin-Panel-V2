import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  LANDING_TYPE,
  LANDING_COLORS,
  landingEyebrowSx,
  LANDING_CONTAINER_SX,
  landingSectionAnchorSx,
  LANDING_SECTION_PADDING_SX,
} from './tempy-landing-theme';

export function TempyLandingContainer({ children, sx }) {
  return <Box sx={{ ...LANDING_CONTAINER_SX, ...sx }}>{children}</Box>;
}

export function TempyLandingSection({ id, bgcolor = LANDING_COLORS.white, children, sx }) {
  return (
    <Box
      component="section"
      id={id}
      sx={{ ...landingSectionAnchorSx, ...LANDING_SECTION_PADDING_SX, bgcolor, ...sx }}
    >
      <TempyLandingContainer>{children}</TempyLandingContainer>
    </Box>
  );
}

/**
 * Eyebrow + h2 + subtitle block.
 * Centered: max-w-3xl (768px). Left aligned: max-w-2xl (672px).
 */
export function TempyLandingHeading({ eyebrow, title, subtitle, subtitleLarge = false, align = 'center', sx }) {
  const centered = align === 'center';

  return (
    <Box
      sx={{
        textAlign: align,
        maxWidth: centered ? 768 : 672,
        mx: centered ? 'auto' : 0,
        ...sx,
      }}
    >
      {eyebrow && <Typography sx={landingEyebrowSx}>{eyebrow}</Typography>}

      <Typography component="h2" sx={{ ...LANDING_TYPE.h2, mt: 2, color: LANDING_COLORS.navy }}>
        {title}
      </Typography>

      {subtitle && (
        <Typography
          sx={{
            ...LANDING_TYPE.body,
            mt: 2,
            color: LANDING_COLORS.slate600,
            // sm:text-lg (18px / 28px)
            ...(subtitleLarge && { fontSize: { xs: 16, sm: 18 } }),
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}
