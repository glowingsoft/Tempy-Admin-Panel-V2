import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';

import { SplashScreen } from 'src/components/loading-screen';

import { TempyLandingCta } from '../tempy-landing-cta';
import { TempyLandingHero } from '../tempy-landing-hero';
import { TempyLandingFaqs } from '../tempy-landing-faqs';
import { TempyLandingSteps } from '../tempy-landing-steps';
import { TempyLandingNavbar } from '../tempy-landing-navbar';
import { TempyLandingFooter } from '../tempy-landing-footer';
import { TempyLandingQuality } from '../tempy-landing-quality';
import { LANDING_COLORS } from '../tempy-landing-theme';
import { TempyLandingWorkflow } from '../tempy-landing-workflow';
import { TempyLandingAudiences } from '../tempy-landing-audiences';
import { TempyLandingHighlights } from '../tempy-landing-highlights';
import { TempyLandingSafeguards } from '../tempy-landing-safeguards';
import { scrollToLandingSection } from '../tempy-landing-nav-utils';
import { TempyLandingFlexibility } from '../tempy-landing-flexibility';
import { HERO_CONTENT, LANDING_HERO_IMAGE } from '../tempy-landing-content';

/** Images that must be ready before the landing page is revealed. */
const CRITICAL_IMAGES = [LANDING_HERO_IMAGE, ...HERO_CONTENT.bids.map((bid) => bid.avatar)];

/** Never keep the splash up longer than this, even on a slow network. */
const MAX_SPLASH_MS = 5000;

function useCriticalImagesReady(sources) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadImage = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve; // a broken image must not block the page
        img.src = src;
      });

    const timeout = new Promise((resolve) => {
      window.setTimeout(resolve, MAX_SPLASH_MS);
    });

    Promise.race([Promise.all(sources.map(loadImage)), timeout]).then(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [sources]);

  return ready;
}

export function TempyLandingView() {
  const { hash } = useLocation();
  const ready = useCriticalImagesReady(CRITICAL_IMAGES);

  // Hide the scrollbar and lock scrolling while the splash screen is visible.
  useEffect(() => {
    if (ready) return undefined;

    const html = document.documentElement;
    const { body } = document;
    const previous = { html: html.style.overflow, body: body.style.overflow };

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      html.style.overflow = previous.html;
      body.style.overflow = previous.body;
    };
  }, [ready]);

  useEffect(() => {
    if (!hash || !ready) return undefined;

    const timer = window.setTimeout(() => {
      scrollToLandingSection(hash);
    }, 150);

    return () => window.clearTimeout(timer);
  }, [hash, ready]);

  return (
    <>
      {!ready && <SplashScreen />}

      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: LANDING_COLORS.pageBg,
          color: LANDING_COLORS.textPrimary,
          overflowX: 'hidden',
        }}
      >
        <TempyLandingNavbar />

        <Box component="main" sx={{ flex: 1 }}>
          <TempyLandingHero />
          <TempyLandingHighlights />
          <TempyLandingSteps />
          <TempyLandingFlexibility />
          <TempyLandingSafeguards />
          <TempyLandingQuality />
          <TempyLandingAudiences />
          <TempyLandingWorkflow />
          <TempyLandingFaqs />
          <TempyLandingCta />
        </Box>

        <TempyLandingFooter />
      </Box>
    </>
  );
}
