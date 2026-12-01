import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import { AUDIENCES, WORK_ROUTES, AUDIENCES_CONTENT } from './tempy-landing-content';
import {
  LANDING_TYPE,
  landingCardSx,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
  landingIconBadgeSx,
} from './tempy-landing-theme';

export function TempyLandingAudiences() {
  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.whoItsFor} bgcolor={LANDING_COLORS.sectionBg}>
      <TempyLandingHeading align="left" {...AUDIENCES_CONTENT} />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: { xs: 2, md: 3 },
        }}
      >
        {AUDIENCES.map((item) => (
          <Stack key={item.title} spacing={2} sx={landingCardSx}>
            <Box sx={landingIconBadgeSx}>
              <Iconify icon={item.icon} width={22} />
            </Box>
            <Typography sx={{ ...LANDING_TYPE.cardTitle, color: LANDING_COLORS.navy }}>
              {item.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary, flex: 1 }}>
              {item.description}
            </Typography>
            <Link
              component={RouterLink}
              href={paths.auth.jwt.signUp}
              underline="none"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: 14,
                fontWeight: 700,
                color: LANDING_COLORS.primary,
                '&:hover': { color: LANDING_COLORS.primaryDark, gap: 1 },
                transition: 'gap 0.2s',
              }}
            >
              {item.linkLabel}
              <Iconify icon="solar:arrow-right-linear" width={16} />
            </Link>
          </Stack>
        ))}
      </Box>

      <Box
        sx={{
          mt: { xs: 4, md: 5 },
          p: { xs: 2.5, md: 4 },
          bgcolor: LANDING_COLORS.white,
          border: `1px solid ${LANDING_COLORS.border}`,
          borderRadius: LANDING_RADIUS.lg,
        }}
      >
        <Stack spacing={1.25} sx={{ maxWidth: 720, mb: 3 }}>
          <Typography sx={landingEyebrowSx}>{WORK_ROUTES.eyebrow}</Typography>
          <Typography component="h3" sx={{ ...LANDING_TYPE.h3, color: LANDING_COLORS.navy }}>
            {WORK_ROUTES.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
            {WORK_ROUTES.description}
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {WORK_ROUTES.options.map((option) => (
            <Box
              key={option.title}
              sx={{
                p: 2,
                borderRadius: LANDING_RADIUS.sm,
                bgcolor: LANDING_COLORS.primarySofter,
                border: `1px solid ${LANDING_COLORS.border}`,
              }}
            >
              <Typography sx={{ fontSize: 14, fontWeight: 700, color: LANDING_COLORS.navy, mb: 0.5 }}>
                {option.title}
              </Typography>
              <Typography sx={{ fontSize: 13, lineHeight: 1.55, color: LANDING_COLORS.textSecondary }}>
                {option.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </TempyLandingSection>
  );
}
