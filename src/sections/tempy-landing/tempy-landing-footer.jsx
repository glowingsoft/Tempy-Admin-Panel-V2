import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { HEALTH_CARE_LOGO } from 'src/components/logo/logo';

import { FOOTER_CONTENT } from './tempy-landing-content';
import { TempyLandingContainer } from './tempy-landing-section';
import { LANDING_NAV_LINKS, scrollToLandingSection } from './tempy-landing-nav-utils';
import { LANDING_COLORS } from './tempy-landing-theme';

const headingSx = {
  fontSize: 14,
  fontWeight: 700,
  color: LANDING_COLORS.white,
  mb: 2,
};

const linkSx = {
  fontSize: 14,
  color: LANDING_COLORS.textOnDarkMuted,
  alignSelf: 'flex-start',
  py: { xs: 0.5, md: 0 }, // larger tap target on touch screens
  '&:hover': { color: LANDING_COLORS.white },
};

function FooterColumn({ title, children, sx }) {
  return (
    <Box sx={{ minWidth: 0, ...sx }}>
      <Typography sx={headingSx}>{title}</Typography>
      <Stack spacing={{ xs: 0.5, md: 1.25 }}>{children}</Stack>
    </Box>
  );
}

export function TempyLandingFooter() {
  const location = useLocation();

  const handleHash = (hash) => (event) => {
    if (location.pathname === '/') {
      event.preventDefault();
      scrollToLandingSection(hash);
      window.history.replaceState(null, '', `#${hash}`);
    }
  };

  return (
    <Box component="footer" sx={{ bgcolor: LANDING_COLORS.footerBg, pt: { xs: 6, md: 9 }, pb: { xs: 3, md: 4 } }}>
      <TempyLandingContainer>
        <Box
          sx={{
            display: 'grid',
            // xs: brand full width, Explore + Account side by side, Legal full width
            // sm: brand full width, three link columns in one row
            // md+: brand + three link columns in one row
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: '1.4fr 1fr 1fr 1fr' },
            columnGap: { xs: 3, md: 6 },
            rowGap: { xs: 4, md: 6 },
          }}
        >
          <Stack spacing={2} sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, maxWidth: { xs: 420, md: 300 } }}>
            <Box
              component={RouterLink}
              href="/"
              aria-label="Tempy home"
              sx={{
                alignSelf: 'flex-start',
                display: 'inline-flex',
                p: 1,
                borderRadius: '10px',
                bgcolor: LANDING_COLORS.white,
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.18)',
              }}
            >
              <Box
                component="img"
                src={HEALTH_CARE_LOGO}
                alt="Tempy"
                draggable={false}
                sx={{
                  display: 'block',
                  width: { xs: 52, md: 56 },
                  height: 'auto',
                  userSelect: 'none',
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 14, lineHeight: 1.6, color: LANDING_COLORS.textOnDarkMuted }}>
              {FOOTER_CONTENT.blurb}
            </Typography>
          </Stack>

          <FooterColumn title="Explore">
            {LANDING_NAV_LINKS.map((link) => (
              <Link
                key={link.hash}
                component={RouterLink}
                href={`/#${link.hash}`}
                underline="none"
                onClick={handleHash(link.hash)}
                sx={linkSx}
              >
                {link.label}
              </Link>
            ))}
          </FooterColumn>

          <FooterColumn title="Account">
            {FOOTER_CONTENT.account.map((link) => (
              <Link key={link.label} component={RouterLink} href={link.href} underline="none" sx={linkSx}>
                {link.label}
              </Link>
            ))}
          </FooterColumn>

          <FooterColumn title="Legal and contact" sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
            {FOOTER_CONTENT.legal.map((link) => (
              <Link key={link.label} component={RouterLink} href={link.href} underline="none" sx={linkSx}>
                {link.label}
              </Link>
            ))}
            <Typography sx={{ fontSize: 12, lineHeight: 1.6, color: 'rgba(255,255,255,0.5)' }}>
              {FOOTER_CONTENT.legalNote}
            </Typography>
          </FooterColumn>
        </Box>

        <Box
          sx={{
            mt: { xs: 4, md: 7 },
            pt: 3,
            borderTop: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <Typography
            sx={{
              fontSize: 13,
              color: 'rgba(255,255,255,0.55)',
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            © {new Date().getFullYear()} Tempy. All rights reserved.
          </Typography>
        </Box>
      </TempyLandingContainer>
    </Box>
  );
}
