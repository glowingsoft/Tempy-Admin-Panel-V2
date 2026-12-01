import { useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import useScrollTrigger from '@mui/material/useScrollTrigger';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';
import { HEALTH_CARE_LOGO } from 'src/components/logo/logo';
import { TempyBrand } from 'src/components/tempy-brand';

import { TempyLandingButton } from './tempy-landing-button';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_NAV_LINKS, scrollToLandingSection } from './tempy-landing-nav-utils';
import { LANDING_COLORS, LANDING_SHADOWS, LANDING_NAV_HEIGHT } from './tempy-landing-theme';

const linkSx = {
  px: 1.5,
  py: 0.75,
  fontSize: 14,
  fontWeight: 600,
  color: LANDING_COLORS.textPrimary,
  borderRadius: '8px',
  cursor: 'pointer',
  '&:hover': { color: LANDING_COLORS.primary, bgcolor: LANDING_COLORS.primarySofter },
};

function LandingLogo({ size = 36, onClick }) {
  return (
    <Box
      component={RouterLink}
      href="/"
      aria-label="Tempy home"
      onClick={onClick}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, textDecoration: 'none' }}
    >
      <Box
        component="img"
        src={HEALTH_CARE_LOGO}
        alt="Tempy"
        sx={{ width: size, height: size, objectFit: 'contain' }}
      />
      <TempyBrand sx={{ fontSize: 22, color: LANDING_COLORS.navy, letterSpacing: 0.5 }} />
    </Box>
  );
}

export function TempyLandingNavbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 8 });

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
        bgcolor: scrolled ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${scrolled ? 'transparent' : LANDING_COLORS.border}`,
        boxShadow: scrolled ? LANDING_SHADOWS.nav : 'none',
        transition: 'box-shadow 0.25s, background-color 0.25s',
      }}
    >
      <TempyLandingContainer
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
      >
        <LandingLogo onClick={handleLogoClick} />

        <Stack
          component="nav"
          direction="row"
          spacing={0.5}
          sx={{ display: { xs: 'none', md: 'flex' } }}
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

        <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: 'none', md: 'flex' } }}>
          <Link component={RouterLink} href={paths.auth.jwt.signIn} underline="none" sx={linkSx}>
            Sign in
          </Link>
          <TempyLandingButton component={RouterLink} href={paths.auth.jwt.signUp} size="small" arrow>
            Join Tempy
          </TempyLandingButton>
        </Stack>

        <IconButton
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          sx={{ display: { md: 'none' }, color: LANDING_COLORS.navy }}
        >
          <Iconify icon="solar:hamburger-menu-linear" width={26} />
        </IconButton>
      </TempyLandingContainer>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: { xs: '82vw', sm: 320 }, maxWidth: 320, p: 3 } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
          <LandingLogo size={32} onClick={handleLogoClick} />
          <IconButton aria-label="Close menu" onClick={() => setOpen(false)}>
            <Iconify icon="solar:close-circle-linear" />
          </IconButton>
        </Stack>

        <Stack spacing={0.5}>
          {LANDING_NAV_LINKS.map((link) => (
            <Link
              key={link.hash}
              component={RouterLink}
              href={`/#${link.hash}`}
              underline="none"
              onClick={handleNav(link.hash)}
              sx={{ ...linkSx, py: 1.25, display: 'block' }}
            >
              {link.label}
            </Link>
          ))}
        </Stack>

        <Stack spacing={1.25} sx={{ mt: 3 }}>
          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signIn}
            tone="outlined"
            fullWidth
            onClick={() => setOpen(false)}
          >
            Sign in
          </TempyLandingButton>
          <TempyLandingButton
            component={RouterLink}
            href={paths.auth.jwt.signUp}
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
