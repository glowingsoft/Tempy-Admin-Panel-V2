import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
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

export function TempyLandingSection({ id, bgcolor = LANDING_COLORS.pageBg, children, sx }) {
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

export function TempyLandingHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
  sx,
}) {
  const centered = align === 'center';

  return (
    <Stack
      spacing={1.5}
      sx={{
        textAlign: align,
        alignItems: centered ? 'center' : 'flex-start',
        maxWidth: centered ? 720 : 640,
        mx: centered ? 'auto' : 0,
        mb: { xs: 5, md: 7 },
        ...sx,
      }}
    >
      {eyebrow && (
        <Typography sx={{ ...landingEyebrowSx, ...(dark && { color: '#8EC1FF' }) }}>
          {eyebrow}
        </Typography>
      )}

      <Typography
        component="h2"
        sx={{ ...LANDING_TYPE.h2, color: dark ? LANDING_COLORS.textOnDark : LANDING_COLORS.navy }}
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          sx={{
            ...LANDING_TYPE.body,
            color: dark ? LANDING_COLORS.textOnDarkMuted : LANDING_COLORS.textSecondary,
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Stack>
  );
}
