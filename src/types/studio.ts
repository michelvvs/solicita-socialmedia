export type StudioFormatId =
  | 'instagram-feed'
  | 'instagram-carousel'
  | 'linkedin-card'
  | 'linkedin-pdf'
  | 'instagram-stories';

export type SlideLayoutVariant =
  | 'hero-photo-bleed'
  | 'hero-impact'
  | 'hero-split-asymmetric'
  | 'editorial-cover'
  | 'split-photo-top'
  | 'split-two-column'
  | 'data-matrix'
  | 'big-quote'
  | 'sol-intelligence';

export type SurfaceTheme = 'alabaster' | 'white' | 'indigo';
export type AccentTone = 'amber' | 'burnt-orange';
export type GraphicStyle = 'none' | 'halftone' | 'lowres';
export type TextureStyle = 'none' | 'paper-grain' | 'architectural-grid' | 'diagonal-hatch';
export type GraphicOverlayStyle =
  | 'none'
  | 'monogram-watermark'
  | 'registration-marks'
  | 'offset-frame'
  | 'vertical-ticker'
  | 'split-rule';

export type PhotoLayout = 'none' | 'framed' | 'backdrop';
export type DataWidgetKind = 'none' | 'sol-finding' | 'metric' | 'checklist';
export type BrandLogoVariant = 'symbol-center' | 'wordmark-center' | 'none';
export type CardSurfaceStyle = 'asymmetric-radius' | 'tonal-layered' | 'frosted-glass' | 'sculpted-trapezoid';
export type VerticalAlign = 'top' | 'center' | 'bottom';

export interface MatrixCardItem {
  num: string;
  title: string;
  detail: string;
}

export interface StudioFormatSpec {
  id: StudioFormatId;
  label: string;
  shortLabel: string;
  network: 'instagram' | 'linkedin';
  width: number;
  height: number;
  ratioLabel: string;
  isMultiSlide: boolean;
  recommendedMaxWords: number;
  safeMarginX: number;
  safeTop: number;
  safeBottom: number;
  description: string;
}

export interface StudioSlide {
  id: string;
  layout: SlideLayoutVariant;
  verticalAlign: VerticalAlign;
  eyebrow: string;
  headerMeta: string;
  headline: string;
  body: string;
  floatingBadge: string; // Selo curto sobreposto a fotos/capas (ex.: "GUIA PRÁTICO", "4 PILARES")
  footerLeft: string;
  footerRight: string;
  logoVariant: BrandLogoVariant;
  cardStyle: CardSurfaceStyle;
  surface: SurfaceTheme;
  accent: AccentTone;
  graphic: GraphicStyle;
  halftoneOpacity: number; // 0.06 to 0.14
  texture: TextureStyle;
  overlay: GraphicOverlayStyle;
  photoUrl: string;
  photoLayout: PhotoLayout;
  photoEditorialGrade: boolean;
  dataWidget: DataWidgetKind;
  solFindingLabel: string;
  solFindingText: string;
  solScore: number;
  metricValue: string;
  metricUnit: string;
  checklistItems: [string, string, string];
  // Comparativo 2 colunas
  compareLeftLabel: string;
  compareLeftTitle: string;
  compareLeftBody: string;
  compareRightLabel: string;
  compareRightTitle: string;
  compareRightBody: string;
  // Grade 2x2
  matrixItems: MatrixCardItem[];
  // Manifesto / Citação
  quoteAttribution: string;
  storyCtaLabel: string;
}

export interface StudioProject {
  title: string;
  format: StudioFormatId;
  caption: string;
  artDirectionNote?: string;
  slides: StudioSlide[];
}

export interface RenderRequestPayload {
  format: StudioFormatId;
  exportType: 'jpg' | 'png' | 'zip-jpg' | 'zip-png' | 'pdf';
  filenameBase: string;
  slides: StudioSlide[];
  activeSlideIndex?: number;
}
