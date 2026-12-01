import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { HIGHLIGHTS } from './tempy-landing-content';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_FONTS, LANDING_COLORS, LANDING_RADIUS } from './tempy-landing-theme';

export function TempyLandingHighlights() {
  return (
    <Box
      component="section"
      sx={{
        // border-y border-sky-100 bg-white
        bgcolor: LANDING_COLORS.white,
        borderTop: `1px solid ${LANDING_COLORS.sky100}`,
        borderBottom: `1px solid ${LANDING_COLORS.sky100}`,
      }}
    >
      <TempyLandingContainer
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          py: 4,
        }}
      >
        {HIGHLIGHTS.map((item, index) => {
          const first = index === 0;
          const last = index === HIGHLIGHTS.length - 1;

          return (
            <Box
              key={item.title}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
                py: 2,
                // border-b border-slate-100 md:border-r md:border-b-0 md:px-7
                borderBottom: { xs: last ? 'none' : `1px solid ${LANDING_COLORS.slate100}`, md: 'none' },
                borderRight: { md: last ? 'none' : `1px solid ${LANDING_COLORS.slate100}` },
                pl: { md: first ? 0 : 3.5 },
                pr: { md: last ? 0 : 3.5 },
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: LANDING_RADIUS['2xl'],
                  bgcolor: LANDING_COLORS.sky100,
                  color: LANDING_COLORS.primary,
                }}
              >
                <Iconify icon={item.icon} width={21} />
              </Box>
              <Box>
                <Typography
                  component="h2"
                  sx={{
                    fontFamily: LANDING_FONTS.heading,
                    fontSize: 16,
                    lineHeight: '24px',
                    fontWeight: 700,
                    color: LANDING_COLORS.navy,
                  }}
                >
                  {item.title}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 14, lineHeight: '24px', color: LANDING_COLORS.slate600 }}>
                  {item.description}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </TempyLandingContainer>
    </Box>
  );
}
