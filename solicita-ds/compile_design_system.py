#!/usr/bin/env python3
"""
Compilador do Sistema Visual Solicita / SOL.
Lê diretamente os arquivos-fonte do repositório solicita-socialmedia e gera
um JSON canônico completo (solicita-design-system.json) para consumo eficiente
por agentes e pelo servidor MCP local.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

AGENT_DIR = Path("/var/lib/openbot/OpenBot/Agents/agent-0394a5f1-cfe1-4980-96fa-e1de1e48a018")
REPO_DIR = Path(os.environ.get("SOLICITA_REPO_DIR", str(AGENT_DIR / "solicita-socialmedia")))
OUT_FILE = Path(os.environ.get("SOLICITA_DS_JSON", str(AGENT_DIR / "solicita-ds" / "solicita-design-system.json")))


def read_text(rel_path: str) -> str:
    return (REPO_DIR / rel_path).read_text(encoding="utf-8")


def get_git_commit() -> dict[str, str]:
    try:
        sha = subprocess.check_output(
            ["git", "-C", str(REPO_DIR), "rev-parse", "--short", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        date = subprocess.check_output(
            ["git", "-C", str(REPO_DIR), "log", "-1", "--format=%cI"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        branch = subprocess.check_output(
            ["git", "-C", str(REPO_DIR), "rev-parse", "--abbrev-ref", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        return {"commit": sha, "commitDate": date, "branch": branch}
    except Exception:
        return {"commit": "unknown", "commitDate": "", "branch": "unknown"}


def parse_css_tokens(css_text: str) -> dict[str, str]:
    tokens: dict[str, str] = {}
    for m in re.finditer(r"(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);", css_text):
        tokens[m.group(1).strip()] = m.group(2).strip()
    return tokens


def parse_ts_string(raw: str) -> str:
    s = raw.strip()
    if len(s) >= 2 and s[0] == s[-1] and s[0] in ("'", '"', "`"):
        s = s[1:-1]
    return (
        s.replace("\\'", "'")
        .replace('\\"', '"')
        .replace("\\n", "\n")
        .replace("\\t", "\t")
    )


def extract_ts_block(text: str, marker: str, open_ch: str, close_ch: str, after_equals: bool = False) -> str:
    idx = text.find(marker)
    if idx == -1:
        return ""
    search_from = idx + len(marker)
    if after_equals:
        eq = text.find("=", search_from)
        if eq == -1:
            return ""
        search_from = eq + 1
    start = text.find(open_ch, search_from)
    if start == -1:
        return ""
    depth = 0
    in_str: str | None = None
    escaped = False
    for i in range(start, len(text)):
        ch = text[i]
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_str:
            escaped = True
            continue
        if in_str:
            if ch == in_str:
                in_str = None
            continue
        if ch in ("'", '"', "`"):
            in_str = ch
            continue
        if ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return ""


def split_top_level_objects(array_src: str) -> list[str]:
    objs: list[str] = []
    depth = 0
    in_str: str | None = None
    escaped = False
    start = -1
    for i, ch in enumerate(array_src):
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_str:
            escaped = True
            continue
        if in_str:
            if ch == in_str:
                in_str = None
            continue
        if ch in ("'", '"', "`"):
            in_str = ch
            continue
        if ch == "{":
            if depth == 0:
                start = i
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and start != -1:
                objs.append(array_src[start : i + 1])
                start = -1
    return objs


def extract_field(obj_src: str, field: str) -> str | None:
    pattern = rf"\b{re.escape(field)}\s*:\s*\n?\s*('(?:\\.|[^'])*'|\"(?:\\.|[^\"])*\"|`(?:\\.|[^`])*`)"
    m = re.search(pattern, obj_src, re.DOTALL)
    return parse_ts_string(m.group(1)) if m else None


def extract_number_field(obj_src: str, field: str) -> int | float | None:
    m = re.search(rf"\b{re.escape(field)}\s*:\s*(-?\d+(?:\.\d+)?)", obj_src)
    if not m:
        return None
    val = m.group(1)
    return float(val) if "." in val else int(val)


def extract_bool_field(obj_src: str, field: str) -> bool | None:
    m = re.search(rf"\b{re.escape(field)}\s*:\s*(true|false)", obj_src)
    return m.group(1) == "true" if m else None


def extract_string_array_field(obj_src: str, field: str) -> list[str]:
    block = extract_ts_block(obj_src, f"{field}:", "[", "]")
    if not block:
        return []
    return [
        parse_ts_string(m.group(0))
        for m in re.finditer(r"'(?:\\.|[^'])*'|\"(?:\\.|[^\"])*\"|`(?:\\.|[^`])*`", block)
    ]


def parse_brand_colors(catalog_src: str) -> list[dict[str, Any]]:
    block = extract_ts_block(catalog_src, "export const BRAND_COLORS", "[", "]", after_equals=True)
    colors = []
    for obj in split_top_level_objects(block):
        colors.append(
            {
                "name": extract_field(obj, "name"),
                "role": extract_field(obj, "role"),
                "hex": extract_field(obj, "hex"),
                "rgb": extract_field(obj, "rgb"),
                "usage": extract_field(obj, "usage"),
                "tier": extract_field(obj, "tier"),
                "proportion": extract_field(obj, "proportion"),
            }
        )
    return colors


def parse_sections(catalog_src: str) -> list[dict[str, Any]]:
    block = extract_ts_block(catalog_src, "export const SECTIONS", "[", "]", after_equals=True)
    sections = []
    for obj in split_top_level_objects(block):
        sections.append(
            {
                "id": extract_field(obj, "id"),
                "index": extract_field(obj, "index"),
                "label": extract_field(obj, "label"),
                "shortLabel": extract_field(obj, "shortLabel"),
                "description": extract_field(obj, "description"),
            }
        )
    return sections


def parse_catalog_items(catalog_src: str) -> list[dict[str, Any]]:
    block = extract_ts_block(catalog_src, "export const CATALOG_ITEMS", "[", "]", after_equals=True)
    items = []
    for obj in split_top_level_objects(block):
        rules_block = extract_ts_block(obj, "rules:", "[", "]")
        rules = []
        for robj in split_top_level_objects(rules_block):
            rules.append(
                {
                    "do": extract_field(robj, "doText"),
                    "dont": extract_field(robj, "dontText"),
                }
            )
        items.append(
            {
                "id": extract_field(obj, "id"),
                "code": extract_field(obj, "code"),
                "sectionId": extract_field(obj, "sectionId"),
                "sectionLabel": extract_field(obj, "sectionLabel"),
                "title": extract_field(obj, "title"),
                "subtitle": extract_field(obj, "subtitle"),
                "rationale": extract_field(obj, "rationale"),
                "tags": extract_string_array_field(obj, "tags"),
                "rules": rules,
            }
        )
    return items


def parse_studio_formats(presets_src: str) -> dict[str, Any]:
    block = extract_ts_block(presets_src, "export const STUDIO_FORMATS", "{", "}", after_equals=True)
    formats: dict[str, Any] = {}
    for m in re.finditer(r"'([a-z0-9-]+)'\s*:\s*\{", block):
        fmt_id = m.group(1)
        sub = extract_ts_block(block[m.start() :], f"'{fmt_id}':", "{", "}")
        formats[fmt_id] = {
            "id": extract_field(sub, "id") or fmt_id,
            "label": extract_field(sub, "label"),
            "shortLabel": extract_field(sub, "shortLabel"),
            "network": extract_field(sub, "network"),
            "width": extract_number_field(sub, "width"),
            "height": extract_number_field(sub, "height"),
            "ratioLabel": extract_field(sub, "ratioLabel"),
            "isMultiSlide": extract_bool_field(sub, "isMultiSlide"),
            "recommendedMaxWords": extract_number_field(sub, "recommendedMaxWords"),
            "safeMarginX": extract_number_field(sub, "safeMarginX"),
            "safeTop": extract_number_field(sub, "safeTop"),
            "safeBottom": extract_number_field(sub, "safeBottom"),
            "description": extract_field(sub, "description"),
        }
    return formats


def parse_photo_library(presets_src: str) -> list[dict[str, Any]]:
    block = extract_ts_block(presets_src, "export const PHOTO_LIBRARY", "[", "]", after_equals=True)
    photos = []
    for obj in split_top_level_objects(block):
        url = extract_field(obj, "url") or ""
        photos.append(
            {
                "id": extract_field(obj, "id"),
                "label": extract_field(obj, "label"),
                "url": url,
                "localPath": str(REPO_DIR / "public" / url.lstrip("/")) if url else "",
                "description": extract_field(obj, "description"),
                "role": "base_aesthetic_reference_only_avoid_repeating_per_FOT-04",
            }
        )
    return photos


def parse_contrast_pairs(color_section_src: str) -> list[dict[str, Any]]:
    block = extract_ts_block(color_section_src, "const CONTRAST_PAIRS", "[", "]", after_equals=True)
    pairs = []
    for obj in split_top_level_objects(block):
        pairs.append(
            {
                "title": extract_field(obj, "title"),
                "fg": extract_field(obj, "fg"),
                "fgName": extract_field(obj, "fgName"),
                "bg": extract_field(obj, "bg"),
                "bgName": extract_field(obj, "bgName"),
                "verdict": extract_field(obj, "verdict"),
            }
        )
    return pairs


def parse_anti_patterns(overview_src: str) -> list[str]:
    block = extract_ts_block(overview_src, "const ANTI_PATTERNS", "[", "]", after_equals=True)
    return [
        parse_ts_string(m.group(0))
        for m in re.finditer(r"'(?:\\.|[^'])*'|\"(?:\\.|[^\"])*\"", block)
    ]


def parse_photo_dna(prompt_builder_src: str) -> str:
    m = re.search(
        r"const SOLICITA_PHOTO_STYLE_DNA\s*=\s*('(?:\\.|[^'])*'|\"(?:\\.|[^\"])*\")",
        prompt_builder_src,
        re.DOTALL,
    )
    return parse_ts_string(m.group(1)) if m else ""


def parse_used_photos() -> dict[str, Any]:
    used_file = REPO_DIR / "data" / "used-photos.json"
    used_photos = []
    if used_file.exists():
        try:
            used_photos = json.loads(used_file.read_text(encoding="utf-8")).get("usedPhotos", [])
        except Exception:
            used_photos = []

    gen_dir = REPO_DIR / "public" / "assets" / "photography" / "generated"
    generated_files = []
    if gen_dir.exists():
        for p in sorted(gen_dir.iterdir()):
            if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
                generated_files.append(
                    {
                        "filename": p.name,
                        "url": f"/assets/photography/generated/{p.name}",
                        "localPath": str(p),
                    }
                )

    return {
        "registryFile": str(used_file),
        "usedPhotos": used_photos,
        "usedUrls": sorted({item.get("url", "") for item in used_photos if item.get("url")}),
        "generatedPhotos": generated_files,
    }


def list_brand_assets() -> list[dict[str, Any]]:
    brand_dir = REPO_DIR / "public" / "assets" / "brand"
    descriptions = {
        "solicita_logo.png": {
            "variant": "symbol-positive",
            "usage": "Símbolo S com martelo de leilão em Midnight Indigo para fundos claros (Alabaster/White). Usar centralizado na Capa (Slide 1) de carrosséis e avatares.",
            "backgrounds": ["alabaster", "white"],
        },
        "solicita_logo_white.png": {
            "variant": "symbol-negative",
            "usage": "Símbolo S negativo claro para fundos escuros (Midnight Indigo e capas fotográficas). Usar centralizado na Capa (Slide 1) e como marca d'água (5-6.5% opacidade).",
            "backgrounds": ["indigo", "hero-photo-bleed"],
        },
        "solicita_logo2.png": {
            "variant": "wordmark-positive",
            "usage": "Assinatura horizontal completa (SOLICITA · Soluções em Licitações Públicas) em Indigo para fundos claros. Usar centralizado no fechamento (último slide) ou peça única. Largura mín. 220px em 1080px.",
            "backgrounds": ["alabaster", "white"],
        },
        "solicita_logo2_white.png": {
            "variant": "wordmark-negative",
            "usage": "Assinatura horizontal completa negativa clara para fundos escuros (Midnight Indigo). Usar centralizado no fechamento (último slide) ou peça única dark.",
            "backgrounds": ["indigo", "hero-photo-bleed"],
        },
    }
    assets = []
    if brand_dir.exists():
        for p in sorted(brand_dir.iterdir()):
            if p.is_file():
                meta = descriptions.get(p.name, {})
                assets.append(
                    {
                        "filename": p.name,
                        "url": f"/assets/brand/{p.name}",
                        "localPath": str(p),
                        "variant": meta.get("variant", "brand-asset"),
                        "usage": meta.get("usage", ""),
                        "backgrounds": meta.get("backgrounds", []),
                    }
                )
    return assets


def compile_design_system() -> dict[str, Any]:
    tokens_css = read_text("src/styles/tokens.css")
    catalog_ts = read_text("src/data/catalogData.ts")
    presets_ts = read_text("src/data/studioPresets.ts")
    overview_ts = read_text("src/sections/OverviewSection.tsx")
    color_section_ts = read_text("src/sections/ColorPaletteSection.tsx")
    photo_builder_ts = read_text("src/utils/photoPromptBuilder.ts")

    git_info = get_git_commit()
    catalog_items = parse_catalog_items(catalog_ts)

    system: dict[str, Any] = {
        "schemaVersion": "1.0.0",
        "compiledAt": datetime.now(timezone.utc).isoformat(),
        "sourceRepository": {
            "path": str(REPO_DIR),
            "remote": "git@github.com:michelvvs/solicita-socialmedia.git",
            **git_info,
        },
        "meta": {
            "brand": "Solicita",
            "website": "https://solicita.net",
            "product": "SOL (Agente Licitatório / Dossiê 360°)",
            "editorialVoice": "Institucional, técnico, sóbrio e acessível. Sobriedade de imprensa financeira (Financial Times / Kinfolk) + clareza operacional (Lei 14.133/2021) + leve toque tecnológico contido do SOL.",
            "targetAudience": "Empresários iniciantes em licitações públicas até diretores comerciais, jurídicos e gestores de licitação B2B em escala.",
            "pillars": [
                {
                    "id": "PILAR 01",
                    "title": "Sobriedade de Imprensa Financeira",
                    "summary": "Superfícies claras em Warm Alabaster, tipografia serifada Newsreader para teses e ampla área de respiro.",
                },
                {
                    "id": "PILAR 02",
                    "title": "Clareza Operacional Acessível",
                    "summary": "Traduz licitações, regras, etapas e Lei 14.133 sem jargão hermético nem simplificação rasa.",
                },
                {
                    "id": "PILAR 03",
                    "title": "Toque Tecnológico Contido (SOL)",
                    "summary": "Precisão matricial discreta (low-res/pixelização controlada, dados tabulares e Dossiê 360°), nunca efeitos neon.",
                },
            ],
            "antiPatterns": parse_anti_patterns(overview_ts),
            "copyRules": {
                "forbidden": [
                    "Emojis (✅, 🔥, 👉, 🚀 etc.)",
                    "Múltiplos pontos de exclamação (!!!)",
                    "Caixa alta gritada em títulos longos",
                    "CTAs apelativos de infoproduto ('COMENTE EU QUERO', 'VAGAS LIMITADAS', 'DICA SECRETA')",
                    "Textos corridos longos acima do limite do formato",
                ],
                "headlineEmphasisSyntax": "Use *palavra* (entre asteriscos) no campo headline para destacar 1 a 3 palavras em itálico Newsreader na cor de acento.",
                "closingCtaTone": "Sóbrio e institucional: ex. 'Salve para consultar antes do próximo edital' ou 'Conheça a Solicita e o agente licitatório SOL em solicita.net'.",
            },
        },
        "sections": parse_sections(catalog_ts),
        "brand": {
            "assets": list_brand_assets(),
            "placementRule_LOG02": {
                "carouselSlide1": "symbol-center (apenas o símbolo S oficial centralizado no rodapé)",
                "carouselMiddleSlides": "none (rodapé completamente limpo, sem logo nem textos repetitivos)",
                "carouselFinalSlide": "wordmark-center (logotipo horizontal completo centralizado no rodapé)",
                "singlePost": "wordmark-center (logotipo horizontal completo centralizado)",
                "clearSpace": "0.5x altura da marca ao redor",
                "minWordmarkWidthPx1080": 220,
                "forbidden": "Nunca colocar retângulo branco atrás do logo em fundo escuro; nunca repetir rodapé complexo com fios e 'ARRASTE' em todas as lâminas.",
            },
        },
        "colors": {
            "cssVariables": parse_css_tokens(tokens_css),
            "brandColors": parse_brand_colors(catalog_ts),
            "proportionRule_COL03": {
                "label": "Regra 70 / 20 / 8 / 2",
                "lightSurfaces": "70% (Warm Alabaster #F6F5F1 45% + Crisp White #FFFFFF 25%)",
                "midnightIndigo": "20% (#29235C)",
                "neutralInkAndLines": "8% (#4A4668 / #6C6982)",
                "warmAccentsMax": "2% (Amber #D97706 1.2% + Burnt Orange #EA580C 0.8%, máximo 1 ponto de acento por slide)",
            },
            "surfaceTokens": {
                "alabaster": {"bg": "#F6F5F1", "primaryText": "#29235C", "secondaryText": "#4A4668", "mutedText": "#6C6982", "hairline": "rgba(41, 35, 92, 0.16)", "isDark": False},
                "white": {"bg": "#FFFFFF", "primaryText": "#29235C", "secondaryText": "#4A4668", "mutedText": "#6C6982", "hairline": "rgba(41, 35, 92, 0.16)", "isDark": False},
                "indigo": {"bg": "#29235C", "primaryText": "#FFFFFF", "secondaryText": "rgba(246, 245, 241, 0.86)", "mutedText": "rgba(246, 245, 241, 0.68)", "hairline": "rgba(246, 245, 241, 0.22)", "isDark": True},
            },
            "accentTokens": {
                "amber": {"onLight": "#D97706", "onDark": "#F6C177", "role": "Destaque analítico, sublinhados, prazos e marcadores editoriais"},
                "burnt-orange": {"onLight": "#EA580C", "onDark": "#FB923C", "role": "Ponto focal cirúrgico / achado crítico do SOL"},
            },
            "wcagContrastPairs": parse_contrast_pairs(color_section_ts),
        },
        "typography": {
            "googleFontsUrl": "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap",
            "families": {
                "serif": {"name": "Newsreader", "weights": [400, 500, 600], "italic": True, "usage": "Títulos de capa, teses, citações, títulos de cards internos e números monumentais."},
                "sans": {"name": "Public Sans", "weights": [400, 500, 600, 700], "usage": "Eyebrows, corpo de texto, checklists, artigos legais e interface operacional do SOL."},
                "mono": {"name": "JetBrains Mono", "weights": [400, 500, 600], "usage": "Paginação (01 / 05), selos flutuantes, rótulos técnicos, números de matriz (01-04) e score SOL."},
            },
            "scale1080px": {
                "displayCover": {"font": "Newsreader 500", "sizePx": "94-112px (hero-photo-bleed: 106px, hero-impact: 112px, hero-split-asymmetric: 86px)", "lineHeight": "1.01-1.04", "letterSpacing": "-0.03em"},
                "slideHeadline": {"font": "Newsreader 500", "sizePx": "66-78px (big-quote: 76-90px)", "lineHeight": "1.05-1.11", "letterSpacing": "-0.022em"},
                "cardTitle": {"font": "Newsreader 500", "sizePx": "38-40px", "lineHeight": "1.13-1.14"},
                "body": {"font": "Public Sans 400", "sizePx": "30-34px (cards: 27-28px)", "lineHeight": "1.40-1.54"},
                "eyebrowAndMeta": {"font": "Public Sans 700 / JetBrains Mono 500-600", "sizePx": "20-23px", "transform": "uppercase", "letterSpacing": "+0.08em a +0.09em", "numeric": "tabular-nums"},
            },
            "alignmentAndDensity": "Sempre alinhado à esquerda (38-52 caracteres por linha em cards). No máximo 1 termo-chave em itálico por frase.",
        },
        "graphicsTexturesOverlays": {
            "stackingRule": "No máximo 1 texture + 1 overlay OU 1 graphic por lâmina. Evitar graphic + foto backdrop fora de hero-photo-bleed. Nunca empilhar halftone + lowres.",
            "graphics": {
                "none": "Sem padrão gráfico adicional (preferido quando há foto protagonista ou overlay forte).",
                "halftone": "Malha reticulada fina (6%-14% opacidade) na metade direita. Representa eixo editorial/jurídico da Solicita.",
                "lowres": "Grade pixelizada geométrica discreta no canto superior direito com 2 pixels de acento. Assinatura tecnológica do SOL.",
            },
            "textures": {
                "none": "Superfície limpa sem textura.",
                "paper-grain": "Grão orgânico fino de papel/filme (6.5%-8.5%). Ideal em capas e manifestos (big-quote).",
                "architectural-grid": "Grade milimétrica 60x60px sutil. Ideal em comparativos (split-two-column) e grades de dados.",
                "diagonal-hatch": "Hachura diagonal editorial nos 28% à direita. Ideal em fichas técnicas e layouts fotográficos.",
            },
            "overlays": {
                "none": "Sem sobreposição gráfica.",
                "monogram-watermark": "Símbolo oficial S gigante (680px) sangrando no canto inferior direito a 4.8%-6.5% de opacidade. Ótimo em hero-impact e big-quote.",
                "registration-marks": "Cantoneiras técnicas nos 4 cantos + cruzes '+' centrais. Ótimo em data-matrix e capas limpas.",
                "offset-frame": "Moldura fina deslocada em 14-16px atrás de fotografias enquadradas (split-photo-top, editorial-cover).",
                "vertical-ticker": "Micro-faixa tipográfica vertical na borda direita ('SOLICITA · LICITAÇÕES PÚBLICAS · AGENTE SOL'). Ótimo em hero-photo-bleed.",
                "split-rule": "Eixo vertical esquerdo com nó quadrado de acento + filete horizontal de continuidade na borda direita (ótimo para carrossel).",
            },
        },
        "cardStyles": {
            "antiAiRule": "ZERO borda grossa lateral/superior colorida e ZERO contorno degradê laranja/colorido. Diferenciação apenas por forma escultórica, contraste tonal e hairline neutra.",
            "variants": {
                "asymmetric-radius": {"borderRadius": "42px 10px 42px 10px (espelhado: 10px 42px 10px 42px)", "border": "hairline neutra 1px rgba(41,35,92,0.11)", "bestFor": "Grade 2x2 e cards editoriais sobre fundo claro"},
                "tonal-layered": {"borderRadius": "32px 32px 32px 6px (espelhado: 32px 32px 6px 32px)", "border": "sem borda aparente, elevação tonal suave", "bestFor": "Fichas SOL e blocos de dados B2B"},
                "frosted-glass": {"borderRadius": "38px 12px 38px 12px (espelhado: 12px 38px 12px 38px)", "border": "1.5px vidro fosco translúcido neutro com blur(22px)", "bestFor": "Superfícies Indigo, capas ou cards sofisticados sobre textura"},
                "sculpted-trapezoid": {"shape": "Trapezóide SVG orgânico com cantos arredondados e preenchimento tonal limpo", "border": "stroke hairline 1.4px neutro", "bestFor": "Comparativos 2 colunas e destaques autorais"},
            },
        },
        "layouts": {
            "coverRule": "Slide 1 de carrosséis DEVE usar uma das 3 Capas de Alto Impacto (hero-photo-bleed, hero-impact ou hero-split-asymmetric) com título curto (6-11 palavras) e body vazio '' ou 1 linha curtíssima. NUNCA repetir o mesmo layout em lâminas consecutivas.",
            "architectures": [
                {
                    "id": "hero-photo-bleed",
                    "category": "cover",
                    "label": "Capa 01 · Foto Full-Bleed (Impacto)",
                    "headlineSize1080": 106,
                    "forcesDark": True,
                    "usesFields": ["eyebrow", "headerMeta", "floatingBadge", "headline", "body (preferencialmente vazio)", "photoUrl", "texture", "overlay", "logoVariant"],
                    "description": "Foto sangrada 100% com gradação vertical Midnight Indigo, selo vidro fosco e título monumental na base.",
                },
                {
                    "id": "hero-impact",
                    "category": "cover",
                    "label": "Capa 02 · Tipografia Monumental",
                    "headlineSize1080": 112,
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "floatingBadge", "headline", "body (opcional curto)", "surface", "accent", "graphic", "texture", "overlay", "logoVariant"],
                    "description": "Capa puramente tipográfica de altíssimo impacto (112px), excelente com surface 'indigo' + overlay 'monogram-watermark'.",
                },
                {
                    "id": "hero-split-asymmetric",
                    "category": "cover_or_body",
                    "label": "Capa 03 · Assimétrica com Foto e Selo",
                    "headlineSize1080": 86,
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "photoUrl", "floatingBadge", "headline", "body (opcional)", "surface", "accent", "texture", "overlay", "logoVariant"],
                    "description": "Foto superior recortada com cantos assimétricos (44px/12px), moldura deslocada monocromática, selo cruzando a borda inferior direita e título forte abaixo.",
                },
                {
                    "id": "split-two-column",
                    "category": "body",
                    "label": "Miolo 04 · Comparativo 2 Colunas",
                    "headlineSize1080": 66,
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "headline", "compareLeftLabel", "compareLeftTitle", "compareLeftBody", "compareRightLabel", "compareRightTitle", "compareRightBody", "cardStyle", "surface", "accent", "texture", "overlay"],
                    "description": "Contrapõe duas realidades lado a lado: card esquerdo neutro (mito/visão comum) vs. card direito destacado em Midnight Indigo (método/realidade).",
                },
                {
                    "id": "data-matrix",
                    "category": "body",
                    "label": "Miolo 05 · Grade Modular 2×2 (3 ou 4 Cards)",
                    "headlineSize1080": 66,
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "headline", "body (opcional curto)", "matrixItems (3 ou 4 objetos {num, title, detail}; com 3 itens o 3º ocupa largura total)", "cardStyle", "surface", "accent", "graphic", "texture", "overlay"],
                    "description": "Organiza 3 ou 4 pilares operacionais numerados (01-04). O card 01 recebe destaque escuro (featured).",
                },
                {
                    "id": "split-photo-top",
                    "category": "body",
                    "label": "Miolo 06 · Foto Superior com Selo",
                    "headlineSize1080": 68,
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "photoUrl", "floatingBadge", "headline", "body", "surface", "accent", "texture", "overlay (offset-frame suportado)"],
                    "description": "Foto horizontal (430px) no topo com cantos assimétricos e selo flutuante à esquerda + tese e apoio editorial abaixo.",
                },
                {
                    "id": "big-quote",
                    "category": "body_or_closing",
                    "label": "Miolo 07 · Manifesto / Big Quote",
                    "headlineSize1080": "76-90",
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "headline", "body", "quoteAttribution", "surface (excelente em indigo)", "accent", "texture", "overlay (monogram-watermark)", "logoVariant"],
                    "description": "Filete vertical de 5px em acento à esquerda + tese monumental + assinatura/CTA sóbrio. Ideal para encerramento de carrossel.",
                },
                {
                    "id": "sol-intelligence",
                    "category": "body",
                    "label": "Miolo 08 · Ficha Técnica SOL / Checklist / Dado",
                    "headlineSize1080": "58-72",
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "headline", "body", "dataWidget ('metric' | 'sol-finding' | 'checklist')", "metricValue/metricUnit OR solFindingLabel/solFindingText/solScore OR checklistItems[3]", "cardStyle", "surface", "accent", "graphic", "texture", "overlay"],
                    "description": "Exibe evidência técnica do SOL, dado monumental em 2 colunas ou checklist numerado de exatamente 3 passos práticos (01/02/03).",
                },
                {
                    "id": "editorial-cover",
                    "category": "body",
                    "label": "Miolo 09 · Editorial Clássico",
                    "headlineSize1080": "66-78",
                    "forcesDark": False,
                    "usesFields": ["eyebrow", "headerMeta", "verticalAlign", "headline", "body", "photoUrl/photoLayout", "dataWidget", "surface", "accent", "graphic", "texture", "overlay"],
                    "description": "Composição editorial flexível com alinhamento vertical controlável, foto enquadrada opcional ou widget de dados.",
                },
            ],
        },
        "photography": {
            "editorialGradeCss": "saturate(0.86) contrast(1.02) brightness(0.98)",
            "styleDNA": parse_photo_dna(photo_builder_ts),
            "exclusivityRule_FOT04": "ZERO repetição de fotografias entre peças ou entre lâminas do mesmo carrossel. O banco base é referência estética; novas peças fotográficas devem usar fotos inéditas geradas no DNA Solicita e registradas em data/used-photos.json.",
            "baseReferenceLibrary": parse_photo_library(presets_ts),
            "liveAudit": parse_used_photos(),
        },
        "formats": parse_studio_formats(presets_ts),
        "catalogGuidelines": catalog_items,
        "studioProjectSchema": {
            "projectFile": str(REPO_DIR / "data" / "studio-project.json"),
            "exportsDir": str(REPO_DIR / "exports"),
            "requiredProjectFields": ["title", "format", "caption", "artDirectionNote", "slides"],
            "enums": {
                "format": ["instagram-feed", "instagram-carousel", "linkedin-card", "linkedin-pdf", "instagram-stories"],
                "layout": [
                    "hero-photo-bleed",
                    "hero-impact",
                    "hero-split-asymmetric",
                    "editorial-cover",
                    "split-photo-top",
                    "split-two-column",
                    "data-matrix",
                    "big-quote",
                    "sol-intelligence",
                ],
                "surface": ["alabaster", "white", "indigo"],
                "accent": ["amber", "burnt-orange"],
                "graphic": ["none", "halftone", "lowres"],
                "texture": ["none", "paper-grain", "architectural-grid", "diagonal-hatch"],
                "overlay": ["none", "monogram-watermark", "registration-marks", "offset-frame", "vertical-ticker", "split-rule"],
                "photoLayout": ["none", "framed", "backdrop"],
                "dataWidget": ["none", "sol-finding", "metric", "checklist"],
                "logoVariant": ["symbol-center", "wordmark-center", "none"],
                "cardStyle": ["asymmetric-radius", "tonal-layered", "frosted-glass", "sculpted-trapezoid"],
                "verticalAlign": ["top", "center", "bottom"],
            },
        },
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(system, ensure_ascii=False, indent=2), encoding="utf-8")
    return system


if __name__ == "__main__":
    data = compile_design_system()
    print(
        json.dumps(
            {
                "status": "compiled",
                "outputFile": str(OUT_FILE),
                "bytes": OUT_FILE.stat().st_size,
                "guidelinesCount": len(data["catalogGuidelines"]),
                "layoutsCount": len(data["layouts"]["architectures"]),
                "formatsCount": len(data["formats"]),
                "usedPhotosCount": len(data["photography"]["liveAudit"]["usedUrls"]),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
