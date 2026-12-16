import { useEffect, useState } from 'react';
import { STUDIO_PRESETS } from '../../data/studioPresets';
import type { StudioFormatId, StudioSlide } from '../../types/studio';
import { ArtboardCanvas } from './ArtboardCanvas';

interface HeadlessRenderState {
  format: StudioFormatId;
  slide: StudioSlide;
  slideIndex: number;
  totalSlides: number;
}

declare global {
  interface Window {
    __SOLICITA_SET_RENDER_STATE__?: (next: HeadlessRenderState) => void;
    __SOLICITA_RENDER_READY__?: boolean;
  }
}

/**
 * Rota minimalista (?renderMode=studio) consumida pelo Chromium headless (Playwright)
 * para capturar o ArtboardCanvas em resolução nativa exata (1080x1350, 1200x1200, 1080x1920).
 */
export function HeadlessRenderView() {
  const [state, setState] = useState<HeadlessRenderState>(() => {
    const fallback = STUDIO_PRESETS[0].project;
    return {
      format: fallback.format,
      slide: fallback.slides[0],
      slideIndex: 0,
      totalSlides: fallback.slides.length,
    };
  });

  useEffect(() => {
    window.__SOLICITA_SET_RENDER_STATE__ = (next) => {
      setState(next);
    };
    window.__SOLICITA_RENDER_READY__ = true;
    return () => {
      delete window.__SOLICITA_SET_RENDER_STATE__;
      delete window.__SOLICITA_RENDER_READY__;
    };
  }, []);

  return (
    <div style={{ margin: 0, padding: 0, background: 'transparent', lineHeight: 0 }}>
      <ArtboardCanvas
        format={state.format}
        slide={state.slide}
        slideIndex={state.slideIndex}
        totalSlides={state.totalSlides}
        showSafeZones={false}
      />
    </div>
  );
}
