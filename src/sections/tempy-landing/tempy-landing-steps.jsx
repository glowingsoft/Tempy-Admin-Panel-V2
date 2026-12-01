import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { STEPS } from './tempy-landing-content';
import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import {
  LANDING_TYPE,
  LANDING_FONTS,
  landingCardSx,
  LANDING_COLORS,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingSteps() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.howItWorks}>
      <TempyLandingHeading
        eyebrow="One request. A clearer choice."
        title="A clearer way to find care and staffing"
        subtitle="Tempy brings care requirements and provider offers together, so you can spend less time chasing replies and more time making an informed choice."
        subtitleLarge
      />

      <Box
        sx={{
          mt: 6,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
          gap: 2.5,
        }}
      >
        {STEPS.map((step, index) => (
          <Box key={step.title} component="article" sx={landingCardSx}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box sx={landingIconBadgeSx}>
                <Iconify icon={step.icon} width={23} />
              </Box>
              <Typography
                aria-hidden
                sx={{
                  fontFamily: LANDING_FONTS.heading,
                  fontSize: 36,
                  lineHeight: '40px',
                  fontWeight: 800,
                  color: LANDING_COLORS.sky100,
                }}
              >
                {String(index + 1).padStart(2, '0')}
              </Typography>
            </Stack>

            <Typography component="h3" sx={{ ...LANDING_TYPE.cardTitle, mt: 2.5, color: LANDING_COLORS.navy }}>
              {step.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, mt: 1, color: LANDING_COLORS.slate600 }}>
              {step.description}
            </Typography>
          </Box>
        ))}
      </Box>
    </TempyLandingSection>
  );
}
