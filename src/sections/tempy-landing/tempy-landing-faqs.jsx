import { useState } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { FAQS_CONTENT } from './tempy-landing-content';
import { TempyLandingSection } from './tempy-landing-section';
import { LANDING_SECTION_IDS } from './tempy-landing-nav-utils';
import {
  LANDING_TYPE,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
} from './tempy-landing-theme';

export function TempyLandingFaqs() {
  const [expanded, setExpanded] = useState(false);

  return (
    <TempyLandingSection id={LANDING_SECTION_IDS.faqs}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '0.8fr 1.2fr' },
          gap: { xs: 4, md: 8 },
          alignItems: 'start',
        }}
      >
        <Stack spacing={2} sx={{ alignItems: 'flex-start', position: { md: 'sticky' }, top: { md: 96 } }}>
          <Typography sx={landingEyebrowSx}>{FAQS_CONTENT.eyebrow}</Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, color: LANDING_COLORS.navy }}>
            {FAQS_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, color: LANDING_COLORS.textSecondary }}>
            {FAQS_CONTENT.description}
          </Typography>
          <Link
            component={RouterLink}
            href={paths.faqs}
            underline="none"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: 14,
              fontWeight: 700,
              color: LANDING_COLORS.primary,
            }}
          >
            {FAQS_CONTENT.linkLabel}
            <Iconify icon="solar:arrow-right-linear" width={16} />
          </Link>
        </Stack>

        <Stack spacing={1.5}>
          {FAQS_CONTENT.items.map((item, index) => (
            <Accordion
              key={item.question}
              disableGutters
              elevation={0}
              expanded={expanded === index}
              onChange={(_, isOpen) => setExpanded(isOpen ? index : false)}
              sx={{
                bgcolor: LANDING_COLORS.white,
                border: `1px solid ${expanded === index ? LANDING_COLORS.primary : LANDING_COLORS.border}`,
                borderRadius: `${LANDING_RADIUS.md} !important`,
                boxShadow: 'none',
                '&::before': { display: 'none' },
                transition: 'border-color 0.2s',
              }}
            >
              <AccordionSummary
                expandIcon={<Iconify icon="solar:alt-arrow-down-linear" sx={{ color: LANDING_COLORS.navy }} />}
                sx={{ px: { xs: 2, md: 2.5 }, py: 0.5 }}
              >
                <Typography sx={{ fontSize: 15, fontWeight: 700, color: LANDING_COLORS.navy, pr: 1 }}>
                  {item.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 2, md: 2.5 }, pt: 0, pb: 2.5 }}>
                <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.textSecondary }}>
                  {item.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Box>
    </TempyLandingSection>
  );
}
