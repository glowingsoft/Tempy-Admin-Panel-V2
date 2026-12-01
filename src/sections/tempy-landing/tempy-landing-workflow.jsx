import Box from '@mui/material/Box';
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
      {/* rounded-[2rem] bg-gradient-to-br from-tempy-navy to-tempy-blue px-6 py-10 sm:px-12 sm:py-14 */}
      <Box
        sx={{
          overflow: 'hidden',
          px: { xs: 3, sm: 6 },
          py: { xs: 5, sm: 7 },
          borderRadius: LANDING_RADIUS.banner,
          background: LANDING_GRADIENTS.workflowBanner,
          color: LANDING_COLORS.white,
          display: { lg: 'flex' },
          alignItems: { lg: 'center' },
          justifyContent: { lg: 'space-between' },
          gap: { lg: 5 },
        }}
      >
        <Box sx={{ maxWidth: 672 }}>
          <Typography sx={{ ...landingEyebrowSx, color: LANDING_COLORS.sky200 }}>
            {WORKFLOW_CONTENT.eyebrow}
          </Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, mt: 2, color: LANDING_COLORS.white }}>
            {WORKFLOW_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, mt: 2, color: LANDING_COLORS.blue100 }}>
            {WORKFLOW_CONTENT.description}
          </Typography>
        </Box>

        <Box
          sx={{
            mt: { xs: 4, lg: 0 },
            flexShrink: 0,
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            gap: 1.5,
          }}
        >
          {WORKFLOW_CONTENT.tiles.map((tile) => (
            // rounded-2xl border border-white/15 bg-white/10 p-4 text-center
            <Box
              key={tile.label}
              sx={{
                p: 2,
                textAlign: 'center',
                borderRadius: LANDING_RADIUS['2xl'],
                border: '1px solid rgba(255, 255, 255, 0.15)',
                bgcolor: 'rgba(255, 255, 255, 0.1)',
              }}
            >
              <Iconify icon={tile.icon} width={21} sx={{ display: 'block', mx: 'auto', color: LANDING_COLORS.sky200 }} />
              <Typography sx={{ mt: 1, fontSize: 12, lineHeight: '16px', fontWeight: 600 }}>{tile.label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </TempyLandingSection>
  );
}
