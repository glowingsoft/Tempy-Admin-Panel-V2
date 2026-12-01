import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CTA_CONTENT } from './tempy-landing-content';
import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingContainer } from './tempy-landing-section';
import {
  LANDING_TYPE,
  LANDING_FONTS,
  LANDING_COLORS,
  LANDING_RADIUS,
  LANDING_SHADOWS,
  landingEyebrowSx,
} from './tempy-landing-theme';

export function TempyLandingCta() {
  return (
    // px-5 py-16 sm:px-8 sm:py-20
    <Box component="section" sx={{ py: { xs: 8, sm: 10 }, bgcolor: LANDING_COLORS.white }}>
      <TempyLandingContainer>
        {/* rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-10 md:flex-row md:items-center */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
            p: { xs: 3.5, sm: 5 },
            borderRadius: LANDING_RADIUS['3xl'],
            border: `1px solid ${LANDING_COLORS.sky100}`,
            bgcolor: LANDING_COLORS.white,
            boxShadow: LANDING_SHADOWS.sm,
          }}
        >
          <Box>
            <Typography sx={landingEyebrowSx}>{CTA_CONTENT.eyebrow}</Typography>
            <Typography
              component="h2"
              sx={{
                mt: 1.5,
                fontFamily: LANDING_FONTS.heading,
                fontSize: { xs: 24, sm: 30 },
                lineHeight: { xs: '32px', sm: '36px' },
                fontWeight: 800,
                letterSpacing: '-0.025em',
                color: LANDING_COLORS.navy,
              }}
            >
              {CTA_CONTENT.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, mt: 1.5, maxWidth: 672, color: LANDING_COLORS.slate600 }}>
              {CTA_CONTENT.description}
            </Typography>
          </Box>

          <TempyLandingButton component={RouterLink} href={paths.auth.jwt.signUp} arrow sx={{ flexShrink: 0 }}>
            {CTA_CONTENT.buttonLabel}
          </TempyLandingButton>
        </Box>
      </TempyLandingContainer>
    </Box>
  );
}
