import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CTA_CONTENT } from './tempy-landing-content';
import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_TYPE, LANDING_COLORS, LANDING_RADIUS, landingEyebrowSx } from './tempy-landing-theme';

export function TempyLandingCta() {
  return (
    <Box component="section" sx={{ pb: { xs: 8, md: 12 } }}>
      <TempyLandingContainer>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
          spacing={3}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: LANDING_RADIUS.lg,
            bgcolor: LANDING_COLORS.primarySoft,
            border: `1px solid ${LANDING_COLORS.border}`,
          }}
        >
          <Stack spacing={1.25} sx={{ maxWidth: 720 }}>
            <Typography sx={landingEyebrowSx}>{CTA_CONTENT.eyebrow}</Typography>
            <Typography component="h2" sx={{ ...LANDING_TYPE.h3, fontSize: { xs: 20, md: 26 }, color: LANDING_COLORS.navy }}>
              {CTA_CONTENT.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
              {CTA_CONTENT.description}
            </Typography>
          </Stack>

          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signUp}
            arrow
            sx={{ width: { xs: 1, md: 'auto' }, flexShrink: 0 }}
          >
            {CTA_CONTENT.buttonLabel}
          </TempyLandingButton>
        </Stack>
      </TempyLandingContainer>
    </Box>
  );
}
