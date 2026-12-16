import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  ThumbsUp,
} from 'lucide-react';
import { STUDIO_FORMATS } from '../../data/studioPresets';
import type { StudioFormatId, StudioSlide } from '../../types/studio';
import { ScaledArtboard } from './ArtboardCanvas';

interface SocialMockupFrameProps {
  format: StudioFormatId;
  slides: StudioSlide[];
  activeSlideIndex: number;
  caption: string;
  showSafeZones: boolean;
  viewMode: 'mockup' | 'clean';
  onSelectSlide: (index: number) => void;
}

function BrandAvatar({ size = 34 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '#F6F5F1',
        border: '1px solid rgba(41, 35, 92, 0.18)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.round(size * 0.18),
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <img
        src="/assets/brand/solicita_logo.png"
        alt="Solicita"
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
      />
    </div>
  );
}

export function SocialMockupFrame({
  format,
  slides,
  activeSlideIndex,
  caption,
  showSafeZones,
  viewMode,
  onSelectSlide,
}: SocialMockupFrameProps) {
  const spec = STUDIO_FORMATS[format];
  const currentSlide = slides[activeSlideIndex] ?? slides[0];
  const totalSlides = slides.length;

  const goPrev = () => onSelectSlide(activeSlideIndex > 0 ? activeSlideIndex - 1 : totalSlides - 1);
  const goNext = () => onSelectSlide(activeSlideIndex < totalSlides - 1 ? activeSlideIndex + 1 : 0);

  // Modo Arte Pura (sem moldura de rede social)
  if (viewMode === 'clean') {
    const cleanMaxW = format === 'instagram-stories' ? 320 : format === 'linkedin-card' ? 440 : 420;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
        <div
          style={{
            width: '100%',
            maxWidth: cleanMaxW,
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid var(--border-medium)',
            boxShadow: '0 20px 44px -20px rgba(41, 35, 92, 0.28)',
          }}
        >
          <ScaledArtboard
            format={format}
            slide={currentSlide}
            slideIndex={activeSlideIndex}
            totalSlides={totalSlides}
            showSafeZones={showSafeZones}
            maxWidth={cleanMaxW}
          />
        </div>

        {totalSlides > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="btn btn-secondary" style={{ height: 32, padding: '0 10px' }} onClick={goPrev}>
              <ChevronLeft size={15} />
              <span>Anterior</span>
            </button>
            <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
              Lâmina {activeSlideIndex + 1} de {totalSlides}
            </span>
            <button type="button" className="btn btn-secondary" style={{ height: 32, padding: '0 10px' }} onClick={goNext}>
              <span>Próxima</span>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    );
  }

  // ======================================================
  // MOCKUP 1: INSTAGRAM STORIES (9:16 COM OVERLAY NATIVO)
  // ======================================================
  if (format === 'instagram-stories') {
    return (
      <div className="mockup-phone-shell">
        <div className="mockup-story-screen">
          <ScaledArtboard
            format={format}
            slide={currentSlide}
            slideIndex={activeSlideIndex}
            totalSlides={totalSlides}
            showSafeZones={showSafeZones}
            maxWidth={330}
          />

          {/* Overlay simulado do topo do Instagram Stories (faixa de 250px) */}
          <div className="story-chrome-top">
            <div className="story-progress-bars">
              <span className="story-bar active" />
              <span className="story-bar" />
              <span className="story-bar" />
            </div>
            <div className="story-user-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BrandAvatar size={28} />
                <span style={{ fontWeight: 600, fontSize: '0.76rem' }}>solicita.oficial</span>
                <span style={{ fontSize: '0.72rem', opacity: 0.72 }}>2 h</span>
              </div>
              <MoreHorizontal size={16} />
            </div>
          </div>

          {/* Overlay simulado da base do Instagram Stories (faixa de 340px) */}
          <div className="story-chrome-bottom">
            <div className="story-reply-pill">Enviar mensagem...</div>
            <Heart size={20} strokeWidth={1.8} />
            <Send size={19} strokeWidth={1.8} />
          </div>
        </div>
      </div>
    );
  }

  // ======================================================
  // MOCKUP 2: LINKEDIN (FEED 1:1 OU PDF DOCUMENTO 4:5)
  // ======================================================
  if (spec.network === 'linkedin') {
    return (
      <div className="mockup-linkedin-card">
        <div className="mockup-li-header">
          <BrandAvatar size={42} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#1D1D1F' }}>
              Solicita — Soluções em Licitações Públicas
            </div>
            <div style={{ fontSize: '0.73rem', color: '#666666' }}>
              Tecnologia &amp; Inteligência em Compras Governamentais · SOL
            </div>
            <div style={{ fontSize: '0.7rem', color: '#666666', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>Agora ·</span>
              <Globe size={11} />
            </div>
          </div>
          <MoreHorizontal size={18} color="#666666" />
        </div>

        {caption.trim() && (
          <div className="mockup-li-caption">
            {caption.length > 260 ? `${caption.slice(0, 260)}… ver mais` : caption}
          </div>
        )}

        <div style={{ position: 'relative', backgroundColor: '#ECEAE2' }}>
          {format === 'linkedin-pdf' && (
            <div className="mockup-li-docbar">
              <span>Documento PDF · {totalSlides} páginas</span>
              <span className="tabular-nums">
                {activeSlideIndex + 1} / {totalSlides}
              </span>
            </div>
          )}

          <ScaledArtboard
            format={format}
            slide={currentSlide}
            slideIndex={activeSlideIndex}
            totalSlides={totalSlides}
            showSafeZones={showSafeZones}
            maxWidth={470}
          />

          {totalSlides > 1 && (
            <>
              <button
                type="button"
                className="mockup-carousel-arrow left"
                onClick={goPrev}
                aria-label="Página anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="mockup-carousel-arrow right"
                onClick={goNext}
                aria-label="Próxima página"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        <div className="mockup-li-actions">
          <span>
            <ThumbsUp size={15} /> Gostei
          </span>
          <span>
            <MessageCircle size={15} /> Comentar
          </span>
          <span>
            <Repeat2 size={15} /> Compartilhar
          </span>
          <span>
            <Send size={15} /> Enviar
          </span>
        </div>
      </div>
    );
  }

  // ======================================================
  // MOCKUP 3: INSTAGRAM FEED & CARROSSEL (4:5)
  // ======================================================
  return (
    <div className="mockup-ig-card">
      <div className="mockup-ig-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandAvatar size={32} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#1A1A1A', lineHeight: 1.2 }}>
              solicita.oficial
            </div>
            <div style={{ fontSize: '0.68rem', color: '#6E6E73' }}>Solicita · Agente SOL</div>
          </div>
        </div>
        <MoreHorizontal size={18} color="#1A1A1A" />
      </div>

      <div style={{ position: 'relative', backgroundColor: '#F6F5F1' }}>
        <ScaledArtboard
          format={format}
          slide={currentSlide}
          slideIndex={activeSlideIndex}
          totalSlides={totalSlides}
          showSafeZones={showSafeZones}
          maxWidth={390}
        />

        {totalSlides > 1 && (
          <>
            <div className="mockup-ig-counter tabular-nums">
              {activeSlideIndex + 1}/{totalSlides}
            </div>
            <button
              type="button"
              className="mockup-carousel-arrow left"
              onClick={goPrev}
              aria-label="Slide anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="mockup-carousel-arrow right"
              onClick={goNext}
              aria-label="Próximo slide"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>

      <div className="mockup-ig-footer">
        <div className="mockup-ig-iconrow">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Heart size={20} strokeWidth={1.8} />
            <MessageCircle size={20} strokeWidth={1.8} />
            <Send size={19} strokeWidth={1.8} />
          </div>

          {totalSlides > 1 && (
            <div className="mockup-ig-dots">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`mockup-ig-dot ${idx === activeSlideIndex ? 'active' : ''}`}
                  onClick={() => onSelectSlide(idx)}
                  aria-label={`Ir para lâmina ${idx + 1}`}
                />
              ))}
            </div>
          )}

          <Bookmark size={20} strokeWidth={1.8} />
        </div>

        {caption.trim() && (
          <div className="mockup-ig-caption">
            <strong>solicita.oficial</strong>{' '}
            {caption.length > 175 ? `${caption.slice(0, 175)}… mais` : caption}
          </div>
        )}
      </div>
    </div>
  );
}
