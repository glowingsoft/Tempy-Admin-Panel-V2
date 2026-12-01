import { useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';
import { HEALTH_CARE_LOGO } from 'src/components/logo/logo';

import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_NAV_LINKS, scrollToLandingSection } from './tempy-landing-nav-utils';
import { LANDING_FONTS, LANDING_COLORS, LANDING_SHADOWS, LANDING_NAV_HEIGHT } from './tempy-landing-theme';

// text-sm font-semibold text-slate-600 hover:text-tempy-blue
const linkSx = {
  fontSize: 14,
  lineHeight: '20px',
  fontWeight: 600,
  color: LANDING_COLORS.slate600,
  cursor: 'pointer',
  transition: 'color 0.15s',
  '&:hover': { color: LANDING_COLORS.primary },
};

function LandingLogo({ size = 40, onClick }) {
  return (
    <Box
      component={RouterLink}
      href="/"
      aria-label="Tempy home"
      onClick={onClick}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, flexShrink: 0, textDecoration: 'none' }}
    >
      <Box component="img" src={HEALTH_CARE_LOGO} alt="" sx={{ width: size, height: size, objectFit: 'contain' }} />
      <Typography
        component="span"
        sx={{
          fontFamily: LANDING_FONTS.heading,
          fontSize: 24,
          lineHeight: '32px',
          fontWeight: 800,
          letterSpacing: '-0.025em',
          color: LANDING_COLORS.navy,
        }}
      >
        Tempy
      </Typography>
    </Box>
  );
}

export function TempyLandingNavbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const handleNav = useCallback(
    (hash) => (event) => {
      setOpen(false);
      if (location.pathname === '/') {
        event.preventDefault();
        scrollToLandingSection(hash);
        window.history.replaceState(null, '', `#${hash}`);
      }
    },
    [location.pathname]
  );

  const handleLogoClick = useCallback(
    (event) => {
      setOpen(false);
      if (location.pathname === '/') {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.replaceState(null, '', '/');
      }
    },
    [location.pathname]
  );

  return (
    <Box
      component="header"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        height: LANDING_NAV_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        // border-b border-slate-100 bg-white/95 backdrop-blur
        bgcolor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${LANDING_COLORS.slate100}`,
      }}
    >
      {/* mx-auto max-w-7xl px-5 sm:px-8 (padding sits inside the 1280px) */}
      <TempyLandingContainer
        sx={{ maxWidth: 1280, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}
      >
        <LandingLogo onClick={handleLogoClick} />

        <Stack
          component="nav"
          aria-label="Main navigation"
          direction="row"
          alignItems="center"
          spacing={3.5}
          sx={{ display: { xs: 'none', lg: 'flex' } }}
        >
          {LANDING_NAV_LINKS.map((link) => (
            <Link
              key={link.hash}
              component={RouterLink}
              href={`/#${link.hash}`}
              underline="none"
              onClick={handleNav(link.hash)}
              sx={linkSx}
            >
              {link.label}
            </Link>
          ))}
        </Stack>

        <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
          <Link
            component={RouterLink}
            href={paths.auth.jwt.signIn}
            underline="none"
            sx={{ ...linkSx, display: { xs: 'none', sm: 'inline' }, color: LANDING_COLORS.navy }}
          >
            Sign in
          </Link>
          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signUp}
            size="small"
            arrow
            sx={{ boxShadow: LANDING_SHADOWS.sm }}
          >
            Join Tempy
          </TempyLandingButton>
          <IconButton
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            sx={{ display: { lg: 'none' }, color: LANDING_COLORS.navy }}
          >
            <Iconify icon="lucide:menu" width={24} />
          </IconButton>
        </Stack>
      </TempyLandingContainer>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: { xs: '82vw', sm: 320 }, maxWidth: 320, p: 3 } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <LandingLogo size={36} onClick={handleLogoClick} />
          <IconButton aria-label="Close menu" onClick={() => setOpen(false)}>
            <Iconify icon="lucide:x" width={22} />
          </IconButton>
        </Stack>

        <Stack spacing={2.5}>
          {LANDING_NAV_LINKS.map((link) => (
            <Link
              key={link.hash}
              component={RouterLink}
              href={`/#${link.hash}`}
              underline="none"
              onClick={handleNav(link.hash)}
              sx={{ ...linkSx, fontSize: 16 }}
            >
              {link.label}
            </Link>
          ))}
        </Stack>

        <Stack spacing={1.25} sx={{ mt: 4 }}>
          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signIn}
            tone="outlined"
            size="medium"
            fullWidth
            onClick={() => setOpen(false)}
          >
            Sign in
          </TempyLandingButton>
          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signUp}
            size="medium"
            fullWidth
            arrow
            onClick={() => setOpen(false)}
          >
            Join Tempy
          </TempyLandingButton>
        </Stack>
      </Drawer>
    </Box>
  );
}
