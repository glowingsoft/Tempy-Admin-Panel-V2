import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { QUALITY_CONTENT } from './tempy-landing-content';
import { TempyLandingSection } from './tempy-landing-section';
import {
  LANDING_TYPE,
  landingCardSx,
  LANDING_COLORS,
  landingEyebrowSx,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingQuality() {
  return (
    <TempyLandingSection>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          alignItems: 'center',
          gap: { xs: 5, md: 8 },
        }}
      >
        <Box
          sx={{
            order: { xs: 2, md: 1 },
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2.5,
          }}
        >
          {QUALITY_CONTENT.cards.map((card, index) => (
            <Box
              key={card.title}
              sx={{
                ...landingCardSx,
                bgcolor: LANDING_COLORS.primarySofter,
                mt: { sm: index === 1 ? 6 : 0 },
                mb: { sm: index === 0 ? 6 : 0 },
              }}
            >
              <Stack spacing={2}>
                <Box sx={{ ...landingIconBadgeSx, bgcolor: LANDING_COLORS.white }}>
                  <Iconify icon={card.icon} width={22} />
                </Box>
                <Typography sx={{ ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.navy }}>
                  {card.title}
                </Typography>
                <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
                  {card.description}
                </Typography>
              </Stack>
            </Box>
          ))}
        </Box>

        <Stack spacing={2.5} sx={{ order: { xs: 1, md: 2 } }}>
          <Typography sx={landingEyebrowSx}>{QUALITY_CONTENT.eyebrow}</Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, color: LANDING_COLORS.navy }}>
            {QUALITY_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, color: LANDING_COLORS.textSecondary }}>
            {QUALITY_CONTENT.description}
          </Typography>
          <Stack spacing={1.5}>
            {QUALITY_CONTENT.bullets.map((bullet) => (
              <Stack key={bullet.label} direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: '50%',
                    bgcolor: LANDING_COLORS.primarySoft,
                    color: LANDING_COLORS.primary,
                  }}
                >
                  <Iconify icon={bullet.icon} width={18} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600, color: LANDING_COLORS.textPrimary }}>
                  {bullet.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Box>
    </TempyLandingSection>
  );
}
