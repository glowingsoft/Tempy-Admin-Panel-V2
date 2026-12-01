import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { STEPS } from './tempy-landing-content';
import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import {
  LANDING_TYPE,
  landingCardSx,
  LANDING_COLORS,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingSteps() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.howItWorks} bgcolor={LANDING_COLORS.sectionBg}>
      <TempyLandingHeading
        eyebrow="One request. A clearer choice."
        title="A clearer way to find care and staffing"
        subtitle="Tempy brings care requirements and provider offers together, so you can spend less time chasing replies and more time making an informed choice."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 2, md: 3 },
        }}
      >
        {STEPS.map((step, index) => (
          <Box key={step.title} sx={{ ...landingCardSx, position: 'relative' }}>
            <Typography
              aria-hidden
              sx={{
                position: 'absolute',
                top: 16,
                right: 20,
                fontSize: 40,
                fontWeight: 800,
                lineHeight: 1,
                color: LANDING_COLORS.primarySoft,
              }}
            >
              {String(index + 1).padStart(2, '0')}
            </Typography>

            <Stack spacing={2}>
              <Box sx={landingIconBadgeSx}>
                <Iconify icon={step.icon} width={22} />
              </Box>
              <Typography sx={{ ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.navy }}>
                {step.title}
              </Typography>
              <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
                {step.description}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Box>
    </TempyLandingSection>
  );
}
