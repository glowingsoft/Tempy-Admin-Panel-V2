import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { QUALITY_CONTENT } from './tempy-landing-content';
import { TempyLandingSection } from './tempy-landing-section';
import {
  LANDING_TYPE,
  LANDING_COLORS,
  LANDING_RADIUS,
  LANDING_SHADOWS,
  landingEyebrowSx,
  landingIconBadgeSx,
} from './tempy-landing-theme';

// Card 1: bg-tempy-ice. Card 2: mt-8 bg-sky-50.
const CARD_BACKGROUNDS = [LANDING_COLORS.ice, LANDING_COLORS.sky50];

export function TempyLandingQuality() {
  return (
    <TempyLandingSection id="quality">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
          alignItems: { lg: 'center' },
          gap: 6,
        }}
      >
        <Box
          sx={{
            order: { xs: 2, lg: 1 },
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 2,
          }}
        >
          {QUALITY_CONTENT.cards.map((card, index) => (
            <Box
              key={card.title}
              sx={{
                mt: index === 1 ? 4 : 0,
                p: { xs: 3, sm: 4 },
                borderRadius: LANDING_RADIUS['3xl'],
                bgcolor: CARD_BACKGROUNDS[index] ?? LANDING_COLORS.ice,
              }}
            >
              <Box sx={{ ...landingIconBadgeSx, bgcolor: LANDING_COLORS.white, boxShadow: LANDING_SHADOWS.sm }}>
                <Iconify icon={card.icon} width={23} />
              </Box>
              <Typography component="h3" sx={{ ...LANDING_TYPE.cardTitle, mt: 2.5, color: LANDING_COLORS.navy }}>
                {card.title}
              </Typography>
              <Typography sx={{ ...LANDING_TYPE.small, mt: 1, color: LANDING_COLORS.slate600 }}>
                {card.description}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ order: { xs: 1, lg: 2 } }}>
          <Typography sx={landingEyebrowSx}>{QUALITY_CONTENT.eyebrow}</Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, mt: 2, color: LANDING_COLORS.navy }}>
            {QUALITY_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, mt: 2.5, color: LANDING_COLORS.slate600 }}>
            {QUALITY_CONTENT.description}
          </Typography>

          <Stack component="ul" spacing={1.5} sx={{ mt: 3, p: 0, listStyle: 'none' }}>
            {QUALITY_CONTENT.bullets.map((bullet) => (
              <Stack key={bullet.label} component="li" direction="row" spacing={1.5}>
                <Iconify
                  icon={bullet.icon}
                  width={18}
                  sx={{ mt: '2px', flexShrink: 0, color: LANDING_COLORS.primary }}
                />
                <Typography sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: LANDING_COLORS.slate700 }}>
                  {bullet.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>
    </TempyLandingSection>
  );
}
