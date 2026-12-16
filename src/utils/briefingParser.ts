import { createBlankSlide } from '../data/studioPresets';
import type { MatrixCardItem, StudioFormatId, StudioProject, StudioSlide } from '../types/studio';

export interface ParsedBriefingResult {
  recommendedFormat: StudioFormatId;
  reason: string;
  directionSummary: string;
  project: StudioProject;
}

function slugifyTitle(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'solicita-post'
  );
}

function emphasizeKeyPhrase(sentence: string): string {
  if (sentence.includes('*')) return sentence;
  const keywords = [
    'quando, onde e como',
    'vender ao governo',
    'licitações públicas',
    'capacidade operacional',
    'preparada',
    'documentação',
    'formar preços',
    'margem',
    'impugnação',
    'cláusula',
    'Lei 14.133',
    'edital',
    'risco',
    'método',
    'competir',
    'oportunidades',
  ];
  for (const kw of keywords) {
    const regex = new RegExp(`(${kw})`, 'i');
    if (regex.test(sentence)) {
      return sentence.replace(regex, '*$1*');
    }
  }
  return sentence;
}

/**
 * Encurta títulos de capa para máximo impacto visual (título gigante, zero parede de texto).
 */
function tightenCoverHeadline(headline: string): string {
  const words = headline.trim().split(/\s+/);
  if (words.length <= 11) return headline;
  return words.slice(0, 11).join(' ') + '…';
}

function splitIntoSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractEnumeratedItems(text: string): string[] {
  const bulletLines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^([-•*]|\d+[.)])\s+/.test(l))
    .map((l) => l.replace(/^([-•*]|\d+[.)])\s+/, '').trim());

  if (bulletLines.length >= 2) {
    return bulletLines;
  }

  const sentences = splitIntoSentences(text);
  for (const sentence of sentences) {
    const cleaned = sentence
      .replace(/^.*?(?:é preciso|exige|envolve|inclui|passa por|depende de|requer)\s+/i, '')
      .replace(/\.$/, '');
    const parts = cleaned
      .split(/,\s+|\s+e\s+/i)
      .map((p) => p.trim())
      .filter((p) => p.length > 8);
    if (parts.length >= 3) {
      return parts;
    }
  }
  return [];
}

function pickThematicPhoto(text: string, variantIndex: number): string {
  const lower = text.toLowerCase();
  const candidates: string[] = [];

  if (/(edital|pregão|leilão|impugna|lei|tcu|jurídic|julgamento|tribunal)/.test(lower)) {
    candidates.push('/assets/photography/gavel-institutional.jpg');
  }
  if (/(preço|planilha|document|operação|operacional|empresa|gestão|habilitação|proposta)/.test(lower)) {
    candidates.push('/assets/photography/desk-wood-macbook.jpg');
  }
  if (/(governo|escala|estratégia|reunião|equipe|contrato|mercado|oportunidade)/.test(lower)) {
    candidates.push('/assets/photography/executive-workspace-wide.jpg');
  }
  candidates.push('/assets/photography/gavel-institutional.jpg');
  candidates.push('/assets/photography/desk-wood-macbook.jpg');

  const unique = Array.from(new Set(candidates));
  return unique[variantIndex % unique.length];
}

function detectContrastPair(text: string): {
  found: boolean;
  leftTitle: string;
  leftBody: string;
  rightTitle: string;
  rightBody: string;
} {
  const sentences = splitIntoSentences(text);
  const contrastSentence = sentences.find((s) =>
    /(mais do que|não apenas|não basta|ao invés de|em vez de|além de)/i.test(s)
  );

  if (!contrastSentence) {
    return { found: false, leftTitle: '', leftBody: '', rightTitle: '', rightBody: '' };
  }

  const maisQue = contrastSentence.match(/exige mais do que\s+(.+)\.?$/i);
  if (maisQue) {
    const superficial = maisQue[1].replace(/\.$/, '').trim();
    return {
      found: true,
      leftTitle: `${superficial.charAt(0).toUpperCase()}${superficial.slice(1)}`,
      leftBody: 'É o ponto de partida, mas sozinho não sustenta habilitação, formação de preço nem constância em disputas públicas.',
      rightTitle: 'Preparação documental, financeira e operacional',
      rightBody: 'Estrutura completa para avaliar editais com critério, proteger margem e cumprir o contrato sem imprevistos.',
    };
  }

  const naoApenas = contrastSentence.match(/não apenas\s+([^:;,.]+)[:;,]\s*(.+)\.?$/i);
  if (naoApenas) {
    const a = naoApenas[1].trim();
    const b = naoApenas[2].replace(/\.$/, '').trim();
    return {
      found: true,
      leftTitle: `Apenas ${a}`,
      leftBody: 'Atuar de forma reativa sem critérios claros gera retrabalho, perda de margem e alto risco de desclassificação.',
      rightTitle: `${b.charAt(0).toUpperCase()}${b.slice(1)}`,
      rightBody: 'Decisão baseada em leitura técnica de edital, capacidade real e acompanhamento disciplinado de oportunidades.',
    };
  }

  return {
    found: true,
    leftTitle: 'Participação reativa sem método',
    leftBody: 'Entrar em editais sem revisão prévia de requisitos, custos e prazos compromete o resultado.',
    rightTitle: 'Atuação estruturada e previsível',
    rightBody: 'Clareza operacional para escolher os certames certos e disputar com segurança jurídica.',
  };
}

function detectNumericHighlight(text: string): { value: string; unit: string } | null {
  const match = text.match(/(\d+(?:[.,]\d+)?\s*(?:%|dias úteis|dias|horas|passos|pilares|cláusulas|art\.?\s*\d+))/i);
  if (!match) return null;
  const raw = match[1].trim();
  const parts = raw.split(/\s+/);
  if (parts.length === 1) {
    return { value: raw, unit: 'indicador-chave do certame' };
  }
  return {
    value: parts.slice(0, 2).join(' '),
    unit: parts.slice(2).join(' ') || 'critério de atenção operacional',
  };
}

function toMatrixCards(items: string[]): MatrixCardItem[] {
  return items.slice(0, 4).map((raw, idx) => {
    const clean = raw.replace(/\.$/, '').trim();
    const words = clean.split(/\s+/);
    const shortTitle = words.slice(0, 3).join(' ');
    const titleCap = shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1);
    const detailCap = clean.charAt(0).toUpperCase() + clean.slice(1) + '.';
    return { num: `0${idx + 1}`, title: titleCap, detail: detailCap };
  });
}

/**
 * Diretor de Arte Semântico:
 * - Capa (Slide 1) sempre chamativa: título gigante (88–100px), zero parágrafo longo,
 *   alternando entre Capa Fotográfica Full-Bleed, Capa Tipográfica Monumental e Capa Assimétrica com Selo.
 * - Miolo com variedade real de arquiteturas + texturas orgânicas (paper-grain, architectural-grid, diagonal-hatch)
 *   + sobreposições proprietárias (monogram-watermark, registration-marks, offset-frame, vertical-ticker, split-rule).
 */
export function buildProjectFromBriefing(
  rawBriefing: string,
  forcedFormat?: StudioFormatId,
  variationIndex = 0
): ParsedBriefingResult {
  const normalized = rawBriefing.replace(/\r\n/g, '\n').trim();
  const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);

  const hashtagMatches = normalized.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  const hashtagsLine = hashtagMatches.join(' ');
  const contentLines = lines.filter((l) => !/^(#[\p{L}\p{N}_]+\s*)+$/u.test(l));

  const firstLine = contentLines[0] ?? 'Licitações públicas com método';
  const postPrefixMatch = firstLine.match(/^(POST\s*\d+)\s*[—–:-]\s*(.+)$/i);
  const eyebrowBase = postPrefixMatch
    ? `${postPrefixMatch[1].toUpperCase()} · VENDAS AO GOVERNO`
    : 'CONTEÚDO EDITORIAL · SOLICITA';
  const headlineRaw = postPrefixMatch ? postPrefixMatch[2].trim() : firstLine;

  const bodyRaw = contentLines.slice(1).join(' ').replace(/#[\p{L}\p{N}_]+/gu, '').trim();
  const sentences = splitIntoSentences(bodyRaw);
  const enumerated = extractEnumeratedItems(bodyRaw);
  const contrast = detectContrastPair(bodyRaw);
  const numeric = detectNumericHighlight(`${headlineRaw} ${bodyRaw}`);
  const totalWords = `${headlineRaw} ${bodyRaw}`.trim().split(/\s+/).filter(Boolean).length;

  let recommendedFormat: StudioFormatId = 'instagram-feed';
  let reason = 'Texto conciso: funciona em peça única de alto impacto visual.';

  if (enumerated.length >= 3 || sentences.length >= 3 || totalWords > 45) {
    recommendedFormat = 'instagram-carousel';
    reason =
      enumerated.length >= 3
        ? `Briefing com ${enumerated.length} pilares (${totalWords} palavras): Capa de Alto Impacto + miolo variado (Comparativo, Grade 2×2, Foto com Selo e Manifesto).`
        : `Briefing com ${sentences.length} blocos narrativos (${totalWords} palavras): ideal como Carrossel Editorial com capa chamativa e ritmo entre lâminas.`;
  }

  const targetFormat = forcedFormat ?? recommendedFormat;
  const caption = [headlineRaw, '', bodyRaw, hashtagsLine ? `\n${hashtagsLine}` : ''].join('\n').trim();
  const filenameBase = slugifyTitle(headlineRaw);

  const directionMode = variationIndex % 3;
  const primaryPhoto = pickThematicPhoto(`${headlineRaw} ${bodyRaw}`, variationIndex);
  const secondaryPhoto = pickThematicPhoto(`${headlineRaw} ${bodyRaw}`, variationIndex + 1);

  const directionNames = [
    'Direção 01 · Capa Fotográfica Full-Bleed + Textura Papel + Comparativo + Grade 2×2 + Manifesto',
    'Direção 02 · Capa Tipográfica Monumental (100px) + Monograma S + Moldura Deslocada + Checklist',
    'Direção 03 · Capa Assimétrica com Selo Sobreposto + Grade Arquitetônica + Hachura + Citação',
  ];

  // ======================================================
  // 1) CARROSSEL / LINKEDIN PDF
  // ======================================================
  if (targetFormat === 'instagram-carousel' || targetFormat === 'linkedin-pdf') {
    const slides: StudioSlide[] = [];

    // SLIDE 1 — CAPA DE ALTO IMPACTO (TÍTULO GIGANTE + POUCO TEXTO)
    if (directionMode === 0) {
      slides.push(
        createBlankSlide({
          id: `art-s1-${variationIndex}`,
          layout: 'hero-photo-bleed',
          eyebrow: eyebrowBase,
          headerMeta: '01 / 05',
          floatingBadge: enumerated.length >= 3 ? `${Math.min(enumerated.length, 4)} PILARES PRÁTICOS` : 'DOSSIÊ EDITORIAL',
          headline: emphasizeKeyPhrase(tightenCoverHeadline(headlineRaw)),
          body: '', // Capa limpa: foco total no título gigante + foto!
          footerLeft: '',
          footerRight: '',
          logoVariant: 'symbol-center',
          cardStyle: 'frosted-glass',
          surface: 'indigo',
          accent: 'amber',
          graphic: 'none',
          texture: 'paper-grain',
          overlay: 'vertical-ticker',
          photoUrl: primaryPhoto,
          photoLayout: 'backdrop',
          dataWidget: 'none',
        })
      );
    } else if (directionMode === 1) {
      slides.push(
        createBlankSlide({
          id: `art-s1-${variationIndex}`,
          layout: 'hero-impact',
          eyebrow: eyebrowBase,
          headerMeta: '01 / 05',
          floatingBadge: 'GUIA DE MERCADO · SOLICITA',
          headline: emphasizeKeyPhrase(tightenCoverHeadline(headlineRaw)),
          body: 'Guia direto para atuar com clareza em compras públicas.',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'symbol-center',
          cardStyle: 'frosted-glass',
          surface: 'indigo',
          accent: 'amber',
          graphic: 'halftone',
          halftoneOpacity: 0.1,
          texture: 'paper-grain',
          overlay: 'monogram-watermark',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'none',
        })
      );
    } else {
      slides.push(
        createBlankSlide({
          id: `art-s1-${variationIndex}`,
          layout: 'hero-split-asymmetric',
          eyebrow: eyebrowBase,
          headerMeta: '01 / 05',
          floatingBadge: 'LICITAÇÕES · MÉTODO',
          headline: emphasizeKeyPhrase(tightenCoverHeadline(headlineRaw)),
          body: '',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'symbol-center',
          cardStyle: 'asymmetric-radius',
          surface: 'alabaster',
          accent: 'burnt-orange',
          graphic: 'none',
          texture: 'architectural-grid',
          overlay: 'registration-marks',
          photoUrl: primaryPhoto,
          photoLayout: 'framed',
          dataWidget: 'none',
        })
      );
    }

    // SLIDE 2 — Comparativo em 2 Colunas (se houver contraste no texto)
    if (contrast.found) {
      slides.push(
        createBlankSlide({
          id: `art-s2-${variationIndex}`,
          layout: 'split-two-column',
          eyebrow: 'MUDANÇA DE PERSPECTIVA',
          headerMeta: '02 / 05',
          headline: 'O que separa *tentar participar* de competir com consistência.',
          body: '',
          compareLeftLabel: 'PONTO DE PARTIDA',
          compareLeftTitle: contrast.leftTitle,
          compareLeftBody: contrast.leftBody,
          compareRightLabel: 'EMPRESA PREPARADA',
          compareRightTitle: contrast.rightTitle,
          compareRightBody: contrast.rightBody,
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: directionMode === 0 ? 'sculpted-trapezoid' : directionMode === 1 ? 'frosted-glass' : 'tonal-layered',
          surface: 'alabaster',
          accent: 'amber',
          graphic: 'none',
          texture: directionMode === 0 ? 'architectural-grid' : 'paper-grain',
          overlay: directionMode === 1 ? 'offset-frame' : 'split-rule',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'none',
        })
      );
    }

    // SLIDE 3 — Grade Modular 2x2 ou Checklist
    if (enumerated.length >= 3) {
      const useMatrix = directionMode !== 1;
      slides.push(
        createBlankSlide({
          id: `art-s3-${variationIndex}`,
          layout: useMatrix ? 'data-matrix' : 'sol-intelligence',
          eyebrow: 'OS PILARES DA PREPARAÇÃO',
          headerMeta: '03 / 05',
          headline: useMatrix
            ? `As *${Math.min(enumerated.length, 4)} frentes* que sustentam vendas ao governo.`
            : 'Os *3 fundamentos* antes de enviar sua proposta.',
          body: useMatrix
            ? 'Cada etapa abaixo reduz risco jurídico e protege a margem do contrato:'
            : 'Padronize estes cuidados na sua rotina licitatória:',
          matrixItems: toMatrixCards(enumerated),
          checklistItems: enumerated.slice(0, 3).map((e) => {
            const c = e.replace(/\.$/, '').trim();
            return `${c.charAt(0).toUpperCase()}${c.slice(1)}.`;
          }) as [string, string, string],
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: directionMode === 0 ? 'asymmetric-radius' : directionMode === 1 ? 'tonal-layered' : 'frosted-glass',
          surface: 'white',
          accent: directionMode === 2 ? 'burnt-orange' : 'amber',
          graphic: 'lowres',
          texture: 'paper-grain',
          overlay: 'registration-marks',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: useMatrix ? 'none' : 'checklist',
        })
      );
    }

    // SLIDE 4 — Dado SOL ou Foto Protagonista com Selo Cruzando Borda
    if (numeric) {
      slides.push(
        createBlankSlide({
          id: `art-s4-${variationIndex}`,
          layout: 'sol-intelligence',
          eyebrow: 'PONTO DE ATENÇÃO · SOL',
          headerMeta: '04 / 05',
          headline: emphasizeKeyPhrase(sentences[1] ?? headlineRaw),
          body: 'O SOL analisa o edital completo, destaca achados críticos com página e item e monitora prazos automaticamente.',
          metricValue: numeric.value,
          metricUnit: numeric.unit,
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: 'tonal-layered',
          surface: 'white',
          accent: 'burnt-orange',
          graphic: 'lowres',
          texture: 'diagonal-hatch',
          overlay: 'registration-marks',
          photoUrl: '',
          photoLayout: 'none',
          dataWidget: 'metric',
        })
      );
    } else {
      const focusPillar = enumerated[enumerated.length - 1] ?? sentences[1] ?? 'Acompanhar oportunidades compatíveis com o negócio';
      const capFocus = focusPillar.charAt(0).toUpperCase() + focusPillar.slice(1).replace(/\.$/, '');
      slides.push(
        createBlankSlide({
          id: `art-s4-${variationIndex}`,
          layout: directionMode === 0 ? 'hero-split-asymmetric' : 'split-photo-top',
          eyebrow: 'CLAREZA OPERACIONAL',
          headerMeta: '04 / 05',
          floatingBadge: 'SELEÇÃO DE EDITAIS',
          headline: emphasizeKeyPhrase(`${capFocus}.`),
          body: 'Selecionar editais aderentes à capacidade real evita desgaste comercial e transforma licitações em receita previsível.',
          footerLeft: '',
          footerRight: '',
          logoVariant: 'none',
          cardStyle: 'frosted-glass',
          surface: 'alabaster',
          accent: 'burnt-orange',
          graphic: 'none',
          texture: 'diagonal-hatch',
          overlay: 'offset-frame',
          photoUrl: secondaryPhoto,
          photoLayout: 'framed',
          dataWidget: 'none',
        })
      );
    }

    // SLIDE FINAL — Manifesto Big Quote + Monograma S Gigante
    const closingSentence = sentences.length >= 2 ? sentences[sentences.length - 1] : headlineRaw;
    slides.push(
      createBlankSlide({
        id: `art-final-${variationIndex}`,
        layout: 'big-quote',
        eyebrow: 'POSIÇÃO EDITORIAL · SOLICITA',
        headerMeta: `${String(slides.length + 1).padStart(2, '0')} / ${String(slides.length + 1).padStart(2, '0')}`,
        headline: emphasizeKeyPhrase(closingSentence),
        body: 'Conheça a Solicita e o agente licitatório SOL em solicita.net.',
        quoteAttribution: 'solicita.net · SOL',
        footerLeft: '',
        footerRight: '',
        logoVariant: 'wordmark-center',
        cardStyle: 'frosted-glass',
        surface: directionMode === 2 ? 'alabaster' : 'indigo',
        accent: 'amber',
        graphic: 'none',
        texture: 'paper-grain',
        overlay: 'monogram-watermark',
        photoUrl: '',
        photoLayout: 'none',
        dataWidget: 'none',
      })
    );

    return {
      recommendedFormat,
      reason,
      directionSummary: directionNames[directionMode],
      project: {
        title: filenameBase,
        format: targetFormat,
        caption,
        artDirectionNote: directionNames[directionMode],
        slides,
      },
    };
  }

  // ======================================================
  // 2) LINKEDIN 1:1
  // ======================================================
  if (targetFormat === 'linkedin-card') {
    const chosenLayout =
      numeric
        ? 'sol-intelligence'
        : directionMode === 0
          ? 'hero-impact'
          : directionMode === 1
            ? 'data-matrix'
            : 'split-two-column';

    const slide = createBlankSlide({
      id: `art-li-${variationIndex}`,
      layout: chosenLayout,
      eyebrow: eyebrowBase,
      headerMeta: 'B2B · LICITAÇÕES',
      floatingBadge: 'INTELIGÊNCIA B2B',
      headline: emphasizeKeyPhrase(chosenLayout === 'hero-impact' ? tightenCoverHeadline(headlineRaw) : headlineRaw),
      body: chosenLayout === 'hero-impact' ? sentences[sentences.length - 1] ?? '' : sentences[0] ?? bodyRaw,
      metricValue: numeric?.value ?? '4 pilares',
      metricUnit: numeric?.unit ?? 'de preparação empresarial',
      matrixItems: enumerated.length >= 3 ? toMatrixCards(enumerated) : createBlankSlide().matrixItems,
      compareLeftLabel: 'VISÃO COMUM',
      compareLeftTitle: contrast.leftTitle || 'Apenas ter um bom produto',
      compareLeftBody: contrast.leftBody || 'Sem método documental e financeiro, o risco cresce.',
      compareRightLabel: 'EMPRESA PREPARADA',
      compareRightTitle: contrast.rightTitle || 'Saber quando, onde e como competir',
      compareRightBody: contrast.rightBody || 'Documentação em dia, preço sustentável e editais compatíveis.',
      footerLeft: '',
      footerRight: '',
      logoVariant: 'wordmark-center',
      cardStyle: directionMode === 0 ? 'asymmetric-radius' : directionMode === 1 ? 'sculpted-trapezoid' : 'tonal-layered',
      surface: chosenLayout === 'hero-impact' ? 'indigo' : 'white',
      accent: directionMode === 1 ? 'burnt-orange' : 'amber',
      graphic: chosenLayout === 'data-matrix' ? 'lowres' : 'none',
      texture: directionMode === 2 ? 'architectural-grid' : 'paper-grain',
      overlay: chosenLayout === 'hero-impact' ? 'monogram-watermark' : 'registration-marks',
      photoUrl: '',
      photoLayout: 'none',
      dataWidget: numeric ? 'metric' : 'none',
    });

    return {
      recommendedFormat,
      reason,
      directionSummary: `LinkedIn 1:1 em arquitetura ${chosenLayout}`,
      project: { title: filenameBase, format: 'linkedin-card', caption, slides: [slide] },
    };
  }

  // ======================================================
  // 3) STORIES 9:16
  // ======================================================
  if (targetFormat === 'instagram-stories') {
    const storyLayouts = ['hero-photo-bleed', 'hero-split-asymmetric', 'big-quote'] as const;
    const chosen = storyLayouts[directionMode];
    const slide = createBlankSlide({
      id: `art-st-${variationIndex}`,
      layout: chosen,
      eyebrow: eyebrowBase,
      headerMeta: 'SOLICITA',
      floatingBadge: 'RADAR SOLICITA',
      headline: emphasizeKeyPhrase(tightenCoverHeadline(chosen === 'big-quote' ? sentences[sentences.length - 1] ?? headlineRaw : headlineRaw)),
      body: chosen === 'hero-photo-bleed' ? '' : sentences[sentences.length - 1] ?? '',
      quoteAttribution: 'solicita.net · SOL',
      footerLeft: '',
      footerRight: '',
      logoVariant: 'wordmark-center',
      cardStyle: 'frosted-glass',
      surface: chosen === 'hero-split-asymmetric' ? 'alabaster' : 'indigo',
      accent: 'amber',
      graphic: 'none',
      texture: 'paper-grain',
      overlay: chosen === 'big-quote' ? 'monogram-watermark' : 'vertical-ticker',
      photoUrl: primaryPhoto,
      photoLayout: chosen === 'hero-photo-bleed' ? 'backdrop' : chosen === 'hero-split-asymmetric' ? 'framed' : 'none',
      dataWidget: 'none',
      storyCtaLabel: 'solicita.net',
    });

    return {
      recommendedFormat,
      reason,
      directionSummary: `Stories 9:16 em arquitetura ${chosen}`,
      project: { title: filenameBase, format: 'instagram-stories', caption, slides: [slide] },
    };
  }

  // ======================================================
  // 4) INSTAGRAM FEED 4:5 (Peça única de alto impacto)
  // ======================================================
  const feedLayouts = ['hero-photo-bleed', 'hero-split-asymmetric', 'hero-impact'] as const;
  const chosenFeed = feedLayouts[directionMode];

  const feedSlide = createBlankSlide({
    id: `art-feed-${variationIndex}`,
    layout: chosenFeed,
    eyebrow: eyebrowBase,
    headerMeta: 'VENDAS AO GOVERNO',
    floatingBadge: 'SOLICITA · EDITORIAL',
    headline: emphasizeKeyPhrase(tightenCoverHeadline(headlineRaw)),
    body: chosenFeed === 'hero-photo-bleed' ? '' : sentences[sentences.length - 1] ?? '',
    footerLeft: '',
    footerRight: '',
    logoVariant: 'wordmark-center',
    cardStyle: 'asymmetric-radius',
    surface: chosenFeed === 'hero-split-asymmetric' ? 'alabaster' : 'indigo',
    accent: directionMode === 1 ? 'burnt-orange' : 'amber',
    graphic: chosenFeed === 'hero-impact' ? 'halftone' : 'none',
    texture: chosenFeed === 'hero-split-asymmetric' ? 'architectural-grid' : 'paper-grain',
    overlay:
      chosenFeed === 'hero-photo-bleed'
        ? 'vertical-ticker'
        : chosenFeed === 'hero-impact'
          ? 'monogram-watermark'
          : 'registration-marks',
    photoUrl: primaryPhoto,
    photoLayout: chosenFeed === 'hero-photo-bleed' ? 'backdrop' : chosenFeed === 'hero-split-asymmetric' ? 'framed' : 'none',
    dataWidget: 'none',
  });

  return {
    recommendedFormat,
    reason,
    directionSummary: `Feed 4:5 em arquitetura ${chosenFeed}`,
    project: { title: filenameBase, format: 'instagram-feed', caption, slides: [feedSlide] },
  };
}
