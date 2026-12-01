import Box from '@mui/material/Box';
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

// rounded-3xl border border-white/10 bg-white/[0.08] p-6
const darkCardSx = {
  height: 1,
  p: 3,
  borderRadius: LANDING_RADIUS['3xl'],
  border: '1px solid rgba(255, 255, 255, 0.1)',
  bgcolor: 'rgba(255, 255, 255, 0.08)',
};

// grid h-12 w-12 place-items-center rounded-2xl bg-sky-300/15 text-sky-200
const darkIconSx = {
  width: 48,
  height: 48,
  flexShrink: 0,
  display: 'grid',
  placeItems: 'center',
  borderRadius: LANDING_RADIUS['2xl'],
  bgcolor: 'rgba(116, 212, 255, 0.15)',
  color: LANDING_COLORS.sky200,
};

const cardTitleSx = { ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.white };
const cardBodySx = { ...LANDING_TYPE.small, mt: 1, color: LANDING_COLORS.blue100 };

export function TempyLandingSafeguards() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.safeStaffing} bgcolor={LANDING_COLORS.navy}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '0.8fr 1.2fr' },
          alignItems: { lg: 'center' },
          gap: 6,
        }}
      >
        <Box>
          <Typography sx={{ ...landingEyebrowSx, color: LANDING_COLORS.sky300 }}>
            {SAFEGUARDS_CONTENT.eyebrow}
          </Typography>
          <Typography
            component="h2"
            sx={{ ...LANDING_TYPE.h2, lineHeight: 1.25, mt: 2, color: LANDING_COLORS.white }}
          >
            {SAFEGUARDS_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, mt: 2.5, maxWidth: 576, color: LANDING_COLORS.blue100 }}>
            {SAFEGUARDS_CONTENT.description}
          </Typography>
          <TempyLandingButton
            tone="white"
            size="medium"
            arrow
            component={RouterLink}
            href={paths.auth.jwt.signUp}
            sx={{ mt: 4 }}
          >
            Explore Tempy
          </TempyLandingButton>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
          {SAFEGUARDS.map((item) =>
            item.wide ? (
              <Box key={item.title} component="article" sx={{ ...darkCardSx, gridColumn: { sm: '1 / -1' } }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Box sx={darkIconSx}>
                    <Iconify icon={item.icon} width={24} />
                  </Box>
                  <Box>
                    <Typography component="h3" sx={cardTitleSx}>
                      {item.title}
                    </Typography>
                    <Typography sx={cardBodySx}>{item.description}</Typography>
                  </Box>
                </Box>
              </Box>
            ) : (
              <Box key={item.title} component="article" sx={darkCardSx}>
                <Box sx={darkIconSx}>
                  <Iconify icon={item.icon} width={24} />
                </Box>
                <Typography component="h3" sx={{ ...cardTitleSx, mt: 2.5 }}>
                  {item.title}
                </Typography>
                <Typography sx={cardBodySx}>{item.description}</Typography>
              </Box>
            )
          )}
        </Box>
      </Box>

      {/* rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-sm leading-6 text-blue-100 */}
      <Box
        sx={{
          mt: 5,
          px: 2.5,
          py: 2,
          borderRadius: LANDING_RADIUS['2xl'],
          border: '1px solid rgba(255, 255, 255, 0.15)',
          bgcolor: 'rgba(255, 255, 255, 0.06)',
        }}
      >
        <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.blue100 }}>
          <Box component="strong" sx={{ color: LANDING_COLORS.white }}>
            Important:
          </Box>{' '}
          {SAFEGUARDS_CONTENT.notice}
        </Typography>
      </Box>
    </TempyLandingSection>
  );
}
