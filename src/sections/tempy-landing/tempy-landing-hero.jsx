import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_HERO_IMAGE, HERO_CONTENT } from './tempy-landing-content';
import { LANDING_SECTION_IDS, scrollToLandingSection } from './tempy-landing-nav-utils';
import {
  LANDING_TYPE,
  LANDING_COLORS,
  LANDING_RADIUS,
  LANDING_SHADOWS,
  LANDING_GRADIENTS,
  LANDING_NAV_HEIGHT,
} from './tempy-landing-theme';

function BidsCard() {
  return (
    <Box
      sx={{
        width: { xs: 1, md: 300 },
        p: 2,
        bgcolor: LANDING_COLORS.white,
        borderRadius: LANDING_RADIUS.md,
        border: `1px solid ${LANDING_COLORS.border}`,
        boxShadow: LANDING_SHADOWS.floating,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: LANDING_COLORS.navy }}>
          Compare each bid
        </Typography>
        <Box
          component="span"
          sx={{
            px: 1,
            py: 0.25,
            fontSize: 11,
            fontWeight: 700,
            borderRadius: LANDING_RADIUS.pill,
            color: LANDING_COLORS.primary,
            bgcolor: LANDING_COLORS.primarySoft,
          }}
        >
          Your choice
        </Box>
      </Stack>

      <Stack spacing={1}>
        {HERO_CONTENT.bids.map((bid) => (
          <Stack
            key={bid.label}
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{
              p: 1,
              borderRadius: LANDING_RADIUS.sm,
              bgcolor: LANDING_COLORS.primarySofter,
              border: `1px solid ${LANDING_COLORS.border}`,
            }}
          >
            <Box
              component="img"
              src={bid.avatar}
              alt={bid.label}
              draggable={false}
              onContextMenu={(event) => event.preventDefault()}
              sx={{
                pointerEvents: 'none',
                userSelect: 'none',
                WebkitTouchCallout: 'none',
                width: 32,
                height: 32,
                flexShrink: 0,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `2px solid ${LANDING_COLORS.white}`,
                boxShadow: '0 0 0 1px rgba(15, 30, 54, 0.08)',
              }}
            />
            <Typography sx={{ flex: 1, fontSize: 13, fontWeight: 600, color: LANDING_COLORS.textPrimary }}>
              {bid.label}
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: LANDING_COLORS.primary }}>
              {bid.chip}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Typography sx={{ mt: 1.25, fontSize: 11, color: LANDING_COLORS.textSecondary }}>
        {HERO_CONTENT.bidsFootnote}
      </Typography>
    </Box>
  );
}

export function TempyLandingHero() {
  return (
    <Box
      component="section"
      sx={{
        background: LANDING_GRADIENTS.hero,
        minHeight: '100vh',
        '@supports (min-height: 100svh)': { minHeight: '100svh' },
        display: 'flex',
        alignItems: 'center',
        pt: `${LANDING_NAV_HEIGHT + 32}px`,
        pb: { xs: 6, md: 8 },
        overflow: 'hidden',
      }}
    >
      <TempyLandingContainer
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
          alignItems: 'center',
          gap: { xs: 5, md: 6, lg: 8 },
        }}
      >
        {/* Text column */}
        <Stack spacing={3} sx={{ alignItems: 'flex-start', minWidth: 0 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: LANDING_RADIUS.pill,
              bgcolor: LANDING_COLORS.white,
              border: `1px solid ${LANDING_COLORS.border}`,
              color: LANDING_COLORS.primary,
            }}
          >
            <Iconify icon="solar:stars-minimalistic-bold" width={14} />
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {HERO_CONTENT.eyebrow}
            </Typography>
          </Stack>

          <Typography component="h1" sx={{ ...LANDING_TYPE.h1, color: LANDING_COLORS.navy }}>
            {HERO_CONTENT.titleLead}{' '}
            <Box component="span" sx={{ color: LANDING_COLORS.primary, display: { md: 'block' } }}>
              {HERO_CONTENT.titleAccent}
            </Box>
          </Typography>

          <Typography sx={{ ...LANDING_TYPE.body, color: LANDING_COLORS.textSecondary, maxWidth: 540 }}>
            {HERO_CONTENT.description}
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ width: { xs: 1, sm: 'auto' } }}
          >
            <TempyLandingButton
              component={RouterLink}
              href={paths.auth.jwt.signUp}
              arrow
              sx={{ width: { xs: 1, sm: 'auto' }, minWidth: { sm: 160 } }}
            >
              Post a shift
            </TempyLandingButton>
            <TempyLandingButton
              type="button"
              tone="outlined"
              startIcon={<Iconify icon="solar:hand-money-linear" width={20} />}
              onClick={() => scrollToLandingSection(LANDING_SECTION_IDS.howItWorks)}
              sx={{ width: { xs: 1, sm: 'auto' }, minWidth: { sm: 200 } }}
            >
              See how bidding works
            </TempyLandingButton>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 3 }}>
            {HERO_CONTENT.notes.map((note) => (
              <Stack key={note.label} direction="row" spacing={1} alignItems="center">
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: '50%',
                    bgcolor: LANDING_COLORS.primarySoft,
                    color: LANDING_COLORS.primary,
                  }}
                >
                  <Iconify icon={note.icon} width={16} />
                </Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: LANDING_COLORS.textSecondary }}>
                  {note.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>

        {/* Image column */}
        <Box sx={{ position: 'relative', minWidth: 0, pb: { md: 4 }, pr: { md: 4 } }}>
          <Box
            sx={{
              width: 1,
              aspectRatio: { xs: '4 / 3', md: '5 / 4' },
              maxHeight: { md: 560 },
              borderRadius: LANDING_RADIUS.lg,
              overflow: 'hidden',
              boxShadow: LANDING_SHADOWS.cardHover,
              bgcolor: LANDING_COLORS.primarySoft,
            }}
          >
            <Box
              component="img"
              src={LANDING_HERO_IMAGE}
              alt="Smiling care professional"
              draggable={false}
              onContextMenu={(event) => event.preventDefault()}
              onDragStart={(event) => event.preventDefault()}
              sx={{
                width: 1,
                height: 1,
                objectFit: 'cover',
                objectPosition: 'center top',
                display: 'block',
                pointerEvents: 'none',
                userSelect: 'none',
                WebkitUserDrag: 'none',
                WebkitTouchCallout: 'none',
              }}
            />
          </Box>

          <Box
            sx={{
              position: { xs: 'static', md: 'absolute' },
              right: { md: 0 },
              bottom: { md: 0 },
              mt: { xs: 2, md: 0 },
            }}
          >
            <BidsCard />
          </Box>
        </Box>
      </TempyLandingContainer>
    </Box>
  );
}
