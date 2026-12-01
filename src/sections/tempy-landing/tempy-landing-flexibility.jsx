import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { FLEXIBILITY, FLEXIBILITY_FOOTNOTE } from './tempy-landing-content';
import { TempyLandingSection, TempyLandingHeading } from './tempy-landing-section';
import {
  LANDING_TYPE,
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
          mt: 5,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
          gap: 2.5,
        }}
      >
        {FLEXIBILITY.map((item) => (
          <Box
            key={item.title}
            component="article"
            sx={{
              // rounded-3xl border p-6 — highlighted: border-sky-200 bg-tempy-ice; others: border-slate-200 bg-white
              height: 1,
              p: 3,
              borderRadius: LANDING_RADIUS['3xl'],
              border: `1px solid ${item.highlighted ? LANDING_COLORS.sky200 : LANDING_COLORS.slate200}`,
              bgcolor: item.highlighted ? LANDING_COLORS.ice : LANDING_COLORS.white,
            }}
          >
            {item.tag && (
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  px: 1.5,
                  py: 0.5,
                  fontSize: 11,
                  lineHeight: '16px',
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  borderRadius: LANDING_RADIUS.pill,
                  color: LANDING_COLORS.primary,
                  bgcolor: LANDING_COLORS.white,
                }}
              >
                {item.tag}
              </Box>
            )}

            <Box
              sx={{
                ...landingIconBadgeSx,
                mt: 2,
                ...(item.highlighted && { bgcolor: LANDING_COLORS.white }),
              }}
            >
              <Iconify icon={item.icon} width={23} />
            </Box>

            <Typography component="h3" sx={{ ...LANDING_TYPE.cardTitle, mt: 2, color: LANDING_COLORS.navy }}>
              {item.title}
            </Typography>
            <Typography sx={{ ...LANDING_TYPE.small, mt: 1, color: LANDING_COLORS.slate600 }}>
              {item.description}
            </Typography>
          </Box>
        ))}
      </Box>

      <Typography
        sx={{
          mt: 3,
          mx: 'auto',
          maxWidth: 896,
          textAlign: 'center',
          fontSize: 12,
          lineHeight: '20px',
          color: LANDING_COLORS.slate500,
        }}
      >
        {FLEXIBILITY_FOOTNOTE}
      </Typography>
    </TempyLandingSection>
  );
}
