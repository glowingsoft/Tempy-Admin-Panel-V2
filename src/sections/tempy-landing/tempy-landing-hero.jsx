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

const protectImageProps = {
  draggable: false,
  onContextMenu: (event) => event.preventDefault(),
  onDragStart: (event) => event.preventDefault(),
};

function BidsCard() {
  return (
    <Box
      sx={{
        // absolute -bottom-5 left-4 right-4 sm:left-auto sm:right-[-1rem] sm:w-[300px]
        position: 'absolute',
        bottom: -20,
        left: { xs: 16, sm: 'auto' },
        right: { xs: 16, sm: -16 },
        width: { sm: 300 },
        p: { xs: 2, sm: 2.5 },
        borderRadius: LANDING_RADIUS['2xl'],
        border: '1px solid rgba(255, 255, 255, 0.7)',
        bgcolor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        boxShadow: LANDING_SHADOWS.xl,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 700, color: LANDING_COLORS.navy }}>
          Compare each bid
        </Typography>
        <Box
          component="span"
          sx={{
            px: 1.25,
            py: 0.5,
            fontSize: 11,
            lineHeight: '16px',
            fontWeight: 700,
            borderRadius: LANDING_RADIUS.pill,
            color: LANDING_COLORS.primary,
            bgcolor: LANDING_COLORS.sky100,
          }}
        >
          Your choice
        </Box>
      </Stack>

      <Stack spacing={1.25}>
        {HERO_CONTENT.bids.map((bid) => (
          <Stack
            key={bid.label}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ px: 1.5, py: 1.25, borderRadius: LANDING_RADIUS.xl, bgcolor: LANDING_COLORS.slate50 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              {/* grid h-8 w-8 place-items-center rounded-full bg-blue-100|bg-sky-100 text-tempy-blue */}
              <Box
                component="span"
                aria-hidden
                sx={{
                  width: 32,
                  height: 32,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  fontSize: 12,
                  fontWeight: 600,
                  color: LANDING_COLORS.primary,
                  bgcolor: bid.tone === 'sky' ? LANDING_COLORS.sky100 : LANDING_COLORS.blue100,
                }}
              >
                {bid.initial}
              </Box>
              <Typography sx={{ fontSize: 12, lineHeight: '16px', fontWeight: 600, color: LANDING_COLORS.slate700 }}>
                {bid.label}
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 12, lineHeight: '16px', fontWeight: 700, color: LANDING_COLORS.navy }}>
              {bid.chip}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Typography sx={{ mt: 1.5, fontSize: 11, lineHeight: '16px', color: LANDING_COLORS.slate500 }}>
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
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        background: LANDING_GRADIENTS.hero,
        pt: `${LANDING_NAV_HEIGHT}px`,
      }}
    >
      {/* Soft sky blob: absolute -right-24 top-12 -z-10 h-72 w-72 rounded-full bg-tempy-sky/35 blur-3xl */}
      <Box
        aria-hidden
        sx={{
          pointerEvents: 'none',
          position: 'absolute',
          right: -96,
          top: LANDING_NAV_HEIGHT + 48,
          zIndex: -1,
          width: 288,
          height: 288,
          borderRadius: '50%',
          bgcolor: 'rgba(168, 220, 248, 0.35)',
          filter: 'blur(64px)',
        }}
      />

      <TempyLandingContainer
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '0.92fr 1.08fr' },
          alignItems: 'center',
          gap: { xs: 5, lg: 6 },
          py: { xs: 7, sm: 10, lg: 12 },
        }}
      >
        {/* Text column */}
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 672, minWidth: 0 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              display: 'inline-flex',
              mb: 3,
              px: 1.75,
              py: 1,
              borderRadius: LANDING_RADIUS.pill,
              border: `1px solid ${LANDING_COLORS.sky200}`,
              bgcolor: 'rgba(255, 255, 255, 0.8)',
              boxShadow: LANDING_SHADOWS.sm,
            }}
          >
            <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: LANDING_COLORS.primary }} />
            <Typography
              sx={{
                fontSize: 12,
                lineHeight: '16px',
                fontWeight: 700,
                letterSpacing: '0.13em',
                textTransform: 'uppercase',
                color: LANDING_COLORS.navy,
              }}
            >
              {HERO_CONTENT.eyebrow}
            </Typography>
          </Stack>

          <Typography component="h1" sx={{ ...LANDING_TYPE.h1, color: LANDING_COLORS.navy }}>
            {HERO_CONTENT.titleLead}{' '}
            <Box component="span" sx={{ color: LANDING_COLORS.primary }}>
              {HERO_CONTENT.titleAccent}
            </Box>
          </Typography>

          <Typography
            sx={{
              mt: 3,
              maxWidth: 576,
              fontSize: { xs: 16, sm: 18 },
              lineHeight: { xs: '28px', sm: '32px' },
              color: LANDING_COLORS.slate600,
            }}
          >
            {HERO_CONTENT.description}
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <TempyLandingButton component={RouterLink} href={paths.auth.jwt.signUp} arrow elevated>
              Post a shift
            </TempyLandingButton>
            <TempyLandingButton
              type="button"
              tone="outlined"
              onClick={() => scrollToLandingSection(LANDING_SECTION_IDS.howItWorks)}
            >
              See how bidding works
            </TempyLandingButton>
          </Stack>

          <Stack direction="row" flexWrap="wrap" sx={{ mt: 3.5, columnGap: 2.5, rowGap: 1 }}>
            {HERO_CONTENT.notes.map((note) => (
              <Stack key={note.label} direction="row" spacing={1} alignItems="center">
                <Iconify icon={note.icon} width={16} sx={{ color: LANDING_COLORS.primary, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: LANDING_COLORS.slate600 }}>
                  {note.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Image column */}
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          {/* Glow: absolute -inset-5 rounded-[2.5rem] bg-sky-200/40 blur-2xl */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: -20,
              borderRadius: '40px',
              bgcolor: 'rgba(184, 230, 254, 0.4)',
              filter: 'blur(40px)',
            }}
          />

          <Box
            component="img"
            src={LANDING_HERO_IMAGE}
            alt="A healthcare professional in navy scrubs, ready to provide care"
            {...protectImageProps}
            sx={{
              position: 'relative',
              display: 'block',
              width: 1,
              height: { xs: 330, sm: 430, lg: 510 },
              borderRadius: LANDING_RADIUS.banner,
              objectFit: 'cover',
              objectPosition: '62% center',
              boxShadow: LANDING_SHADOWS.heroImage,
              pointerEvents: 'none',
              userSelect: 'none',
              WebkitUserDrag: 'none',
              WebkitTouchCallout: 'none',
            }}
          />

          <BidsCard />
        </Box>
      </TempyLandingContainer>
    </Box>
  );
}
