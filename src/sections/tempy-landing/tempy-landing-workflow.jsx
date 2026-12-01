import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { WORKFLOW_CONTENT } from './tempy-landing-content';
import { TempyLandingSection } from './tempy-landing-section';
import {
  LANDING_TYPE,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
  LANDING_GRADIENTS,
} from './tempy-landing-theme';

export function TempyLandingWorkflow() {
  return (
    <TempyLandingSection>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' },
          alignItems: 'center',
          gap: { xs: 4, md: 6 },
          p: { xs: 3, sm: 4, md: 6 },
          borderRadius: LANDING_RADIUS.lg,
          background: LANDING_GRADIENTS.workflowBanner,
          overflow: 'hidden',
        }}
      >
        <Stack spacing={2}>
          <Typography sx={{ ...landingEyebrowSx, color: '#BFDAFF' }}>{WORKFLOW_CONTENT.eyebrow}</Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, color: LANDING_COLORS.textOnDark }}>
            {WORKFLOW_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, color: LANDING_COLORS.textOnDarkMuted }}>
            {WORKFLOW_CONTENT.description}
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            gap: 1.5,
          }}
        >
          {WORKFLOW_CONTENT.tiles.map((tile) => (
            <Stack
              key={tile.label}
              spacing={1}
              alignItems="center"
              justifyContent="center"
              sx={{
                py: 2.5,
                px: 1,
                borderRadius: LANDING_RADIUS.md,
                bgcolor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: LANDING_COLORS.white,
              }}
            >
              <Iconify icon={tile.icon} width={26} />
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{tile.label}</Typography>
            </Stack>
          ))}
        </Box>
      </Box>
    </TempyLandingSection>
  );
}
