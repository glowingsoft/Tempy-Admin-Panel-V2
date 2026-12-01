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
import { LANDING_FONTS, LANDING_COLORS } from './tempy-landing-theme';

// text-sm font-bold text-white
const headingSx = {
  fontSize: 14,
  lineHeight: '20px',
  fontWeight: 700,
  color: LANDING_COLORS.white,
};

// text-sm text-slate-300 hover:text-white
const linkSx = {
  alignSelf: 'flex-start',
  fontSize: 14,
  lineHeight: '20px',
  color: LANDING_COLORS.slate300,
  transition: 'color 0.15s',
  '&:hover': { color: LANDING_COLORS.white },
};

function FooterColumn({ title, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="h2" sx={headingSx}>
        {title}
      </Typography>
      <Stack component="ul" spacing={1.5} sx={{ mt: 2, p: 0, listStyle: 'none' }}>
        {children}
      </Stack>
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
    // bg-slate-950 px-5 py-12 text-slate-300 sm:px-8
    <Box component="footer" sx={{ bgcolor: LANDING_COLORS.slate950, py: 6, color: LANDING_COLORS.slate300 }}>
      <TempyLandingContainer>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: 5,
          }}
        >
          <Box>
            <Box
              component={RouterLink}
              href="/"
              aria-label="Tempy home"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, textDecoration: 'none' }}
            >
              <Box
                component="img"
                src={HEALTH_CARE_LOGO}
                alt=""
                draggable={false}
                sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: LANDING_COLORS.white, objectFit: 'contain' }}
              />
              <Typography
                component="span"
                sx={{
                  fontFamily: LANDING_FONTS.heading,
                  fontSize: 20,
                  lineHeight: '28px',
                  fontWeight: 800,
                  color: LANDING_COLORS.white,
                }}
              >
                Tempy
              </Typography>
            </Box>
            <Typography sx={{ mt: 2, maxWidth: 320, fontSize: 14, lineHeight: '24px', color: LANDING_COLORS.slate400 }}>
              {FOOTER_CONTENT.blurb}
            </Typography>
          </Box>

          <FooterColumn title="Explore">
            {LANDING_NAV_LINKS.map((link) => (
              <li key={link.hash}>
                <Link
                  component={RouterLink}
                  href={`/#${link.hash}`}
                  underline="none"
                  onClick={handleHash(link.hash)}
                  sx={linkSx}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Account">
            {FOOTER_CONTENT.account.map((link) => (
              <li key={link.label}>
                <Link component={RouterLink} href={link.href} underline="none" sx={linkSx}>
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <Box>
            <FooterColumn title="Legal and contact">
              {FOOTER_CONTENT.legal.map((link) => (
                <li key={link.label}>
                  <Link component={RouterLink} href={link.href} underline="none" sx={linkSx}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
            <Typography sx={{ mt: 2, fontSize: 12, lineHeight: '20px', color: LANDING_COLORS.slate500 }}>
              {FOOTER_CONTENT.legalNote}
            </Typography>
          </Box>
        </Box>

        {/* mt-10 border-t border-white/10 pt-6 text-xs text-slate-500 */}
        <Typography
          sx={{
            mt: 5,
            pt: 3,
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            fontSize: 12,
            lineHeight: '16px',
            color: LANDING_COLORS.slate500,
          }}
        >
          © {new Date().getFullYear()} Tempy. All rights reserved.
        </Typography>
      </TempyLandingContainer>
    </Box>
  );
}
