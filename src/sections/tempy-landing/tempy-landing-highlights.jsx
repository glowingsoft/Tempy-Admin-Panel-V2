import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { HIGHLIGHTS } from './tempy-landing-content';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_COLORS, landingIconBadgeSx } from './tempy-landing-theme';

export function TempyLandingHighlights() {
  return (
    <Box
      component="section"
      sx={{
        bgcolor: LANDING_COLORS.white,
        borderTop: `1px solid ${LANDING_COLORS.border}`,
        borderBottom: `1px solid ${LANDING_COLORS.border}`,
        py: { xs: 4, md: 5 },
      }}
    >
      <TempyLandingContainer
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: { xs: 3, md: 4 },
        }}
      >
        {HIGHLIGHTS.map((item) => (
          <Stack key={item.title} direction="row" spacing={2} alignItems="flex-start">
            <Box sx={landingIconBadgeSx}>
              <Iconify icon={item.icon} width={22} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 15, fontWeight: 700, color: LANDING_COLORS.navy, mb: 0.5 }}>
                {item.title}
              </Typography>
              <Typography sx={{ fontSize: 14, lineHeight: 1.6, color: LANDING_COLORS.textSecondary }}>
                {item.description}
              </Typography>
            </Box>
          </Stack>
        ))}
      </TempyLandingContainer>
    </Box>
  );
}
