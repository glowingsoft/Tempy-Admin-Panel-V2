import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingSection } from './tempy-landing-section';
import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import { SAFEGUARDS, SAFEGUARDS_CONTENT } from './tempy-landing-content';
import {
  LANDING_TYPE,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
} from './tempy-landing-theme';

const darkCardSx = {
  height: 1,
  p: { xs: 2.5, md: 3 },
  borderRadius: LANDING_RADIUS.md,
  bgcolor: LANDING_COLORS.navyCard,
  border: `1px solid ${LANDING_COLORS.navyCardBorder}`,
  transition: 'background-color 0.25s',
  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
};

export function TempyLandingSafeguards() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.safeStaffing} bgcolor={LANDING_COLORS.navy}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '0.85fr 1.15fr' },
          alignItems: 'center',
          gap: { xs: 5, md: 6 },
        }}
      >
        <Stack spacing={2.5} sx={{ alignItems: 'flex-start' }}>
          <Typography sx={{ ...landingEyebrowSx, color: '#8EC1FF' }}>
            {SAFEGUARDS_CONTENT.eyebrow}
          </Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, color: LANDING_COLORS.textOnDark }}>
            {SAFEGUARDS_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, color: LANDING_COLORS.textOnDarkMuted }}>
            {SAFEGUARDS_CONTENT.description}
          </Typography>
          <TempyLandingButton tone="white" arrow component={RouterLink} href={paths.auth.jwt.signUp}>
            Explore Tempy
          </TempyLandingButton>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
          }}
        >
          {SAFEGUARDS.map((item) => (
            <Box key={item.title} sx={{ ...darkCardSx, gridColumn: item.wide ? { sm: '1 / -1' } : 'auto' }}>
              <Stack spacing={1.5}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: LANDING_RADIUS.sm,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    color: LANDING_COLORS.white,
                  }}
                >
                  <Iconify icon={item.icon} width={20} />
                </Box>
                <Typography sx={{ ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.textOnDark }}>
                  {item.title}
                </Typography>
                <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textOnDarkMuted }}>
                  {item.description}
                </Typography>
              </Stack>
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          mt: { xs: 4, md: 6 },
          p: { xs: 2, md: 2.5 },
          borderRadius: LANDING_RADIUS.md,
          bgcolor: 'rgba(255,255,255,0.08)',
          border: `1px solid ${LANDING_COLORS.navyCardBorder}`,
        }}
      >
        <Typography sx={{ fontSize: 13, lineHeight: 1.6, color: LANDING_COLORS.textOnDarkMuted }}>
          <Box component="strong" sx={{ color: LANDING_COLORS.white }}>
            Important:
          </Box>{' '}
          {SAFEGUARDS_CONTENT.notice}
        </Typography>
      </Box>
    </TempyLandingSection>
  );
}
