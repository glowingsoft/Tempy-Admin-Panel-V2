import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { FLEXIBILITY, FLEXIBILITY_FOOTNOTE } from './tempy-landing-content';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import {
  LANDING_TYPE,
  landingCardSx,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingFlexibility() {
  return (
    <TempyLandingSection>
      <TempyLandingHeading
        eyebrow="More flexibility for providers"
        title="A staffing process that works your way."
        subtitle="Post multiple shifts together and use the platform’s booking options, attendance checks and longer-term hiring pathways as part of one connected staffing system."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 2, md: 3 },
        }}
      >
        {FLEXIBILITY.map((item) => (
          <Box
            key={item.title}
            sx={{
              ...landingCardSx,
              ...(item.highlighted && {
                bgcolor: LANDING_COLORS.primarySoft,
                borderColor: 'transparent',
              }),
            }}
          >
            <Stack spacing={2}>
              {item.tag && (
                <Box
                  component="span"
                  sx={{
                    alignSelf: 'flex-start',
                    px: 1,
                    py: 0.25,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    borderRadius: LANDING_RADIUS.pill,
                    color: LANDING_COLORS.primary,
                    bgcolor: LANDING_COLORS.white,
                  }}
                >
                  {item.tag}
                </Box>
              )}
              <Box sx={{ ...landingIconBadgeSx, ...(item.highlighted && { bgcolor: LANDING_COLORS.white }) }}>
                <Iconify icon={item.icon} width={22} />
              </Box>
              <Typography sx={{ ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.navy }}>
                {item.title}
              </Typography>
              <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
                {item.description}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Box>

      <Typography
        sx={{
          mt: 4,
          mx: 'auto',
          maxWidth: 760,
          textAlign: 'center',
          fontSize: 12,
          lineHeight: 1.6,
          color: LANDING_COLORS.textSecondary,
        }}
      >
        {FLEXIBILITY_FOOTNOTE}
      </Typography>
    </TempyLandingSection>
  );
}
