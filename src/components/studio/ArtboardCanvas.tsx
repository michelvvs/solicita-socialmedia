import { Fragment, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { STUDIO_FORMATS } from '../../data/studioPresets';
import type {
  CardSurfaceStyle,
  GraphicOverlayStyle,
  StudioFormatId,
  StudioSlide,
  TextureStyle,
} from '../../types/studio';

interface ArtboardCanvasProps {
  format: StudioFormatId;
  slide: StudioSlide;
  slideIndex?: number;
  totalSlides?: number;
  showSafeZones?: boolean;
}

function renderEditorialHeadline(text: string, emColor: string) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} style={{ fontStyle: 'italic', color: emColor }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Componente de Card Autoral Solicita — ZERO borda grossa lateral/superior e ZERO contorno degradê colorido.
 * Formas esculturais limpas com contraste tonal, hairline monocromática quase imperceptível e sombra difusa:
 * - asymmetric-radius: cantos assimétricos (42px/10px) + contraste tonal limpo
 * - sculpted-trapezoid: trapezóide suave com cantos arredondados e preenchimento sólido/tonal limpo
 * - frosted-glass: vidro fosco editorial translúcido com borda de luz neutra
 * - tonal-layered: canto ancorado (32px/6px) com superfície tonal suave sem borda aparente
 */
function EditorialCard({
  styleKind,
  isDarkCanvas,
  featured = false,
  mirror = false,
  padding = '30px 30px',
  uid,
  children,
}: {
  styleKind: CardSurfaceStyle;
  isDarkCanvas: boolean;
  featured?: boolean;
  mirror?: boolean;
  padding?: string;
  uid: string;
  children: ReactNode;
}) {
  const innerBg = featured
    ? isDarkCanvas
      ? 'linear-gradient(155deg, #FAF9F6 0%, #EFECE4 100%)'
      : 'linear-gradient(155deg, #2C2663 0%, #201B4A 100%)'
    : isDarkCanvas
      ? 'linear-gradient(155deg, rgba(246,245,241,0.10) 0%, rgba(246,245,241,0.05) 100%)'
      : 'linear-gradient(155deg, #FFFFFF 0%, #F4F2EB 100%)';

  const subtleBorder = featured
    ? isDarkCanvas
      ? '1px solid rgba(41, 35, 92, 0.12)'
      : '1px solid rgba(255, 255, 255, 0.08)'
    : isDarkCanvas
      ? '1px solid rgba(246, 245, 241, 0.14)'
      : '1px solid rgba(41, 35, 92, 0.11)';

  // 1) TRAPEZÓIDE ESCULPIDO COM CANTOS ARREDONDADOS (LIMPO, SEM BORDA COLORIDA)
  if (styleKind === 'sculpted-trapezoid') {
    const fillId = `trap-fill-${uid}`;
    const dPath = mirror
      ? 'M 28,2 L 372,18 Q 398,20 398,46 L 398,266 Q 398,294 370,296 L 28,284 Q 2,282 2,256 L 2,28 Q 2,2 28,2 Z'
      : 'M 28,18 L 372,2 Q 398,2 398,28 L 398,256 Q 398,282 372,284 L 30,296 Q 2,294 2,266 L 2,46 Q 2,20 28,18 Z';

    const stopStart = featured
      ? isDarkCanvas
        ? '#FAF9F6'
        : '#2C2663'
      : isDarkCanvas
        ? 'rgba(246,245,241,0.11)'
        : '#FFFFFF';
    const stopEnd = featured
      ? isDarkCanvas
        ? '#ECE8DE'
        : '#1E1946'
      : isDarkCanvas
        ? 'rgba(246,245,241,0.05)'
        : '#F1EFE7';

    const strokeColor = featured
      ? isDarkCanvas
        ? 'rgba(41, 35, 92, 0.12)'
        : 'rgba(255, 255, 255, 0.09)'
      : isDarkCanvas
        ? 'rgba(246, 245, 241, 0.16)'
        : 'rgba(41, 35, 92, 0.13)';

    return (
      <div
        style={{
          position: 'relative',
          padding: '38px 34px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          filter: 'drop-shadow(0 20px 30px rgba(41, 35, 92, 0.10))',
        }}
      >
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={fillId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={stopStart} />
              <stop offset="100%" stopColor={stopEnd} />
            </linearGradient>
          </defs>
          <path
            d={dPath}
            fill={`url(#${fillId})`}
            stroke={strokeColor}
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {children}
        </div>
      </div>
    );
  }

  // 2) FROSTED GLASS EDITORIAL (VIDRO FOSCO NEUTRO, SEM DEGRADÊ COLORIDO)
  if (styleKind === 'frosted-glass') {
    const radius = mirror ? '12px 38px 12px 38px' : '38px 12px 38px 12px';
    const glassBg = featured
      ? isDarkCanvas
        ? 'rgba(246, 245, 241, 0.90)'
        : 'rgba(41, 35, 92, 0.90)'
      : isDarkCanvas
        ? 'rgba(255, 255, 255, 0.09)'
        : 'rgba(246, 245, 241, 0.78)';

    const glassBorder = featured
      ? isDarkCanvas
        ? '1.5px solid rgba(255, 255, 255, 0.7)'
        : '1.5px solid rgba(246, 245, 241, 0.16)'
      : isDarkCanvas
        ? '1.5px solid rgba(246, 245, 241, 0.2)'
        : '1.5px solid rgba(41, 35, 92, 0.09)';

    return (
      <div
        style={{
          borderRadius: radius,
          background: glassBg,
          border: glassBorder,
          backdropFilter: 'blur(22px) saturate(1.15)',
          WebkitBackdropFilter: 'blur(22px) saturate(1.15)',
          padding,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxSizing: 'border-box',
          boxShadow: '0 22px 44px -26px rgba(41, 35, 92, 0.22), inset 0 1px 0 rgba(255,255,255,0.45)',
        }}
      >
        {children}
      </div>
    );
  }

  // 3) TONAL LAYERED (SEM BORDA APARENTE · CANTO ANCORADO + ELEVAÇÃO SUAVE)
  if (styleKind === 'tonal-layered') {
    const radius = mirror ? '32px 32px 6px 32px' : '32px 32px 32px 6px';
    return (
      <div
        style={{
          borderRadius: radius,
          background: innerBg,
          padding,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxSizing: 'border-box',
          boxShadow: featured
            ? '0 24px 48px -24px rgba(30, 25, 71, 0.36)'
            : '0 16px 36px -24px rgba(41, 35, 92, 0.18)',
        }}
      >
        {children}
      </div>
    );
  }

  // 4) ASYMMETRIC RADIUS (CANTOS ASSIMÉTRICOS 42px / 10px + HAIRLINE NEUTRA QUASE INVISÍVEL)
  const radius = mirror ? '10px 42px 10px 42px' : '42px 10px 42px 10px';
  return (
    <div
      style={{
        borderRadius: radius,
        background: innerBg,
        border: subtleBorder,
        padding,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        boxSizing: 'border-box',
        boxShadow: featured
          ? '0 24px 44px -24px rgba(30, 25, 71, 0.34)'
          : '0 18px 36px -26px rgba(41, 35, 92, 0.16)',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Selo flutuante editorial limpo (vidro fosco neutro + ponto de acento discreto, sem borda degradê).
 */
function FloatingBadgePill({
  label,
  isDark,
  accentHex,
  floatingOverPhoto = false,
}: {
  label: string;
  isDark: boolean;
  accentHex: string;
  floatingOverPhoto?: boolean;
}) {
  return (
    <div
      style={{
        padding: '10px 20px',
        borderRadius: '20px 6px 20px 6px',
        backgroundColor: floatingOverPhoto
          ? 'rgba(41, 35, 92, 0.86)'
          : isDark
            ? 'rgba(246, 245, 241, 0.10)'
            : 'rgba(255, 255, 255, 0.86)',
        border: floatingOverPhoto
          ? '1px solid rgba(246, 245, 241, 0.22)'
          : isDark
            ? '1px solid rgba(246, 245, 241, 0.2)'
            : '1px solid rgba(41, 35, 92, 0.14)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        color: floatingOverPhoto ? '#F6F5F1' : isDark ? '#F6F5F1' : '#29235C',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        boxShadow: floatingOverPhoto ? '0 14px 28px -12px rgba(27,23,61,0.38)' : 'none',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: accentHex,
          display: 'inline-block',
        }}
      />
      <span>{label}</span>
    </div>
  );
}

function ArtboardHalftone({ opacity, isDark }: { opacity: number; isDark: boolean }) {
  const cols = 28;
  const rows = 44;
  const spacing = 18;
  const dots: Array<{ cx: number; cy: number; r: number }> = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const progress = col / (cols - 1);
      const radius = 0.7 + progress * 2.5;
      dots.push({
        cx: 9 + col * spacing,
        cy: 9 + row * spacing,
        r: Number(radius.toFixed(2)),
      });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${cols * spacing + 12} ${rows * spacing + 12}`}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '54%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill={isDark ? '#F6F5F1' : '#29235C'}
          fillOpacity={isDark ? Math.min(opacity * 1.25, 0.2) : opacity}
        />
      ))}
    </svg>
  );
}

function ArtboardLowRes({ isDark, accentHex }: { isDark: boolean; accentHex: string }) {
  const pattern = [
    [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 2, 1],
    [0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    [0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 2],
    [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1],
  ];

  const cellSize = 26;
  const width = pattern[0].length * cellSize;
  const height = pattern.length * cellSize;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: 390,
        height: 280,
        pointerEvents: 'none',
        zIndex: 2,
      }}
      aria-hidden="true"
    >
      {pattern.map((row, y) =>
        row.map((val, x) => {
          if (val === 0) return null;
          const isAccent = val === 2;
          return (
            <rect
              key={`${x}-${y}`}
              x={x * cellSize}
              y={y * cellSize}
              width={cellSize - 4}
              height={cellSize - 4}
              fill={isAccent ? accentHex : isDark ? '#F6F5F1' : '#29235C'}
              fillOpacity={isAccent ? 0.92 : isDark ? 0.14 : 0.1}
            />
          );
        })
      )}
    </svg>
  );
}

function TextureLayer({
  texture,
  isDark,
  uid,
}: {
  texture: TextureStyle;
  isDark: boolean;
  uid: string;
}) {
  if (texture === 'none') return null;

  if (texture === 'paper-grain') {
    const filterId = `grain-${uid}`;
    return (
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 3,
          opacity: isDark ? 0.085 : 0.065,
          mixBlendMode: isDark ? 'screen' : 'multiply',
        }}
        aria-hidden="true"
      >
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
    );
  }

  if (texture === 'architectural-grid') {
    const lineColor = isDark ? 'rgba(246, 245, 241, 0.065)' : 'rgba(41, 35, 92, 0.055)';
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
          backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
    );
  }

  const hatchColor = isDark ? 'rgba(246, 245, 241, 0.075)' : 'rgba(41, 35, 92, 0.065)';
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: '28%',
        pointerEvents: 'none',
        zIndex: 2,
        backgroundImage: `repeating-linear-gradient(-45deg, ${hatchColor} 0px, ${hatchColor} 1.5px, transparent 1.5px, transparent 12px)`,
        borderLeft: `1px solid ${hatchColor}`,
      }}
    />
  );
}

function GraphicOverlayLayer({
  overlay,
  isDark,
  accentHex,
  safeMarginX,
  safeTop,
  safeBottom,
}: {
  overlay: GraphicOverlayStyle;
  isDark: boolean;
  accentHex: string;
  safeMarginX: number;
  safeTop: number;
  safeBottom: number;
}) {
  if (overlay === 'none') return null;

  const markColor = isDark ? 'rgba(246, 245, 241, 0.34)' : 'rgba(41, 35, 92, 0.28)';

  if (overlay === 'monogram-watermark') {
    return (
      <img
        src={isDark ? '/assets/brand/solicita_logo_white.png' : '/assets/brand/solicita_logo.png'}
        alt=""
        style={{
          position: 'absolute',
          right: -130,
          bottom: 110,
          width: 680,
          height: 680,
          objectFit: 'contain',
          opacity: isDark ? 0.065 : 0.048,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />
    );
  }

  if (overlay === 'registration-marks') {
    const cornerSize = 22;
    const insetX = Math.max(safeMarginX - 30, 32);
    const insetTop = Math.max(safeTop - 30, 32);
    const insetBottom = Math.max(safeBottom - 30, 32);
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}>
        <span style={{ position: 'absolute', top: insetTop, left: insetX, width: cornerSize, height: cornerSize, borderTop: `2px solid ${markColor}`, borderLeft: `2px solid ${markColor}` }} />
        <span style={{ position: 'absolute', top: insetTop, right: insetX, width: cornerSize, height: cornerSize, borderTop: `2px solid ${markColor}`, borderRight: `2px solid ${markColor}` }} />
        <span style={{ position: 'absolute', bottom: insetBottom, left: insetX, width: cornerSize, height: cornerSize, borderBottom: `2px solid ${markColor}`, borderLeft: `2px solid ${markColor}` }} />
        <span style={{ position: 'absolute', bottom: insetBottom, right: insetX, width: cornerSize, height: cornerSize, borderBottom: `2px solid ${accentHex}`, borderRight: `2px solid ${accentHex}` }} />
        <span style={{ position: 'absolute', top: '50%', left: insetX - 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 18, color: markColor, transform: 'translateY(-50%)' }}>+</span>
        <span style={{ position: 'absolute', top: '50%', right: insetX - 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 18, color: accentHex, transform: 'translateY(-50%)' }}>+</span>
      </div>
    );
  }

  if (overlay === 'vertical-ticker') {
    return (
      <div
        style={{
          position: 'absolute',
          top: '50%',
          right: 22,
          transform: 'translateY(-50%) rotate(180deg)',
          writingMode: 'vertical-rl',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          color: markColor,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          pointerEvents: 'none',
          zIndex: 6,
        }}
      >
        <span>SOLICITA · LICITAÇÕES PÚBLICAS</span>
        <span style={{ width: 6, height: 6, backgroundColor: accentHex, display: 'inline-block' }} />
        <span>AGENTE SOL</span>
      </div>
    );
  }

  if (overlay === 'split-rule') {
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 3 }}>
        <div
          style={{
            position: 'absolute',
            top: safeTop + 68,
            bottom: safeBottom + 70,
            left: safeMarginX - 28,
            width: 1.5,
            backgroundColor: markColor,
          }}
        />
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: safeMarginX - 33,
            width: 11,
            height: 11,
            backgroundColor: accentHex,
            transform: 'translateY(-50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: 0,
            width: 46,
            height: 3,
            backgroundColor: accentHex,
          }}
        />
      </div>
    );
  }

  return null;
}

export function ArtboardCanvas({
  format,
  slide,
  slideIndex = 0,
  totalSlides = 1,
  showSafeZones = false,
}: ArtboardCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const spec = STUDIO_FORMATS[format];
  const layout = slide.layout ?? 'hero-impact';
  const rawCardStyle = slide.cardStyle as string | undefined;
  const cardStyle: CardSurfaceStyle =
    rawCardStyle === 'asymmetric-radius' ||
    rawCardStyle === 'tonal-layered' ||
    rawCardStyle === 'frosted-glass' ||
    rawCardStyle === 'sculpted-trapezoid'
      ? rawCardStyle
      : rawCardStyle === 'gradient-rim'
        ? 'tonal-layered'
        : 'asymmetric-radius';
  const isPhotoBleed = layout === 'hero-photo-bleed';
  const isDark = isPhotoBleed || slide.surface === 'indigo';
  const isStories = format === 'instagram-stories';
  const isLinkedInSquare = format === 'linkedin-card';
  const texture = slide.texture ?? 'paper-grain';
  const overlay = slide.overlay ?? 'none';
  const hasOffsetFrame = overlay === 'offset-frame';

  // Normaliza variantes legadas de logo para a nova regra simplificada:
  // primeira página = só o S centralizado; última página = logo completo centralizado; miolo = limpo (ou escolha explícita)
  const rawLogo = slide.logoVariant as string | undefined;
  const resolvedLogo: 'symbol-center' | 'wordmark-center' | 'none' =
    rawLogo === 'symbol-center' || rawLogo === 'wordmark-center' || rawLogo === 'none'
      ? rawLogo
      : rawLogo === 'wordmark'
        ? 'wordmark-center'
        : rawLogo === 'symbol' || rawLogo === 'symbol-text'
          ? 'symbol-center'
          : totalSlides > 1
            ? slideIndex === 0
              ? 'symbol-center'
              : slideIndex === totalSlides - 1
                ? 'wordmark-center'
                : 'none'
            : 'wordmark-center';

  const bgColor =
    slide.surface === 'indigo'
      ? '#29235C'
      : slide.surface === 'white'
        ? '#FFFFFF'
        : '#F6F5F1';

  const primaryText = isDark ? '#FFFFFF' : '#29235C';
  const secondaryText = isDark ? 'rgba(246, 245, 241, 0.86)' : '#4A4668';
  const mutedText = isDark ? 'rgba(246, 245, 241, 0.68)' : '#6C6982';
  const hairline = isDark ? 'rgba(246, 245, 241, 0.22)' : 'rgba(41, 35, 92, 0.16)';

  const accentHex =
    slide.accent === 'burnt-orange'
      ? isDark
        ? '#FB923C'
        : '#EA580C'
      : isDark
        ? '#F6C177'
        : '#D97706';

  const photoFilter = slide.photoEditorialGrade
    ? 'saturate(0.86) contrast(1.02) brightness(0.98)'
    : 'none';

  const effectiveHeaderMeta =
    spec.isMultiSlide && totalSlides > 1
      ? `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`
      : slide.headerMeta;

  const hasPhoto = Boolean(slide.photoUrl && slide.photoLayout !== 'none');
  const headlineSize = isStories ? 84 : isLinkedInSquare ? 68 : hasPhoto && slide.photoLayout === 'framed' ? 66 : 78;
  const bodySize = isStories ? 37 : isLinkedInSquare ? 32 : 34;

  const verticalMarginStyle =
    slide.verticalAlign === 'top'
      ? { marginBottom: 'auto', marginTop: 20 }
      : slide.verticalAlign === 'bottom'
        ? { marginTop: 'auto', marginBottom: 16 }
        : { margin: 'auto 0' };

  const renderDataWidget = () => {
    if (slide.dataWidget === 'sol-finding') {
      return (
        <EditorialCard
          styleKind={cardStyle}
          isDarkCanvas={isDark}
          featured={false}
          padding="30px 34px"
          uid={`${uid}-sol`}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 22,
                fontWeight: 600,
                color: accentHex,
                letterSpacing: '0.04em',
              }}
            >
              {slide.solFindingLabel}
            </span>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 22,
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                color: primaryText,
              }}
            >
              SCORE SOL: {slide.solScore}/100
            </span>
          </div>

          <div style={{ fontSize: 30, lineHeight: 1.42, fontWeight: 500, color: primaryText }}>
            {slide.solFindingText}
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
            {Array.from({ length: 16 }).map((_, idx) => {
              const filledCount = Math.round((slide.solScore / 100) * 16);
              const isFilled = idx < filledCount;
              const isEdge = idx === filledCount - 1;
              return (
                <span
                  key={idx}
                  style={{
                    width: 22,
                    height: 14,
                    borderRadius: 3,
                    backgroundColor: isEdge
                      ? accentHex
                      : isFilled
                        ? isDark
                          ? '#F6F5F1'
                          : '#29235C'
                        : isDark
                          ? 'rgba(246,245,241,0.16)'
                          : 'rgba(41,35,92,0.12)',
                  }}
                />
              );
            })}
          </div>
        </EditorialCard>
      );
    }

    if (slide.dataWidget === 'checklist') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', borderTop: `2px solid ${hairline}` }}>
          {slide.checklistItems.map((line, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '64px 1fr',
                gap: 16,
                padding: '22px 0',
                borderBottom: `2px solid ${hairline}`,
                alignItems: 'baseline',
              }}
            >
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 26,
                  fontWeight: 600,
                  color: accentHex,
                }}
              >
                0{i + 1}
              </span>
              <span style={{ fontSize: 32, lineHeight: 1.38, color: primaryText, fontWeight: 500 }}>
                {line}
              </span>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <div
      data-artboard-root="true"
      style={{
        width: spec.width,
        height: spec.height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: isPhotoBleed ? '#1B173D' : bgColor,
        color: primaryText,
        fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        boxSizing: 'border-box',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      {/* Foto Full-Bleed para Capa de Alto Impacto */}
      {isPhotoBleed && (
        <>
          <img
            src={slide.photoUrl || '/assets/photography/desk-wood-macbook.jpg'}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'saturate(0.82) contrast(1.05) brightness(0.86)',
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(27,23,61,0.52) 0%, rgba(27,23,61,0.28) 34%, rgba(27,23,61,0.86) 66%, rgba(27,23,61,0.97) 100%)',
              zIndex: 1,
            }}
          />
        </>
      )}

      {/* Fundo fotográfico opcional */}
      {!isPhotoBleed && hasPhoto && slide.photoLayout === 'backdrop' && layout !== 'split-photo-top' && layout !== 'hero-split-asymmetric' && (
        <>
          <img
            src={slide.photoUrl}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: photoFilter,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: isDark
                ? 'linear-gradient(115deg, rgba(41,35,92,0.93) 0%, rgba(41,35,92,0.82) 58%, rgba(41,35,92,0.62) 100%)'
                : 'linear-gradient(115deg, rgba(246,245,241,0.94) 0%, rgba(246,245,241,0.84) 60%, rgba(246,245,241,0.48) 100%)',
              zIndex: 0,
            }}
          />
        </>
      )}

      {/* Texturas, Grafismos e Sobreposições */}
      <TextureLayer texture={texture} isDark={isDark} uid={uid} />
      {slide.graphic === 'halftone' && (
        <ArtboardHalftone opacity={slide.halftoneOpacity} isDark={isDark} />
      )}
      {slide.graphic === 'lowres' && (
        <ArtboardLowRes isDark={isDark} accentHex={accentHex} />
      )}
      <GraphicOverlayLayer
        overlay={overlay}
        isDark={isDark}
        accentHex={accentHex}
        safeMarginX={spec.safeMarginX}
        safeTop={spec.safeTop}
        safeBottom={spec.safeBottom}
      />

      {/* Safe Zones overlay (preview) */}
      {showSafeZones && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}>
          {isStories ? (
            <>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: spec.safeTop,
                  backgroundColor: 'rgba(234, 88, 12, 0.15)',
                  borderBottom: '3px dashed rgba(234, 88, 12, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 22,
                  color: '#B54106',
                }}
              >
                ZONA DE INTERFACE TOPO · 250px LIVRES
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: spec.safeBottom,
                  backgroundColor: 'rgba(234, 88, 12, 0.15)',
                  borderTop: '3px dashed rgba(234, 88, 12, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 22,
                  color: '#B54106',
                }}
              >
                ZONA DE INTERFACE BASE · 340px LIVRES
              </div>
              <div
                style={{
                  position: 'absolute',
                  top: spec.safeTop,
                  bottom: spec.safeBottom,
                  left: spec.safeMarginX,
                  right: spec.safeMarginX,
                  border: '2px dashed rgba(217, 119, 6, 0.65)',
                }}
              />
            </>
          ) : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderTop: `${spec.safeTop}px solid rgba(217, 119, 6, 0.12)`,
                borderBottom: `${spec.safeBottom}px solid rgba(217, 119, 6, 0.12)`,
                borderLeft: `${spec.safeMarginX}px solid rgba(217, 119, 6, 0.12)`,
                borderRight: `${spec.safeMarginX}px solid rgba(217, 119, 6, 0.12)`,
                boxShadow: 'inset 0 0 0 2px rgba(217, 119, 6, 0.6)',
              }}
            />
          )}
        </div>
      )}

      {/* Camada principal dentro das margens seguras */}
      <div
        style={{
          position: 'relative',
          zIndex: 8,
          width: '100%',
          height: '100%',
          paddingTop: isStories ? spec.safeTop + 28 : spec.safeTop,
          paddingBottom: isStories ? spec.safeBottom + 24 : spec.safeBottom - 8,
          paddingLeft: spec.safeMarginX,
          paddingRight: spec.safeMarginX,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Cabeçalho editorial leve */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 20,
            borderBottom: isLinkedInSquare
              ? `3px solid ${isDark ? '#F6F5F1' : '#29235C'}`
              : `1.5px solid ${hairline}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: accentHex,
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: accentHex,
              }}
            >
              {slide.eyebrow}
            </span>
          </div>

          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 23,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              color: mutedText,
            }}
          >
            {effectiveHeaderMeta}
          </span>
        </div>

        {/* ============================================================
            CAPA 1: HERO PHOTO BLEED
        ============================================================ */}
        {layout === 'hero-photo-bleed' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              gap: 28,
              flex: 1,
              paddingBottom: 38,
            }}
          >
            {slide.floatingBadge?.trim() && (
              <div>
                <FloatingBadgePill
                  label={slide.floatingBadge}
                  isDark={true}
                  accentHex={accentHex}
                  floatingOverPhoto={true}
                />
              </div>
            )}

            <h1
              style={{
                margin: 0,
                fontFamily: "'Newsreader', Georgia, serif",
                fontWeight: 500,
                fontSize: isStories ? 104 : isLinkedInSquare ? 94 : 106,
                lineHeight: 1.01,
                letterSpacing: '-0.03em',
                color: '#FFFFFF',
                maxWidth: '98%',
              }}
            >
              {renderEditorialHeadline(slide.headline, accentHex)}
            </h1>

            {slide.body.trim() && (
              <p
                style={{
                  margin: 0,
                  fontSize: 32,
                  lineHeight: 1.4,
                  color: 'rgba(246, 245, 241, 0.88)',
                  maxWidth: '88%',
                }}
              >
                {slide.body}
              </p>
            )}
          </div>
        )}

        {/* ============================================================
            CAPA 2: HERO IMPACT
        ============================================================ */}
        {layout === 'hero-impact' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 32,
              flex: 1,
              paddingTop: 18,
              paddingBottom: 24,
            }}
          >
            {slide.floatingBadge?.trim() && (
              <div>
                <FloatingBadgePill
                  label={slide.floatingBadge}
                  isDark={isDark}
                  accentHex={accentHex}
                />
              </div>
            )}

            <h1
              style={{
                margin: 0,
                fontFamily: "'Newsreader', Georgia, serif",
                fontWeight: 500,
                fontSize: isStories ? 106 : isLinkedInSquare ? 96 : 112,
                lineHeight: 1.01,
                letterSpacing: '-0.032em',
                color: primaryText,
                maxWidth: '98%',
              }}
            >
              {renderEditorialHeadline(slide.headline, accentHex)}
            </h1>

            {slide.body.trim() && (
              <p style={{ margin: 0, fontSize: 32, lineHeight: 1.42, color: secondaryText, maxWidth: '88%' }}>
                {slide.body}
              </p>
            )}
          </div>
        )}

        {/* ============================================================
            CAPA 3: HERO SPLIT ASYMMETRIC (FOTO ASSIMÉTRICA + SELO GLASS)
        ============================================================ */}
        {layout === 'hero-split-asymmetric' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 34,
              flex: 1,
              paddingTop: 32,
              paddingBottom: 20,
            }}
          >
            <div style={{ position: 'relative', height: isStories ? 520 : isLinkedInSquare ? 390 : 445 }}>
              {/* Moldura deslocada neutra monocromática com cantos assimétricos */}
              <div
                style={{
                  position: 'absolute',
                  top: 18,
                  left: 24,
                  right: 0,
                  bottom: 0,
                  borderRadius: '44px 12px 44px 12px',
                  border: isDark
                    ? '1.5px solid rgba(246, 245, 241, 0.25)'
                    : '1.5px solid rgba(41, 35, 92, 0.22)',
                  pointerEvents: 'none',
                }}
              />

              {/* Fotografia com cantos assimétricos 44px / 12px */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 22,
                  bottom: 18,
                  borderRadius: '44px 12px 44px 12px',
                  overflow: 'hidden',
                  backgroundColor: '#1E1947',
                  boxShadow: '0 22px 44px -22px rgba(41, 35, 92, 0.34)',
                }}
              >
                <img
                  src={slide.photoUrl || '/assets/photography/gavel-institutional.jpg'}
                  alt=""
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    filter: photoFilter,
                  }}
                />
              </div>

              {/* Selo flutuante vidro fosco + borda degradê cruzando a foto */}
              {slide.floatingBadge?.trim() && (
                <div style={{ position: 'absolute', bottom: -16, right: 34, zIndex: 4 }}>
                  <FloatingBadgePill
                    label={slide.floatingBadge}
                    isDark={true}
                    accentHex={accentHex}
                    floatingOverPhoto={true}
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 14 }}>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontWeight: 500,
                  fontSize: isStories ? 86 : isLinkedInSquare ? 76 : 86,
                  lineHeight: 1.04,
                  letterSpacing: '-0.026em',
                  color: primaryText,
                }}
              >
                {renderEditorialHeadline(slide.headline, accentHex)}
              </h1>
              {slide.body.trim() && (
                <p style={{ margin: 0, fontSize: 31, lineHeight: 1.44, color: secondaryText, maxWidth: '94%' }}>
                  {slide.body}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 4: SPLIT PHOTO TOP
        ============================================================ */}
        {layout === 'split-photo-top' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 34,
              flex: 1,
              paddingTop: 32,
              paddingBottom: 24,
            }}
          >
            <div
              style={{
                position: 'relative',
                flex: isStories ? '0 0 500px' : isLinkedInSquare ? '0 0 390px' : '0 0 430px',
              }}
            >
              {hasOffsetFrame && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '16px -14px -14px 16px',
                    borderRadius: '40px 10px 40px 10px',
                    border: `2px solid ${accentHex}`,
                    pointerEvents: 'none',
                  }}
                />
              )}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  borderRadius: '40px 10px 40px 10px',
                  overflow: 'hidden',
                  backgroundColor: isDark ? '#1E1947' : '#E7E4DC',
                  boxShadow: '0 22px 44px -24px rgba(41, 35, 92, 0.3)',
                }}
              >
                <img
                  src={slide.photoUrl || '/assets/photography/desk-wood-macbook.jpg'}
                  alt=""
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    filter: photoFilter,
                  }}
                />
              </div>
              {slide.floatingBadge?.trim() && (
                <div style={{ position: 'absolute', bottom: -18, left: 28, zIndex: 4 }}>
                  <FloatingBadgePill
                    label={slide.floatingBadge}
                    isDark={true}
                    accentHex={accentHex}
                    floatingOverPhoto={true}
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 12 }}>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontWeight: 500,
                  fontSize: isStories ? 72 : 68,
                  lineHeight: 1.08,
                  letterSpacing: '-0.022em',
                  color: primaryText,
                }}
              >
                {renderEditorialHeadline(slide.headline, accentHex)}
              </h1>
              {slide.body.trim() && (
                <p style={{ margin: 0, fontSize: 33, lineHeight: 1.45, color: secondaryText }}>
                  {slide.body}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 5: SPLIT TWO COLUMN (CARDS AUTORAIS SEM BORDA GROSSA)
        ============================================================ */}
        {layout === 'split-two-column' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 38,
              margin: 'auto 0',
              paddingTop: 22,
              paddingBottom: 22,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontFamily: "'Newsreader', Georgia, serif",
                fontWeight: 500,
                fontSize: isStories ? 70 : 66,
                lineHeight: 1.09,
                letterSpacing: '-0.022em',
                color: primaryText,
              }}
            >
              {renderEditorialHeadline(slide.headline, accentHex)}
            </h1>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isStories ? '1fr' : '1fr 1fr',
                gap: 26,
                alignItems: 'stretch',
              }}
            >
              <EditorialCard
                styleKind={cardStyle}
                isDarkCanvas={isDark}
                featured={false}
                mirror={false}
                padding="34px 32px"
                uid={`${uid}-c1`}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 21,
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    color: mutedText,
                    textTransform: 'uppercase',
                  }}
                >
                  {slide.compareLeftLabel}
                </span>
                <div
                  style={{
                    fontFamily: "'Newsreader', Georgia, serif",
                    fontSize: 40,
                    lineHeight: 1.14,
                    color: primaryText,
                    opacity: 0.92,
                  }}
                >
                  {slide.compareLeftTitle}
                </div>
                <p style={{ margin: 0, fontSize: 28, lineHeight: 1.46, color: secondaryText }}>
                  {slide.compareLeftBody}
                </p>
              </EditorialCard>

              <EditorialCard
                styleKind={cardStyle}
                isDarkCanvas={isDark}
                featured={true}
                mirror={true}
                padding="34px 32px"
                uid={`${uid}-c2`}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 21,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: isDark ? '#D97706' : '#F6C177',
                    textTransform: 'uppercase',
                  }}
                >
                  {slide.compareRightLabel}
                </span>
                <div
                  style={{
                    fontFamily: "'Newsreader', Georgia, serif",
                    fontSize: 40,
                    lineHeight: 1.14,
                    color: isDark ? '#29235C' : '#FFFFFF',
                  }}
                >
                  {slide.compareRightTitle}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 28,
                    lineHeight: 1.46,
                    color: isDark ? '#4A4668' : 'rgba(246,245,241,0.9)',
                  }}
                >
                  {slide.compareRightBody}
                </p>
              </EditorialCard>
            </div>
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 6: DATA MATRIX (GRADE 2x2 COM CARDS AUTORAIS)
        ============================================================ */}
        {layout === 'data-matrix' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 32,
              margin: 'auto 0',
              paddingTop: 18,
              paddingBottom: 18,
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "'Newsreader', Georgia, serif",
                  fontWeight: 500,
                  fontSize: isStories ? 68 : 66,
                  lineHeight: 1.08,
                  letterSpacing: '-0.022em',
                  color: primaryText,
                }}
              >
                {renderEditorialHeadline(slide.headline, accentHex)}
              </h1>
              {slide.body.trim() && (
                <p style={{ margin: '14px 0 0', fontSize: 30, lineHeight: 1.42, color: secondaryText }}>
                  {slide.body}
                </p>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isStories ? '1fr' : '1fr 1fr',
                gap: 22,
              }}
            >
              {(() => {
                const visibleCards = (slide.matrixItems ?? []).slice(0, 4);
                return visibleCards.map((card, idx) => {
                  const spanFull = !isStories && visibleCards.length === 3 && idx === 2;
                  return (
                    <div key={idx} style={spanFull ? { gridColumn: '1 / -1' } : undefined}>
                      <EditorialCard
                        styleKind={cardStyle}
                        isDarkCanvas={isDark}
                        featured={idx === 0}
                        mirror={idx % 2 === 1}
                        padding={isStories ? '24px 26px' : '28px 30px'}
                        uid={`${uid}-m${idx}`}
                      >
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: 23,
                            fontWeight: 600,
                            color: idx === 0 && !isDark ? '#F6C177' : accentHex,
                          }}
                        >
                          {card.num}
                        </span>
                        <div
                          style={{
                            fontFamily: "'Newsreader', Georgia, serif",
                            fontSize: 38,
                            lineHeight: 1.13,
                            fontWeight: 500,
                            color: idx === 0 ? (isDark ? '#29235C' : '#FFFFFF') : primaryText,
                          }}
                        >
                          {card.title}
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 27,
                            lineHeight: 1.4,
                            color: idx === 0 ? (isDark ? '#4A4668' : 'rgba(246,245,241,0.88)') : secondaryText,
                          }}
                        >
                          {card.detail}
                        </p>
                      </EditorialCard>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 7: BIG QUOTE (MANIFESTO MONUMENTAL)
        ============================================================ */}
        {layout === 'big-quote' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 32,
              margin: 'auto 0',
              paddingLeft: 38,
              borderLeft: `5px solid ${accentHex}`,
            }}
          >
            <div
              style={{
                fontFamily: "'Newsreader', Georgia, serif",
                fontWeight: 500,
                fontSize: isStories ? 88 : slide.headline.length > 105 ? 76 : 90,
                lineHeight: 1.05,
                letterSpacing: '-0.026em',
                color: primaryText,
              }}
            >
              {renderEditorialHeadline(slide.headline, accentHex)}
            </div>

            {slide.body.trim() && (
              <p style={{ margin: 0, fontSize: 33, lineHeight: 1.46, color: secondaryText, maxWidth: '94%' }}>
                {slide.body}
              </p>
            )}

            {slide.quoteAttribution.trim() && (
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 23,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: accentHex,
                  paddingTop: 6,
                }}
              >
                — {slide.quoteAttribution}
              </div>
            )}

            {isStories && slide.storyCtaLabel.trim() && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '18px 30px',
                  borderRadius: '20px 6px 20px 6px',
                  backgroundColor: isDark ? '#F6F5F1' : '#29235C',
                  color: isDark ? '#29235C' : '#FFFFFF',
                  fontSize: 24,
                  fontWeight: 600,
                }}
              >
                {slide.storyCtaLabel} ↗
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 8: SOL INTELLIGENCE
        ============================================================ */}
        {layout === 'sol-intelligence' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 36,
              margin: 'auto 0',
              paddingTop: 22,
              paddingBottom: 22,
            }}
          >
            {slide.dataWidget === 'metric' ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: isStories ? '1fr' : isLinkedInSquare ? '360px 1fr' : '330px 1fr',
                  gap: 44,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    borderRight: isStories ? 'none' : `2px solid ${hairline}`,
                    borderBottom: isStories ? `2px solid ${hairline}` : 'none',
                    paddingRight: isStories ? 0 : 36,
                    paddingBottom: isStories ? 28 : 0,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Newsreader', Georgia, serif",
                      fontSize: isLinkedInSquare ? 122 : 114,
                      lineHeight: 0.96,
                      letterSpacing: '-0.03em',
                      fontVariantNumeric: 'tabular-nums',
                      color: primaryText,
                    }}
                  >
                    {slide.metricValue}
                  </div>
                  <div style={{ marginTop: 18, fontSize: 24, fontWeight: 600, lineHeight: 1.3, color: accentHex }}>
                    {slide.metricUnit}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                  <h1
                    style={{
                      margin: 0,
                      fontFamily: "'Newsreader', Georgia, serif",
                      fontWeight: 500,
                      fontSize: isLinkedInSquare ? 60 : 58,
                      lineHeight: 1.11,
                      letterSpacing: '-0.02em',
                      color: primaryText,
                    }}
                  >
                    {renderEditorialHeadline(slide.headline, accentHex)}
                  </h1>
                  {slide.body.trim() && (
                    <p style={{ margin: 0, fontSize: 31, lineHeight: 1.46, color: secondaryText }}>
                      {slide.body}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <h1
                  style={{
                    margin: 0,
                    fontFamily: "'Newsreader', Georgia, serif",
                    fontWeight: 500,
                    fontSize: isStories ? 76 : 72,
                    lineHeight: 1.09,
                    letterSpacing: '-0.022em',
                    color: primaryText,
                    maxWidth: '94%',
                  }}
                >
                  {renderEditorialHeadline(slide.headline, accentHex)}
                </h1>
                {slide.body.trim() && (
                  <p style={{ margin: 0, fontSize: bodySize, lineHeight: 1.52, color: secondaryText, maxWidth: '94%' }}>
                    {slide.body}
                  </p>
                )}
                {renderDataWidget()}
              </>
            )}
          </div>
        )}

        {/* ============================================================
            ARQUITETURA 9: EDITORIAL COVER CLÁSSICO
        ============================================================ */}
        {layout === 'editorial-cover' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: isStories ? 40 : 34,
              paddingTop: 24,
              paddingBottom: 24,
              ...verticalMarginStyle,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontFamily: "'Newsreader', Georgia, serif",
                fontWeight: 500,
                fontSize: headlineSize,
                lineHeight: 1.11,
                letterSpacing: '-0.022em',
                color: primaryText,
                maxWidth: slide.graphic !== 'none' ? '92%' : '100%',
              }}
            >
              {renderEditorialHeadline(slide.headline, accentHex)}
            </h1>

            {slide.body.trim() && (
              <p style={{ margin: 0, fontSize: bodySize, lineHeight: 1.54, color: secondaryText, maxWidth: '94%' }}>
                {slide.body}
              </p>
            )}

            {hasPhoto && slide.photoLayout === 'framed' && (
              <div style={{ position: 'relative', height: isStories ? 440 : isLinkedInSquare ? 340 : 380 }}>
                {hasOffsetFrame && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: '14px -14px -14px 14px',
                      border: `2px solid ${accentHex}`,
                      borderRadius: '38px 10px 38px 10px',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: '38px 10px 38px 10px',
                    overflow: 'hidden',
                    backgroundColor: isDark ? '#1E1947' : '#FFFFFF',
                  }}
                >
                  <img
                    src={slide.photoUrl}
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      filter: photoFilter,
                    }}
                  />
                </div>
              </div>
            )}

            {renderDataWidget()}

            {isStories && slide.storyCtaLabel.trim() && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '18px 30px',
                  borderRadius: '20px 6px 20px 6px',
                  backgroundColor: isDark ? '#F6F5F1' : '#29235C',
                  color: isDark ? '#29235C' : '#FFFFFF',
                  fontSize: 24,
                  fontWeight: 600,
                  letterSpacing: '0.03em',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span>{slide.storyCtaLabel}</span>
                <span>↗</span>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            ASSINATURA SIMPLIFICADA E CENTRALIZADA (SEM RODAPÉ COMPLEXO)
            - Primeira página: só o símbolo "S" centralizado
            - Última página / peça única: logo completo centralizado
            - Miolo: limpo (ou "S" discreto se escolhido)
        ============================================================ */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: resolvedLogo === 'none' ? 12 : 66,
            paddingTop: resolvedLogo === 'none' ? 0 : 12,
          }}
        >
          {resolvedLogo === 'symbol-center' && (
            <img
              src={isDark ? '/assets/brand/solicita_logo_white.png' : '/assets/brand/solicita_logo.png'}
              alt="Solicita"
              style={{
                height: 52,
                width: 52,
                objectFit: 'contain',
                display: 'block',
                opacity: 0.94,
              }}
            />
          )}

          {resolvedLogo === 'wordmark-center' && (
            <img
              src={isDark ? '/assets/brand/solicita_logo2_white.png' : '/assets/brand/solicita_logo2.png'}
              alt="Solicita — Soluções em Licitações Públicas"
              style={{
                height: isLinkedInSquare ? 62 : 58,
                width: 'auto',
                maxWidth: 340,
                objectFit: 'contain',
                display: 'block',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface ScaledArtboardProps extends ArtboardCanvasProps {
  maxWidth?: number;
}

export function ScaledArtboard({
  format,
  slide,
  slideIndex,
  totalSlides,
  showSafeZones,
  maxWidth,
}: ScaledArtboardProps) {
  const spec = STUDIO_FORMATS[format];
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(maxWidth ?? 380);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const update = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) setContainerWidth(nextWidth);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = containerWidth / spec.width;
  const scaledHeight = Math.round(spec.height * scale);

  return (
    <div
      ref={hostRef}
      style={{
        width: '100%',
        maxWidth: maxWidth ? `${maxWidth}px` : undefined,
        height: `${scaledHeight}px`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: spec.width,
          height: spec.height,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <ArtboardCanvas
          format={format}
          slide={slide}
          slideIndex={slideIndex}
          totalSlides={totalSlides}
          showSafeZones={showSafeZones}
        />
      </div>
    </div>
  );
}
