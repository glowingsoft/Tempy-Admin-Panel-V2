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
  LANDING_FONTS,
  LANDING_COLORS,
  LANDING_RADIUS,
  landingEyebrowSx,
  landingArrowLinkSx,
} from './tempy-landing-theme';

export function TempyLandingFaqs() {
  const [expanded, setExpanded] = useState(false);

  return (
    // bg-tempy-ice/60
    <TempyLandingSection id={LANDING_SECTION_IDS.faqs} bgcolor="rgba(239, 248, 253, 0.6)">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '0.75fr 1.25fr' },
          gap: 5,
        }}
      >
        <Box>
          <Typography sx={landingEyebrowSx}>{FAQS_CONTENT.eyebrow}</Typography>
          <Typography component="h2" sx={{ ...LANDING_TYPE.h2, mt: 2, color: LANDING_COLORS.navy }}>
            {FAQS_CONTENT.title}
          </Typography>
          <Typography sx={{ ...LANDING_TYPE.body, mt: 2, color: LANDING_COLORS.slate600 }}>
            {FAQS_CONTENT.description}
          </Typography>
          <Link component={RouterLink} href={paths.faqs} underline="none" sx={{ ...landingArrowLinkSx, mt: 3 }}>
            {FAQS_CONTENT.linkLabel}
            <Iconify icon="tempy:arrow-right" width={16} />
          </Link>
        </Box>

        <Stack spacing={1.5}>
          {FAQS_CONTENT.items.map((item, index) => (
            // rounded-2xl border border-sky-100 bg-white p-5
            <Accordion
              key={item.question}
              disableGutters
              elevation={0}
              expanded={expanded === index}
              onChange={(_, isOpen) => setExpanded(isOpen ? index : false)}
              sx={{
                p: 2.5,
                bgcolor: LANDING_COLORS.white,
                border: `1px solid ${LANDING_COLORS.sky100}`,
                borderRadius: `${LANDING_RADIUS['2xl']} !important`,
                boxShadow: 'none',
                '&::before': { display: 'none' },
                '&.Mui-expanded': { boxShadow: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<Iconify icon="tempy:chevron-down" width={18} sx={{ color: LANDING_COLORS.primary }} />}
                sx={{
                  p: 0,
                  minHeight: 0,
                  gap: 2,
                  '&.Mui-expanded': { minHeight: 0 },
                  '& .MuiAccordionSummary-content': { m: 0 },
                  '& .MuiAccordionSummary-content.Mui-expanded': { m: 0 },
                }}
              >
                <Typography
                  sx={{
                    fontFamily: LANDING_FONTS.heading,
                    fontSize: 16,
                    lineHeight: '24px',
                    fontWeight: 700,
                    color: LANDING_COLORS.navy,
                  }}
                >
                  {item.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0, pt: 1.5, pr: 4 }}>
                <Typography sx={{ ...LANDING_TYPE.small, color: LANDING_COLORS.slate600 }}>{item.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Box>
    </TempyLandingSection>
  );
}
