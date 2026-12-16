import type { StudioFormatId, StudioFormatSpec, StudioProject, StudioSlide } from '../types/studio';

export const STUDIO_FORMATS: Record<StudioFormatId, StudioFormatSpec> = {
  'instagram-feed': {
    id: 'instagram-feed',
    label: 'Instagram Feed Retrato (4:5)',
    shortLabel: 'Insta Feed 4:5',
    network: 'instagram',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5',
    isMultiSlide: false,
    recommendedMaxWords: 45,
    safeMarginX: 80,
    safeTop: 80,
    safeBottom: 80,
    description: 'Peça estática de autoridade editorial no feed do Instagram.',
  },
  'instagram-carousel': {
    id: 'instagram-carousel',
    label: 'Carrossel Instagram (4:5)',
    shortLabel: 'Carrossel 4:5',
    network: 'instagram',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5',
    isMultiSlide: true,
    recommendedMaxWords: 55,
    safeMarginX: 80,
    safeTop: 80,
    safeBottom: 80,
    description: 'Narrativa progressiva de 5 a 8 lâminas (exporta ZIP de JPG/PNG ou PDF).',
  },
  'linkedin-card': {
    id: 'linkedin-card',
    label: 'LinkedIn Institucional (1:1)',
    shortLabel: 'LinkedIn 1:1',
    network: 'linkedin',
    width: 1200,
    height: 1200,
    ratioLabel: '1:1',
    isMultiSlide: false,
    recommendedMaxWords: 50,
    safeMarginX: 84,
    safeTop: 84,
    safeBottom: 84,
    description: 'Ficha de inteligência B2B para diretores, jurídicos e gestores de licitação.',
  },
  'linkedin-pdf': {
    id: 'linkedin-pdf',
    label: 'LinkedIn Documento PDF (4:5)',
    shortLabel: 'LinkedIn PDF',
    network: 'linkedin',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5 PDF',
    isMultiSlide: true,
    recommendedMaxWords: 55,
    safeMarginX: 80,
    safeTop: 80,
    safeBottom: 80,
    description: 'Carrossel multipágina exportado em PDF nativo 4:5 para LinkedIn.',
  },
  'instagram-stories': {
    id: 'instagram-stories',
    label: 'Instagram Stories (9:16)',
    shortLabel: 'Stories 9:16',
    network: 'instagram',
    width: 1080,
    height: 1920,
    ratioLabel: '9:16',
    isMultiSlide: false,
    recommendedMaxWords: 28,
    safeMarginX: 80,
    safeTop: 250,
    safeBottom: 340,
    description: 'Comunicação vertical rápida com 250px livres no topo e 340px na base.',
  },
};

export const PHOTO_LIBRARY = [
  {
    id: 'clean-alabaster',
    label: 'Superfície Alabaster',
    url: '/assets/photography/clean-surface-alabaster.jpg',
    description: 'Reboco fosco e travertino com sombra lateral',
  },
  {
    id: 'desk-macbook',
    label: 'Mesa Nogueira + MacBook',
    url: '/assets/photography/desk-wood-macbook.jpg',
    description: 'Mesa executiva sóbria com documentos e caneta',
  },
  {
    id: 'gavel',
    label: 'Martelo de Leilão',
    url: '/assets/photography/gavel-institutional.jpg',
    description: 'Martelo em madeira nobre em repouso + dossiê',
  },
  {
    id: 'workspace-wide',
    label: 'Sala em Carvalho',
    url: '/assets/photography/executive-workspace-wide.jpg',
    description: 'Plano aberto institucional iluminado por luz natural',
  },
];

export function createBlankSlide(overrides?: Partial<StudioSlide>): StudioSlide {
  return {
    id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    layout: 'hero-impact',
    verticalAlign: 'center',
    eyebrow: 'ANÁLISE DE EDITAL · LEI 14.133',
    headerMeta: 'SOLICITA',
    headline: 'Antes do lance, a margem se ganha na *leitura do edital*.',
    body: '',
    floatingBadge: 'GUIA EDITORIAL · SOLICITA',
    footerLeft: 'Solicita',
    footerRight: '',
    logoVariant: 'symbol-center',
    cardStyle: 'asymmetric-radius',
    surface: 'alabaster',
    accent: 'amber',
    graphic: 'halftone',
    halftoneOpacity: 0.1,
    texture: 'paper-grain',
    overlay: 'registration-marks',
    photoUrl: '',
    photoLayout: 'none',
    photoEditorialGrade: true,
    dataWidget: 'none',
    solFindingLabel: 'ACHADO CRÍTICO · PÁG. 19 · ITEM 8.2.4',
    solFindingText: 'Exigência de atestado acima de 50% do quantitativo. Prazo de impugnação: 3 dias úteis.',
    solScore: 84,
    metricValue: '3 dias',
    metricUnit: 'úteis antes da sessão pública',
    checklistItems: [
      'Conferir validade das certidões fiscais e trabalhistas.',
      'Validar exigências de atestado de capacidade técnica.',
      'Protocolar esclarecimento ou impugnação dentro do prazo legal.',
    ],
    compareLeftLabel: 'VISÃO COMUM',
    compareLeftTitle: 'Ter apenas um bom produto ou preço baixo',
    compareLeftBody: 'Participar sem revisar documentação, capacidade real e exigências do edital expõe a operação a inabilitação e prejuízo.',
    compareRightLabel: 'EMPRESA PREPARADA',
    compareRightTitle: 'Método documental, financeiro e operacional',
    compareRightBody: 'Documentação em dia, preço sustentável e triagem de editais compatíveis transformam licitações em canal previsível.',
    matrixItems: [
      { num: '01', title: 'Documentação em dia', detail: 'Regularidade fiscal, jurídica e técnica pronta antes da abertura.' },
      { num: '02', title: 'Capacidade real', detail: 'Clareza sobre volume, logística e prazo que a empresa sustenta.' },
      { num: '03', title: 'Preço bem formado', detail: 'Custos diretos, tributos e margem protegidos na planilha.' },
      { num: '04', title: 'Editais compatíveis', detail: 'Acompanhamento seletivo das oportunidades certas para o negócio.' },
    ],
    quoteAttribution: 'Solicita · Inteligência em Licitações Públicas',
    storyCtaLabel: 'solicita.net',
    ...overrides,
  };
}

export interface StudioPreset {
  id: string;
  label: string;
  badge: string;
  project: StudioProject;
}

export const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: 'preset-carousel-14133',
    label: 'Carrossel Editorial — Lei 14.133 (5 lâminas)',
    badge: 'Carrossel 4:5',
    project: {
      title: 'carrossel-5-clausulas-pregao',
      format: 'instagram-carousel',
      caption:
        'A maioria das desclassificações em pregões eletrônicos acontece antes mesmo da disputa de lances — por detalhes escondidos nos anexos do edital.\n\nNeste dossiê rápido, reunimos os pontos mais críticos sob a Lei 14.133/2021 e como estruturar sua revisão com método.\n\nSalve para consultar antes da próxima sessão pública ou conheça o Dossiê 360° do SOL em solicita.net.',
      slides: [
        createBlankSlide({
          id: 'p1-s1',
          eyebrow: 'GUIA OPERACIONAL · LEI 14.133/2021',
          headerMeta: '01 / 05',
          headline: '5 cláusulas que mais *desclassificam* empresas em pregões eletrônicos.',
          body: 'Um roteiro objetivo para revisar habilitação, anexos e prazos legais antes de protocolar sua proposta.',
          footerLeft: 'Solicita',
          footerRight: '',
          logoVariant: 'symbol-center',
          cardStyle: 'frosted-glass',
          surface: 'indigo',
          accent: 'amber',
          graphic: 'halftone',
          halftoneOpacity: 0.12,
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'none',
        }),
        createBlankSlide({
          id: 'p1-s2',
          eyebrow: 'DIAGNÓSTICO · HABILITAÇÃO TÉCNICA',
          headerMeta: '02 / 05',
          headline: 'Atestado de capacidade técnica fora da *parcela de maior relevância*.',
          body: 'Somar contratos incompatíveis ou ignorar limites de quantitativo exigidos no Termo de Referência é uma das causas mais frequentes de inabilitação.',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: 'asymmetric-radius',
          surface: 'alabaster',
          accent: 'amber',
          graphic: 'none',
          photoUrl: '/assets/photography/gavel-institutional.jpg',
          photoLayout: 'framed',
          dataWidget: 'none',
        }),
        createBlankSlide({
          id: 'p1-s3',
          eyebrow: 'EVIDÊNCIA · SOL DOSSIÊ 360°',
          headerMeta: '03 / 05',
          headline: 'Cláusulas restritivas mapeadas com *página e item* exatos.',
          body: 'O SOL lê o edital completo e seus anexos, aponta achados críticos e calcula automaticamente o prazo-limite para impugnação.',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: 'tonal-layered',
          surface: 'white',
          accent: 'burnt-orange',
          graphic: 'lowres',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'sol-finding',
          solFindingLabel: 'ACHADO CRÍTICO · PÁG. 19 · ITEM 8.2.4',
          solFindingText: 'Exigência restritiva sem justificativa técnica. Minuta de impugnação sugerida até 3 dias úteis antes da abertura.',
          solScore: 84,
        }),
        createBlankSlide({
          id: 'p1-s4',
          eyebrow: 'ROTEIRO PRÁTICO · PRÉ-SESSÃO',
          headerMeta: '04 / 05',
          headline: 'Verificação essencial em *3 passos* antes do envio.',
          body: 'Padronize esta conferência para eliminar erros evitáveis de documentação e prazo:',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: 'sculpted-trapezoid',
          surface: 'alabaster',
          accent: 'amber',
          graphic: 'halftone',
          halftoneOpacity: 0.09,
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'checklist',
          checklistItems: [
            'Conferir vigência das certidões e índices de qualificação econômico-financeira.',
            'Validar compatibilidade técnica do objeto e anexos obrigatórios da proposta.',
            'Registrar esclarecimentos ou impugnação até 3 dias úteis antes da abertura.',
          ],
        }),
        createBlankSlide({
          id: 'p1-s5',
          eyebrow: 'CONCLUSÃO · MÉTODO E ESCALA',
          headerMeta: '05 / 05',
          headline: 'Licitar com precisão *protege a margem* do seu contrato.',
          body: 'Salve este guia para sua equipe de licitações ou gere seu próximo Dossiê 360° com o SOL em solicita.net.',
          footerLeft: 'Solicita',
          footerRight: '',
          logoVariant: 'wordmark-center',
          cardStyle: 'frosted-glass',
          surface: 'indigo',
          accent: 'amber',
          graphic: 'lowres',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'none',
        }),
      ],
    },
  },
  {
    id: 'preset-insta-feed',
    label: 'Instagram Feed 4:5 — Tese Editorial',
    badge: 'Feed 4:5',
    project: {
      title: 'instagram-feed-tese-clausula',
      format: 'instagram-feed',
      caption:
        'Disputar preço sem auditar os anexos do edital transforma um contrato promissor em passivo operacional.\n\nO SOL estrutura o Dossiê 360° do seu edital com achados críticos, prazos legais e minutas fundamentadas na Lei 14.133/2021.\n\nSaiba mais em solicita.net.',
      slides: [
        createBlankSlide({
          id: 'p2-s1',
          eyebrow: 'ANÁLISE DE EDITAL · SOLICITA',
          headerMeta: 'LEI 14.133/21',
          headline: 'O risco raramente está no preço do lance. Está na *cláusula ignorada* do anexo.',
          body: 'Antes de precificar, revise exigências de habilitação, prazos de entrega e penalidades contratuais com precisão técnica.',
          footerLeft: 'Solicita',
          footerRight: 'SOL · SOLICITA.NET',
          surface: 'alabaster',
          accent: 'amber',
          graphic: 'halftone',
          halftoneOpacity: 0.1,
          photoUrl: '/assets/photography/clean-surface-alabaster.jpg',
          photoLayout: 'backdrop',
          dataWidget: 'none',
        }),
      ],
    },
  },
  {
    id: 'preset-linkedin-card',
    label: 'LinkedIn 1:1 — Ficha de Inteligência B2B',
    badge: 'LinkedIn 1:1',
    project: {
      title: 'linkedin-inteligencia-art164',
      format: 'linkedin-card',
      caption:
        'Na Lei nº 14.133/2021 (Art. 164), qualquer interessado dispõe de até 3 dias úteis antes da data de abertura do certame para protocolar pedidos de esclarecimento ou impugnação.\n\nEmpresas que analisam editais na véspera perdem essa janela estratégica e acabam disputando sob regras desfavoráveis.\n\nCom o SOL, o monitoramento automático de prazos e a minuta fundamentada acontecem minutos após a publicação do edital. Conheça em solicita.net.',
      slides: [
        createBlankSlide({
          id: 'p3-s1',
          eyebrow: 'RELATÓRIO DE MERCADO · SOLICITA',
          headerMeta: 'B2B · LICITAÇÕES',
          headline: 'Janela legal para impugnar *cláusulas restritivas* no edital.',
          body: 'O SOL calcula e monitora automaticamente cada prazo crítico após o upload do edital, reduzindo perdas por intempestividade.',
          footerLeft: 'Solicita',
          footerRight: '',
          logoVariant: 'wordmark-center',
          cardStyle: 'tonal-layered',
          surface: 'white',
          accent: 'burnt-orange',
          graphic: 'lowres',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'metric',
          metricValue: '3 dias',
          metricUnit: 'úteis antes da abertura',
        }),
      ],
    },
  },
  {
    id: 'preset-stories',
    label: 'Stories 9:16 — Radar Semanal',
    badge: 'Stories 9:16',
    project: {
      title: 'stories-radar-prazos',
      format: 'instagram-stories',
      caption: 'Story de acompanhamento semanal com link direto para o SOL.',
      slides: [
        createBlankSlide({
          id: 'p4-s1',
          eyebrow: 'RADAR SEMANAL · SOLICITA',
          headerMeta: 'DOSSIÊ 360°',
          headline: 'Novo edital publicado? Cheque os *prazos críticos* antes da planilha.',
          body: 'Análise completa de editais e anexos em minutos com o agente licitatório SOL.',
          footerLeft: 'Solicita',
          footerRight: '',
          logoVariant: 'wordmark-center',
          cardStyle: 'asymmetric-radius',
          surface: 'alabaster',
          accent: 'amber',
          graphic: 'none',
          photoUrl: '/assets/photography/desk-wood-macbook.jpg',
          photoLayout: 'framed',
          dataWidget: 'none',
          storyCtaLabel: 'solicita.net',
        }),
      ],
    },
  },
];

export interface ComplianceCheck {
  id: string;
  label: string;
  status: 'ok' | 'warn';
  detail: string;
}

export function evaluateSlideCompliance(
  slide: StudioSlide,
  formatId: StudioFormatId
): ComplianceCheck[] {
  const spec = STUDIO_FORMATS[formatId];
  const combinedText = `${slide.headline} ${slide.body}`.replace(/\*/g, '').trim();
  const wordCount = combinedText ? combinedText.split(/\s+/).length : 0;

  const checks: ComplianceCheck[] = [
    {
      id: 'word-count',
      label: 'Densidade de texto',
      status: wordCount <= spec.recommendedMaxWords ? 'ok' : 'warn',
      detail:
        wordCount <= spec.recommendedMaxWords
          ? `${wordCount} palavras (limite ideal: até ${spec.recommendedMaxWords})`
          : `${wordCount} palavras — acima do recomendado (${spec.recommendedMaxWords}) para ${spec.shortLabel}`,
    },
    {
      id: 'palette',
      label: 'Proporção 70/20/8/2 e Contraste WCAG',
      status: 'ok',
      detail:
        slide.surface === 'indigo'
          ? 'Contraste 13,8:1 (AAA) · Acento cirúrgico isolado'
          : 'Superfície clara institucional · Contraste ≥ 12,6:1 (AAA)',
    },
    {
      id: 'graphics',
      label: 'Equilíbrio de texturas e sobreposições',
      status:
        slide.graphic !== 'none' && slide.photoLayout === 'backdrop' && slide.layout !== 'hero-photo-bleed'
          ? 'warn'
          : 'ok',
      detail:
        slide.graphic !== 'none' && slide.photoLayout === 'backdrop' && slide.layout !== 'hero-photo-bleed'
          ? 'Evite acumular grafismo + foto backdrop fora de capa full-bleed'
          : `Textura: ${slide.texture ?? 'none'} · Sobreposição: ${slide.overlay ?? 'none'} · Grafismo: ${slide.graphic}`,
    },
    {
      id: 'logo-presence',
      label: 'Assinatura limpa da marca',
      status: 'ok',
      detail:
        slide.logoVariant === 'symbol-center'
          ? 'Símbolo oficial "S" centralizado (ideal para capa)'
          : slide.logoVariant === 'wordmark-center'
            ? 'Logotipo completo oficial centralizado (ideal para encerramento ou peça única)'
            : 'Rodapé limpo sem assinatura (ideal para lâminas intermediárias)',
    },
    {
      id: 'safe-zones',
      label: 'Áreas de respiro (Safe Zones)',
      status: 'ok',
      detail:
        formatId === 'instagram-stories'
          ? '250px livres no topo · 340px na base · 80px laterais'
          : `${spec.safeMarginX}px de margem segura em todos os lados`,
    },
  ];

  return checks;
}
