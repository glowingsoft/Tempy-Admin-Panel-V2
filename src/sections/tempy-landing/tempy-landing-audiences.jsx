import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import { AUDIENCES, WORK_ROUTES, AUDIENCES_CONTENT } from './tempy-landing-content';
import {
  LANDING_TYPE,
  LANDING_FONTS,
  landingCardSx,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
  landingArrowLinkSx,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingAudiences() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.whoItsFor} bgcolor={LANDING_COLORS.slate50}>
      <TempyLandingHeading align="left" {...AUDIENCES_CONTENT} />

      <Box
        sx={{
          mt: 5,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
          gap: 2.5,
        }}
      >
        {AUDIENCES.map((item) => (
          // rounded-3xl border border-slate-200 bg-white p-7 shadow-sm
          <Box key={item.title} component="article" sx={{ ...landingCardSx, p: 3.5 }}>
            <Box sx={landingIconBadgeSx}>
              <Iconify icon={item.icon} width={24} />
            </Box>
            <Typography
              component="h3"
              sx={{ ...LANDING_TYPE.cardTitle, mt: 2.5, fontSize: 20, lineHeight: '28px', color: LANDING_COLORS.navy }}
            >
              {item.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, mt: 1, color: LANDING_COLORS.slate600 }}>
              {item.description}
            </Typography>
            <Link
              component={RouterLink}
              href={paths.auth.jwt.signUp}
              underline="none"
              sx={{ ...landingArrowLinkSx, mt: 3 }}
            >
              {item.linkLabel}
              <Iconify icon="tempy:arrow-right" width={16} />
            </Link>
          </Box>
        ))}
      </Box>

      {/* mt-8 rounded-3xl border border-sky-100 bg-white p-6 sm:p-8 */}
      <Box
        sx={{
          mt: 4,
          p: { xs: 3, sm: 4 },
          borderRadius: LANDING_RADIUS['3xl'],
          border: `1px solid ${LANDING_COLORS.sky100}`,
          bgcolor: LANDING_COLORS.white,
        }}
      >
        <Box sx={{ maxWidth: 672 }}>
          <Typography sx={landingEyebrowSx}>{WORK_ROUTES.eyebrow}</Typography>
          <Typography
            component="h3"
            sx={{
              mt: 1.5,
              fontFamily: LANDING_FONTS.heading,
              fontSize: { xs: 20, sm: 24 },
              lineHeight: { xs: '28px', sm: '32px' },
              fontWeight: 800,
              color: LANDING_COLORS.navy,
            }}
          >
            {WORK_ROUTES.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.small, mt: 1.5, color: LANDING_COLORS.slate600 }}>
            {WORK_ROUTES.description}
          </Typography>
        </Box>

        <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
          {WORK_ROUTES.options.map((option) => (
            // rounded-2xl bg-tempy-ice p-4
            <Box key={option.title} sx={{ p: 2, borderRadius: LANDING_RADIUS['2xl'], bgcolor: LANDING_COLORS.ice }}>
              <Typography
                component="h4"
                sx={{
                  fontFamily: LANDING_FONTS.heading,
                  fontSize: 14,
                  lineHeight: '20px',
                  fontWeight: 700,
                  color: LANDING_COLORS.navy,
                }}
              >
                {option.title}
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: 12, lineHeight: '20px', color: LANDING_COLORS.slate600 }}>
                {option.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </TempyLandingSection>
  );
}
