# Solicita / SOL — Sistema Visual & Estúdio de Mídias Sociais

Repositório oficial do sistema visual editorial e do estúdio local de geração de peças para as mídias sociais da marca **Solicita** ([solicita.net](https://solicita.net/)) e do agente licitatório **SOL**.

## O que este repositório contém

### 1. Manual Visual Completo (`http://localhost:5173`)
Índice pesquisável com **24 diretrizes/elementos** organizados em 8 seções:
- **`00` Visão Geral & Diretriz:** posicionamento editorial (sobriedade institucional/financeira + leve toque tech), fronteiras do que evitar e índice clicável de todos os elementos usados nas artes.
- **`01` Marca & Logotipo Oficial (`LOG-01`, `LOG-02`):** assinatura horizontal oficial (`solicita_logo2.png`), símbolo "S" com martelo de leilão (`solicita_logo.png`) e versões negativas monocromáticas (`*_white.png`). Regra de assinatura limpa e centralizada: **1ª página só com "S" centralizado → miolo limpo → última página com logo completo centralizado**.
- **`02` Paleta de Cores (`COL-01`–`COL-03`):** Warm Alabaster (`#F6F5F1`), Crisp White (`#FFFFFF`), Midnight Indigo (`#29235C`), Amber Highlight (`#D97706`), Burnt Orange Accent (`#EA580C`), contrastes WCAG e proporção 70/20/8/2.
- **`03` Tipografia Editorial (`TYP-01`–`TYP-03`):** Newsreader + Public Sans + JetBrains Mono, com escala mobile-first ampliada (`96–112px` capas, `66–78px` títulos, `31–36px` corpo, `27–40px` cards).
- **`04` Grafismos, Texturas & Sobreposições (`GRF-01`–`GRF-05`):** Halftone fino (6%–14%), Low-Res / Pixelização SOL, texturas táteis anti-IA (`paper-grain`, `architectural-grid`, `diagonal-hatch`) e sobreposições proprietárias (`monogram-watermark`, `registration-marks`, `offset-frame`, `vertical-ticker`, `split-rule`).
- **`05` Cenários, Fotografias e Fundos (`FOT-01`–`FOT-04`):** referências editoriais reais, tratamento `-14% saturação` e regra **`FOT-04` de exclusividade fotográfica (zero repetição entre peças)** com rastreamento em `data/used-photos.json`.
- **`06` Componentes & Módulos de Arte (`MOD-01`–`MOD-05`):** 4 estilos esculturais de card sem cara de IA (`asymmetric-radius`, `sculpted-trapezoid`, `frosted-glass`, `tonal-layered`), Achado Crítico SOL, Dado Monumental, Checklist e **9 arquiteturas de composição** (3 Capas de Impacto + 6 Miolos).
- **`07` Formatos de Redes Sociais (`FMT-01`–`FMT-04`):** Instagram Feed 4:5 (`1080×1350`), Carrossel 4:5, LinkedIn 1:1 (`1200×1200`) / PDF 4:5 e Stories 9:16 (`1080×1920`, com 250px topo / 340px base livres).

### 2. Estúdio de Geração & Exportação Pixel-Perfect (`http://localhost:5173/?mode=studio`)
- **Sincronização ao vivo** com [`data/studio-project.json`](./data/studio-project.json) (`/api/studio-project`).
- **Mockups realistas** de Instagram Feed/Carrossel, Instagram Stories e LinkedIn + visualização limpa com Safe Zones.
- **Exportação nativa via Playwright Chromium (`/api/render`):** gera **JPG (95%)**, **PNG (lossless)**, **ZIP de carrossel** e **PDF multipágina para LinkedIn** salvos automaticamente em `exports/`.
- **Diretor de Arte IA e Gerador de Fotos opcional:** se `GEMINI_API_KEY` estiver configurada no ambiente, ativa `/api/art-direct` (Gemini 2.5 Flash) e `/api/generate-photo` (Imagen 3). Sem chave, funciona 100% localmente e integrado a agentes externos via `data/studio-project.json`.

---

## Como rodar localmente (em qualquer máquina)

```bash
# 1. Clone o repositório e acesse a pasta
git clone <URL_DO_REPOSITORIO>
cd solicita-socialmedia

# 2. Instale as dependências
npm install

# 3. Instale o Chromium do Playwright (necessário apenas uma vez)
npx playwright install chromium

# 4. Inicie o servidor local
npm run dev
```

Abra:
- **Manual Visual:** `http://localhost:5173`
- **Estúdio de Geração:** `http://localhost:5173/?mode=studio`

---

## Estrutura de pastas

```text
solicita-socialmedia/
├── data/
│   ├── studio-project.json            # Projeto ativo sincronizado ao vivo com o Estúdio
│   └── used-photos.json               # Registro anti-repetição de fotografias (FOT-04)
├── public/assets/
│   ├── brand/                         # Logos oficiais Solicita (positivas e negativas)
│   └── photography/                   # Banco base + subpasta generated/ para fotos inéditas
├── src/
│   ├── components/studio/             # ArtboardCanvas (9 layouts + 4 cards), SocialMockupFrame, HeadlessRenderView
│   ├── data/                          # catalogData.ts (Manual) e studioPresets.ts
│   ├── sections/                      # Seções do Manual + StudioSection
│   ├── styles/                        # tokens.css, global.css, studio.css
│   ├── types/                         # Contratos TypeScript (catalog.ts, studio.ts)
│   └── utils/                         # briefingParser.ts, photoPromptBuilder.ts, contrastUtils.ts
└── vite.config.ts                     # APIs locais: /api/studio-project, /api/render, /api/used-photos, /api/art-direct, /api/generate-photo
```
