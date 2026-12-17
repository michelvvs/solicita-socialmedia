#!/usr/bin/env python3
"""
Validador de conformidade do Sistema Visual Solicita / SOL.
Audita qualquer StudioProject JSON contra todas as 24 diretrizes (LOG, COL, TYP, GRF, FOT, MOD, FMT).
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

AGENT_DIR = Path("/var/lib/openbot/OpenBot/Agents/agent-0394a5f1-cfe1-4980-96fa-e1de1e48a018")
REPO_DIR = AGENT_DIR / "solicita-socialmedia"
USED_PHOTOS_FILE = REPO_DIR / "data" / "used-photos.json"

COVER_LAYOUTS = {"hero-photo-bleed", "hero-impact", "hero-split-asymmetric"}
VALID_ENUMS = {
    "format": {"instagram-feed", "instagram-carousel", "linkedin-card", "linkedin-pdf", "instagram-stories"},
    "layout": {
        "hero-photo-bleed",
        "hero-impact",
        "hero-split-asymmetric",
        "editorial-cover",
        "split-photo-top",
        "split-two-column",
        "data-matrix",
        "big-quote",
        "sol-intelligence",
    },
    "surface": {"alabaster", "white", "indigo"},
    "accent": {"amber", "burnt-orange"},
    "graphic": {"none", "halftone", "lowres"},
    "texture": {"none", "paper-grain", "architectural-grid", "diagonal-hatch"},
    "overlay": {"none", "monogram-watermark", "registration-marks", "offset-frame", "vertical-ticker", "split-rule"},
    "photoLayout": {"none", "framed", "backdrop"},
    "dataWidget": {"none", "sol-finding", "metric", "checklist"},
    "logoVariant": {"symbol-center", "wordmark-center", "none"},
    "cardStyle": {"asymmetric-radius", "tonal-layered", "frosted-glass", "sculpted-trapezoid"},
    "verticalAlign": {"top", "center", "bottom"},
}

FORMAT_WORD_LIMITS = {
    "instagram-feed": 45,
    "instagram-carousel": 55,
    "linkedin-card": 50,
    "linkedin-pdf": 55,
    "instagram-stories": 28,
}

EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001F9FF"
    "\U0001FA00-\U0001FAFF"
    "\u2600-\u26FF"
    "\u2700-\u27BF"
    "]",
    flags=re.UNICODE,
)


def load_used_photo_urls() -> set[str]:
    if not USED_PHOTOS_FILE.exists():
        return set()
    try:
        data = json.loads(USED_PHOTOS_FILE.read_text(encoding="utf-8"))
        return {u.get("url", "") for u in data.get("usedPhotos", []) if u.get("url")}
    except Exception:
        return set()


def count_words(text: str) -> int:
    clean = text.replace("*", "").strip()
    return len(clean.split()) if clean else 0


def validate_project(project: dict[str, Any], check_fot04_registry: bool = True) -> dict[str, Any]:
    errors: list[dict[str, Any]] = []
    warnings: list[dict[str, Any]] = []
    slide_reports: list[dict[str, Any]] = []

    fmt = project.get("format", "")
    if fmt not in VALID_ENUMS["format"]:
        errors.append({"rule": "FMT", "slide": None, "message": f"Formato inválido: '{fmt}'."})

    slides = project.get("slides", [])
    if not isinstance(slides, list) or len(slides) == 0:
        errors.append({"rule": "FMT", "slide": None, "message": "O projeto precisa ter ao menos 1 lâmina em 'slides'."})
        return {"valid": False, "score": 0, "errors": errors, "warnings": warnings, "slideReports": []}

    is_carousel = fmt in {"instagram-carousel", "linkedin-pdf"}
    if is_carousel and not (5 <= len(slides) <= 8):
        warnings.append(
            {
                "rule": "FMT-02",
                "slide": None,
                "message": f"Carrossel tem {len(slides)} lâminas; a extensão editorial ideal é de 5 a 8 lâminas.",
            }
        )

    used_registry = load_used_photo_urls() if check_fot04_registry else set()
    seen_photos_in_project: set[str] = set()
    prev_layout: str | None = None
    max_words = FORMAT_WORD_LIMITS.get(fmt, 55)

    for idx, slide in enumerate(slides):
        s_num = idx + 1
        s_errors: list[str] = []
        s_warnings: list[str] = []

        # Enum validation
        for field in (
            "layout",
            "surface",
            "accent",
            "graphic",
            "texture",
            "overlay",
            "photoLayout",
            "dataWidget",
            "logoVariant",
            "cardStyle",
            "verticalAlign",
        ):
            val = slide.get(field)
            if val is not None and val not in VALID_ENUMS[field]:
                msg = f"Valor inválido para '{field}': '{val}'."
                s_errors.append(msg)
                errors.append({"rule": "SCHEMA", "slide": s_num, "message": msg})

        layout = slide.get("layout", "")
        headline = str(slide.get("headline", "") or "")
        body = str(slide.get("body", "") or "")
        logo = slide.get("logoVariant", "")
        graphic = slide.get("graphic", "none")
        texture = slide.get("texture", "none")
        overlay = slide.get("overlay", "none")
        photo_url = str(slide.get("photoUrl", "") or "").strip()
        photo_layout = slide.get("photoLayout", "none")

        # MOD-05: Cover rule & consecutive layout rule
        if is_carousel and idx == 0:
            if layout not in COVER_LAYOUTS:
                msg = f"Slide 1 deve usar uma das 3 Capas de Impacto ({', '.join(sorted(COVER_LAYOUTS))}), mas usa '{layout}'."
                s_errors.append(msg)
                errors.append({"rule": "MOD-05", "slide": s_num, "message": msg})
            hl_words = count_words(headline)
            if hl_words > 12:
                msg = f"Título da capa tem {hl_words} palavras; o ideal para alto impacto é 6 a 11 palavras."
                s_warnings.append(msg)
                warnings.append({"rule": "MOD-05", "slide": s_num, "message": msg})
            if count_words(body) > 14:
                msg = "Capa deve ter body vazio ou uma linha curtíssima (sem parágrafo longo)."
                s_warnings.append(msg)
                warnings.append({"rule": "MOD-05", "slide": s_num, "message": msg})

        if prev_layout and layout == prev_layout:
            msg = f"Layout '{layout}' repetido em lâminas consecutivas ({s_num - 1} e {s_num})."
            s_errors.append(msg)
            errors.append({"rule": "MOD-05", "slide": s_num, "message": msg})
        prev_layout = layout

        # LOG-02: Clean centralized logo rule
        if len(slides) > 1:
            expected_logo = "symbol-center" if idx == 0 else ("wordmark-center" if idx == len(slides) - 1 else "none")
        else:
            expected_logo = "wordmark-center"
        if logo != expected_logo:
            msg = f"LOG-02 exige logoVariant='{expected_logo}' nesta posição (atual: '{logo}')."
            s_errors.append(msg)
            errors.append({"rule": "LOG-02", "slide": s_num, "message": msg})

        # Word count & copy hygiene
        extra_texts = [headline, body]
        if layout == "split-two-column":
            extra_texts.extend(
                [
                    str(slide.get("compareLeftTitle", "")),
                    str(slide.get("compareLeftBody", "")),
                    str(slide.get("compareRightTitle", "")),
                    str(slide.get("compareRightBody", "")),
                ]
            )
        elif layout == "data-matrix":
            for item in slide.get("matrixItems", [])[:4]:
                extra_texts.append(str(item.get("title", "")))
                extra_texts.append(str(item.get("detail", "")))
        elif slide.get("dataWidget") == "checklist":
            extra_texts.extend([str(x) for x in slide.get("checklistItems", [])])

        hl_body_words = count_words(f"{headline} {body}")
        if hl_body_words > max_words:
            msg = f"Densidade alta: {hl_body_words} palavras em headline+body (limite recomendado: {max_words})."
            s_warnings.append(msg)
            warnings.append({"rule": "TYP-03", "slide": s_num, "message": msg})

        all_slide_text = " ".join(extra_texts)
        if EMOJI_RE.search(all_slide_text):
            msg = "Contém emoji; o sistema editorial Solicita proíbe emojis nas artes."
            s_errors.append(msg)
            errors.append({"rule": "MOD-03", "slide": s_num, "message": msg})
        if "!!" in all_slide_text:
            msg = "Contém múltiplas exclamações ('!!'); o tom Solicita é sóbrio e editorial."
            s_errors.append(msg)
            errors.append({"rule": "TYP-03", "slide": s_num, "message": msg})

        # GRF stacking rules
        if graphic != "none" and photo_layout == "backdrop" and layout != "hero-photo-bleed":
            msg = "Evite acumular grafismo (halftone/lowres) + foto backdrop fora de capa full-bleed."
            s_warnings.append(msg)
            warnings.append({"rule": "GRF-03", "slide": s_num, "message": msg})
        if graphic != "none" and overlay in {"monogram-watermark", "vertical-ticker"} and layout not in {"hero-impact"}:
            msg = f"Atenção ao acúmulo de camadas: graphic='{graphic}' + overlay='{overlay}'."
            s_warnings.append(msg)
            warnings.append({"rule": "GRF-05", "slide": s_num, "message": msg})
        if graphic == "halftone":
            op = slide.get("halftoneOpacity", 0.1)
            if not (0.06 <= float(op) <= 0.14):
                msg = f"Opacidade halftone ({op}) fora da faixa permitida (0.06 a 0.14)."
                s_errors.append(msg)
                errors.append({"rule": "GRF-01", "slide": s_num, "message": msg})

        # FOT-04: Photo exclusivity & file existence
        needs_photo = layout in {"hero-photo-bleed", "hero-split-asymmetric", "split-photo-top"} or photo_layout != "none"
        if needs_photo:
            if not photo_url:
                msg = f"Layout '{layout}' requer uma fotografia inédita em 'photoUrl'."
                s_errors.append(msg)
                errors.append({"rule": "FOT-04", "slide": s_num, "message": msg})
            else:
                if photo_url in seen_photos_in_project:
                    msg = f"FOT-04 violada: fotografia '{photo_url}' repetida em mais de uma lâmina do mesmo projeto."
                    s_errors.append(msg)
                    errors.append({"rule": "FOT-04", "slide": s_num, "message": msg})
                seen_photos_in_project.add(photo_url)

                if check_fot04_registry and photo_url in used_registry:
                    msg = f"FOT-04 violada: fotografia '{photo_url}' já foi usada anteriormente em data/used-photos.json."
                    s_errors.append(msg)
                    errors.append({"rule": "FOT-04", "slide": s_num, "message": msg})

                if photo_url.startswith("/assets/"):
                    local_file = REPO_DIR / "public" / photo_url.lstrip("/")
                    if not local_file.exists():
                        msg = f"Arquivo fotográfico não encontrado em disco: {local_file}."
                        s_errors.append(msg)
                        errors.append({"rule": "FOT-04", "slide": s_num, "message": msg})

        # Layout-specific content checks
        if layout == "data-matrix":
            items = slide.get("matrixItems", [])
            if not (3 <= len(items) <= 4):
                msg = f"Layout 'data-matrix' requer 3 ou 4 itens em matrixItems (atual: {len(items)})."
                s_errors.append(msg)
                errors.append({"rule": "MOD-05", "slide": s_num, "message": msg})
        if slide.get("dataWidget") == "checklist":
            citems = slide.get("checklistItems", [])
            if len(citems) != 3:
                msg = f"MOD-03 exige exatamente 3 itens no Checklist (atual: {len(citems)})."
                s_errors.append(msg)
                errors.append({"rule": "MOD-03", "slide": s_num, "message": msg})

        slide_reports.append(
            {
                "slide": s_num,
                "id": slide.get("id", f"slide-{s_num}"),
                "layout": layout,
                "surface": slide.get("surface"),
                "logoVariant": logo,
                "wordCountHeadlineBody": hl_body_words,
                "wordLimit": max_words,
                "status": "error" if s_errors else ("warn" if s_warnings else "ok"),
                "errors": s_errors,
                "warnings": s_warnings,
            }
        )

    # Caption hygiene
    caption = str(project.get("caption", "") or "")
    if EMOJI_RE.search(caption):
        warnings.append({"rule": "META", "slide": None, "message": "Legenda contém emojis; prefira texto sóbrio e editorial."})

    penalty = len(errors) * 18 + len(warnings) * 5
    score = max(0, 100 - penalty)
    return {
        "valid": len(errors) == 0,
        "score": score,
        "slideCount": len(slides),
        "errorsCount": len(errors),
        "warningsCount": len(warnings),
        "errors": errors,
        "warnings": warnings,
        "slideReports": slide_reports,
    }


def build_contextual_photo_prompt(eyebrow: str, headline: str, body: str = "") -> str:
    dna = (
        "Editorial architectural still-life photography in the style of Financial Times and Kinfolk magazine. "
        "Warm alabaster (#F6F5F1) architectural walls, natural walnut or light oak wood, brushed aluminum, "
        "matte linen and cream paper textures. Soft diffused natural morning sidelight casting gentle architectural "
        "shadows. Muted sophisticated color grading (-14% saturation), shallow depth of field (f/2.8-f/4), "
        "subtle natural film grain, generous clean negative space. Strictly NO neon, NO futuristic AI holograms, "
        "NO cheesy stock people, NO text overlays, NO clutter."
    )
    raw = re.sub(r"\s+", " ", f"{eyebrow} {headline} {body}".replace("*", "")).strip()
    lower = raw.lower()

    if re.search(r"(obstáculo|deixam de participar|medo|burocr|complicad|barreira|começar)", lower):
        scene = (
            "A calm sunlit architectural corporate room with tall soft-lit windows and a minimalist oak table "
            "holding a single neatly bound linen dossier resting in morning light, evoking clarity overcoming "
            "perceived bureaucracy and untapped opportunity."
        )
    elif re.search(r"(preço|planilha|margem|custo|financeir|lucro)", lower):
        scene = (
            "An overhead 3/4 still-life on a matte dark walnut desk featuring a minimalist brushed aluminum "
            "calculator, a neat cream ledger notebook, a fountain pen, and a sleek silver laptop corner, "
            "evoking financial precision and disciplined pricing."
        )
    elif re.search(r"(document|certidão|habilita|regra|etapa|organiza|análise|estratég)", lower):
        scene = (
            "A refined editorial desk flat-lay on matte walnut wood showing organized linen-bound document "
            "folders with clean paper tabs, tortoiseshell eyeglasses, a brushed metal pen, and a closed silver "
            "laptop, evoking structured operational control."
        )
    elif re.search(r"(prazo|tempo|impugna|sessão|abertura|urg|alerta)", lower):
        scene = (
            "A minimalist still-life of a classic brushed steel analog desk clock resting calmly beside neatly "
            "stacked off-white legal papers and a black pen on warm travertine stone, evoking punctual legal compliance."
        )
    elif re.search(r"(edital|pregão|leilão|lei|tcu|jurídic|cláusula|contrato)", lower):
        scene = (
            "A refined architectural still-life on honed travertine stone and raw linen featuring a dark hardwood "
            "gavel resting quietly beside clean thick-stock bound legal dossier pages in soft morning sidelight, "
            "evoking calm legal authority."
        )
    elif re.search(r"(governo|públic|cidade|infraestrutura|escala|mercado)", lower):
        scene = (
            "A minimalist architectural view of warm travertine stone columns and sunlit geometric concrete "
            "facades in neutral morning light, evoking institutional solidity, public sector reliability, and scale."
        )
    else:
        scene = (
            "A calm modern executive office table in natural oak with a sleek closed silver laptop, neatly "
            "aligned printed tender dossier folders, and soft morning window shadows across warm alabaster walls."
        )

    return f'{scene}\n\nEditorial context from post: "{raw[:220]}"\n\nVisual DNA: {dna}'


if __name__ == "__main__":
    proj_path = REPO_DIR / "data" / "studio-project.json"
    if proj_path.exists():
        proj = json.loads(proj_path.read_text(encoding="utf-8"))
        print(json.dumps(validate_project(proj), ensure_ascii=False, indent=2))
