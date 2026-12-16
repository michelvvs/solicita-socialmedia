import type { StudioSlide } from '../types/studio';

const SOLICITA_PHOTO_STYLE_DNA =
  'Editorial architectural still-life photography in the style of Financial Times and Kinfolk magazine. Warm alabaster (#F6F5F1) architectural walls, natural walnut or light oak wood, brushed aluminum, matte linen and cream paper textures. Soft diffused natural morning sidelight casting gentle architectural shadows. Muted sophisticated color grading (-14% saturation), shallow depth of field (f/2.8–f/4), subtle natural film grain, generous clean negative space. Strictly NO neon, NO futuristic AI holograms, NO cheesy stock people, NO text overlays, NO clutter.';

/**
 * Constrói um prompt fotográfico único e contextual a partir do texto da lâmina,
 * mantendo 100% do DNA estético da Solicita sem repetir cenas anteriores.
 */
export function buildContextualPhotoPrompt(slide: Pick<StudioSlide, 'eyebrow' | 'headline' | 'body'>): string {
  const rawContext = `${slide.eyebrow} ${slide.headline} ${slide.body}`
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const lower = rawContext.toLowerCase();
  let sceneDirection =
    'A calm modern executive office table in natural oak with a sleek closed silver laptop, neatly aligned printed tender dossier folders, and soft morning window shadows across warm alabaster walls.';

  if (/(obstáculo|deixam de participar|medo|burocr|complicad|barreira|começar)/.test(lower)) {
    sceneDirection =
      'A calm sunlit architectural corporate room with tall soft-lit windows and a minimalist oak table holding a single neatly bound linen dossier resting in morning light — evoking clarity overcoming perceived bureaucracy and untapped opportunity.';
  } else if (/(preço|planilha|margem|custo|financeir|lucro)/.test(lower)) {
    sceneDirection =
      'An overhead 3/4 still-life on a matte dark walnut desk featuring a minimalist brushed aluminum calculator, a neat cream ledger notebook, a fountain pen, and a sleek silver laptop corner — evoking financial precision and disciplined pricing.';
  } else if (/(document|certidão|habilita|regra|etapa|organiza|análise|estratég)/.test(lower)) {
    sceneDirection =
      'A refined editorial desk flat-lay on matte walnut wood showing organized linen-bound document folders with clean paper tabs, tortoiseshell eyeglasses, a brushed metal pen, and a closed silver laptop — evoking structured operational control.';
  } else if (/(prazo|tempo|impugna|sessão|abertura|urg|alerta)/.test(lower)) {
    sceneDirection =
      'A minimalist still-life of a classic brushed steel analog desk clock or minimalist wristwatch resting calmly beside neatly stacked off-white legal papers and a black pen on warm travertine stone — evoking punctual legal compliance.';
  } else if (/(edital|pregão|leilão|lei|tcu|jurídic|cláusula|contrato)/.test(lower)) {
    sceneDirection =
      'A refined architectural still-life on honed travertine stone and raw linen featuring a dark hardwood gavel resting quietly beside clean thick-stock bound legal dossier pages in soft morning sidelight — evoking calm legal authority.';
  } else if (/(governo|públic|cidade|infraestrutura|escala|mercado)/.test(lower)) {
    sceneDirection =
      'A minimalist architectural view of warm travertine stone columns and sunlit geometric concrete facades in neutral morning light — evoking institutional solidity, public sector reliability, and scale.';
  }

  return `${sceneDirection}\n\nEditorial context from post: "${rawContext.slice(0, 220)}"\n\nVisual DNA: ${SOLICITA_PHOTO_STYLE_DNA}`;
}
