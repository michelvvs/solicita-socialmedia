#!/usr/bin/env python3
"""
Renderizador pixel-perfect do Sistema Visual Solicita / SOL.
Reproduz fielmente o ArtboardCanvas.tsx em HTML/CSS nativo e gera PNGs em
resolução exata (1080x1350, 1200x1200 ou 1080x1920) via Google Chrome headless.
"""

from __future__ import annotations

import base64
import html
import mimetypes
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any

AGENT_DIR = Path("/var/lib/openbot/OpenBot/Agents/agent-0394a5f1-cfe1-4980-96fa-e1de1e48a018")
REPO_DIR = AGENT_DIR / "solicita-socialmedia"
EXPORTS_DIR = REPO_DIR / "exports"
CHROME_BIN = "/usr/bin/google-chrome"

FORMATS: dict[str, dict[str, Any]] = {
    "instagram-feed": {"width": 1080, "height": 1350, "safeMarginX": 80, "safeTop": 80, "safeBottom": 80, "isMultiSlide": False},
    "instagram-carousel": {"width": 1080, "height": 1350, "safeMarginX": 80, "safeTop": 80, "safeBottom": 80, "isMultiSlide": True},
    "linkedin-card": {"width": 1200, "height": 1200, "safeMarginX": 84, "safeTop": 84, "safeBottom": 84, "isMultiSlide": False},
    "linkedin-pdf": {"width": 1080, "height": 1350, "safeMarginX": 80, "safeTop": 80, "safeBottom": 80, "isMultiSlide": True},
    "instagram-stories": {"width": 1080, "height": 1920, "safeMarginX": 80, "safeTop": 250, "safeBottom": 340, "isMultiSlide": False},
}


def sanitize_slug(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "-", text.lower()).strip("-")
    return s[:64] or "solicita-peca"


def asset_to_data_uri(url_or_path: str) -> str:
    if not url_or_path:
        return ""
    if url_or_path.startswith("data:") or url_or_path.startswith("http://") or url_or_path.startswith("https://"):
        return url_or_path
    if url_or_path.startswith("/assets/"):
        p = REPO_DIR / "public" / url_or_path.lstrip("/")
    else:
        p = Path(url_or_path)
    if not p.exists():
        return ""
    mime, _ = mimetypes.guess_type(str(p))
    mime = mime or "image/png"
    b64 = base64.b64encode(p.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def render_editorial_headline(text: str, em_color: str) -> str:
    parts = re.split(r"(\*[^*]+\*)", text or "")
    out = []
    for part in parts:
        if part.startswith("*") and part.endswith("*") and len(part) > 2:
            out.append(f'<em style="font-style:italic;color:{em_color};">{html.escape(part[1:-1])}</em>')
        else:
            out.append(html.escape(part))
    return "".join(out)


def render_floating_badge(label: str, is_dark: bool, accent_hex: str, over_photo: bool = False) -> str:
    if not label or not label.strip():
        return ""
    bg = "rgba(41, 35, 92, 0.86)" if over_photo else ("rgba(246, 245, 241, 0.10)" if is_dark else "rgba(255, 255, 255, 0.86)")
    border = (
        "1px solid rgba(246, 245, 241, 0.22)"
        if over_photo
        else ("1px solid rgba(246, 245, 241, 0.2)" if is_dark else "1px solid rgba(41, 35, 92, 0.14)")
    )
    color = "#F6F5F1" if (over_photo or is_dark) else "#29235C"
    shadow = "0 14px 28px -12px rgba(27,23,61,0.38)" if over_photo else "none"
    return (
        f'<div style="padding:10px 20px;border-radius:20px 6px 20px 6px;background-color:{bg};border:{border};'
        f"backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:{color};font-family:'JetBrains Mono',monospace;"
        f'font-size:20px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;display:inline-flex;'
        f'align-items:center;gap:10px;box-shadow:{shadow};">'
        f'<span style="width:8px;height:8px;border-radius:50%;background-color:{accent_hex};display:inline-block;"></span>'
        f"<span>{html.escape(label)}</span></div>"
    )


def render_editorial_card(
    style_kind: str,
    is_dark: bool,
    children_html: str,
    featured: bool = False,
    mirror: bool = False,
    padding: str = "30px 30px",
    uid: str = "card",
) -> str:
    if featured:
        inner_bg = "linear-gradient(155deg, #FAF9F6 0%, #EFECE4 100%)" if is_dark else "linear-gradient(155deg, #2C2663 0%, #201B4A 100%)"
        subtle_border = "1px solid rgba(41, 35, 92, 0.12)" if is_dark else "1px solid rgba(255, 255, 255, 0.08)"
    else:
        inner_bg = "linear-gradient(155deg, rgba(246,245,241,0.10) 0%, rgba(246,245,241,0.05) 100%)" if is_dark else "linear-gradient(155deg, #FFFFFF 0%, #F4F2EB 100%)"
        subtle_border = "1px solid rgba(246, 245, 241, 0.14)" if is_dark else "1px solid rgba(41, 35, 92, 0.11)"

    if style_kind == "sculpted-trapezoid":
        d_path = (
            "M 28,2 L 372,18 Q 398,20 398,46 L 398,266 Q 398,294 370,296 L 28,284 Q 2,282 2,256 L 2,28 Q 2,2 28,2 Z"
            if mirror
            else "M 28,18 L 372,2 Q 398,2 398,28 L 398,256 Q 398,282 372,284 L 30,296 Q 2,294 2,266 L 2,46 Q 2,20 28,18 Z"
        )
        stop_start = ("#FAF9F6" if is_dark else "#2C2663") if featured else ("rgba(246,245,241,0.11)" if is_dark else "#FFFFFF")
        stop_end = ("#ECE8DE" if is_dark else "#1E1946") if featured else ("rgba(246,245,241,0.05)" if is_dark else "#F1EFE7")
        stroke = ("rgba(41,35,92,0.12)" if is_dark else "rgba(255,255,255,0.09)") if featured else ("rgba(246,245,241,0.16)" if is_dark else "rgba(41,35,92,0.13)")
        return (
            f'<div style="position:relative;padding:38px 34px 36px;display:flex;flex-direction:column;gap:14px;'
            f'height:100%;box-sizing:border-box;filter:drop-shadow(0 20px 30px rgba(41, 35, 92, 0.10));">'
            f'<svg viewBox="0 0 400 300" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;">'
            f'<defs><linearGradient id="trap-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">'
            f'<stop offset="0%" stop-color="{stop_start}" /><stop offset="100%" stop-color="{stop_end}" />'
            f"</linearGradient></defs>"
            f'<path d="{d_path}" fill="url(#trap-{uid})" stroke="{stroke}" stroke-width="1.4" vector-effect="non-scaling-stroke" />'
            f"</svg>"
            f'<div style="position:relative;z-index:1;display:flex;flex-direction:column;gap:14px;">{children_html}</div></div>'
        )

    if style_kind == "frosted-glass":
        radius = "12px 38px 12px 38px" if mirror else "38px 12px 38px 12px"
        bg = ("rgba(246, 245, 241, 0.90)" if is_dark else "rgba(41, 35, 92, 0.90)") if featured else ("rgba(255, 255, 255, 0.09)" if is_dark else "rgba(246, 245, 241, 0.78)")
        border = ("1.5px solid rgba(255, 255, 255, 0.7)" if is_dark else "1.5px solid rgba(246, 245, 241, 0.16)") if featured else ("1.5px solid rgba(246, 245, 241, 0.2)" if is_dark else "1.5px solid rgba(41, 35, 92, 0.09)")
        return (
            f'<div style="border-radius:{radius};background:{bg};border:{border};backdrop-filter:blur(22px) saturate(1.15);'
            f"padding:{padding};height:100%;display:flex;flex-direction:column;gap:14px;box-sizing:border-box;"
            f'box-shadow:0 22px 44px -26px rgba(41, 35, 92, 0.22), inset 0 1px 0 rgba(255,255,255,0.45);">{children_html}</div>'
        )

    if style_kind == "tonal-layered":
        radius = "32px 32px 6px 32px" if mirror else "32px 32px 32px 6px"
        shadow = "0 24px 48px -24px rgba(30, 25, 71, 0.36)" if featured else "0 16px 36px -24px rgba(41, 35, 92, 0.18)"
        return (
            f'<div style="border-radius:{radius};background:{inner_bg};padding:{padding};height:100%;'
            f'display:flex;flex-direction:column;gap:14px;box-sizing:border-box;box-shadow:{shadow};">{children_html}</div>'
        )

    radius = "10px 42px 10px 42px" if mirror else "42px 10px 42px 10px"
    shadow = "0 24px 44px -24px rgba(30, 25, 71, 0.34)" if featured else "0 18px 36px -26px rgba(41, 35, 92, 0.16)"
    return (
        f'<div style="border-radius:{radius};background:{inner_bg};border:{subtle_border};padding:{padding};'
        f'height:100%;display:flex;flex-direction:column;gap:14px;box-sizing:border-box;box-shadow:{shadow};">{children_html}</div>'
    )


def render_halftone(opacity: float, is_dark: bool) -> str:
    cols, rows, spacing = 28, 44, 18
    fill = "#F6F5F1" if is_dark else "#29235C"
    op = min(opacity * 1.25, 0.2) if is_dark else opacity
    circles = []
    for row in range(rows):
        for col in range(cols):
            r = round(0.7 + (col / (cols - 1)) * 2.5, 2)
            circles.append(f'<circle cx="{9 + col * spacing}" cy="{9 + row * spacing}" r="{r}" fill="{fill}" fill-opacity="{op:.3f}"/>')
    return (
        f'<svg viewBox="0 0 {cols * spacing + 12} {rows * spacing + 12}" preserveAspectRatio="xMaxYMid slice" '
        f'style="position:absolute;top:0;right:0;width:54%;height:100%;pointer-events:none;z-index:2;">'
        f'{"".join(circles)}</svg>'
    )


def render_lowres(is_dark: bool, accent_hex: str) -> str:
    pattern = [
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
    ]
    cell = 26
    rects = []
    for y, row in enumerate(pattern):
        for x, val in enumerate(row):
            if val == 0:
                continue
            is_accent = val == 2
            fill = accent_hex if is_accent else ("#F6F5F1" if is_dark else "#29235C")
            op = 0.92 if is_accent else (0.14 if is_dark else 0.1)
            rects.append(f'<rect x="{x * cell}" y="{y * cell}" width="{cell - 4}" height="{cell - 4}" fill="{fill}" fill-opacity="{op}"/>')
    return (
        f'<svg viewBox="0 0 {len(pattern[0]) * cell} {len(pattern) * cell}" '
        f'style="position:absolute;top:0;right:0;width:390px;height:280px;pointer-events:none;z-index:2;">'
        f'{"".join(rects)}</svg>'
    )


def render_texture(texture: str, is_dark: bool, uid: str) -> str:
    if texture == "none":
        return ""
    if texture == "paper-grain":
        op = 0.085 if is_dark else 0.065
        blend = "screen" if is_dark else "multiply"
        return (
            f'<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;opacity:{op};mix-blend-mode:{blend};">'
            f'<filter id="grain-{uid}"><feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch"/>'
            f'<feColorMatrix type="saturate" values="0"/></filter>'
            f'<rect width="100%" height="100%" filter="url(#grain-{uid})"/></svg>'
        )
    if texture == "architectural-grid":
        c = "rgba(246, 245, 241, 0.065)" if is_dark else "rgba(41, 35, 92, 0.055)"
        return (
            f'<div style="position:absolute;inset:0;pointer-events:none;z-index:2;'
            f'background-image:linear-gradient(to right, {c} 1px, transparent 1px), linear-gradient(to bottom, {c} 1px, transparent 1px);'
            f'background-size:60px 60px;"></div>'
        )
    hatch = "rgba(246, 245, 241, 0.075)" if is_dark else "rgba(41, 35, 92, 0.065)"
    return (
        f'<div style="position:absolute;top:0;right:0;bottom:0;width:28%;pointer-events:none;z-index:2;'
        f'background-image:repeating-linear-gradient(-45deg, {hatch} 0px, {hatch} 1.5px, transparent 1.5px, transparent 12px);'
        f'border-left:1px solid {hatch};"></div>'
    )


def render_overlay(overlay: str, is_dark: bool, accent_hex: str, spec: dict[str, Any]) -> str:
    if overlay == "none":
        return ""
    mark = "rgba(246, 245, 241, 0.34)" if is_dark else "rgba(41, 35, 92, 0.28)"
    if overlay == "monogram-watermark":
        src = asset_to_data_uri("/assets/brand/solicita_logo_white.png" if is_dark else "/assets/brand/solicita_logo.png")
        op = 0.065 if is_dark else 0.048
        return f'<img src="{src}" alt="" style="position:absolute;right:-130px;bottom:110px;width:680px;height:680px;object-fit:contain;opacity:{op};pointer-events:none;z-index:2;"/>'
    if overlay == "registration-marks":
        ix = max(spec["safeMarginX"] - 30, 32)
        it = max(spec["safeTop"] - 30, 32)
        ib = max(spec["safeBottom"] - 30, 32)
        return (
            f'<div style="position:absolute;inset:0;pointer-events:none;z-index:4;">'
            f'<span style="position:absolute;top:{it}px;left:{ix}px;width:22px;height:22px;border-top:2px solid {mark};border-left:2px solid {mark};"></span>'
            f'<span style="position:absolute;top:{it}px;right:{ix}px;width:22px;height:22px;border-top:2px solid {mark};border-right:2px solid {mark};"></span>'
            f'<span style="position:absolute;bottom:{ib}px;left:{ix}px;width:22px;height:22px;border-bottom:2px solid {mark};border-left:2px solid {mark};"></span>'
            f'<span style="position:absolute;bottom:{ib}px;right:{ix}px;width:22px;height:22px;border-bottom:2px solid {accent_hex};border-right:2px solid {accent_hex};"></span>'
            f'<span style="position:absolute;top:50%;left:{ix - 4}px;font-family:\'JetBrains Mono\',monospace;font-size:18px;color:{mark};transform:translateY(-50%);">+</span>'
            f'<span style="position:absolute;top:50%;right:{ix - 4}px;font-family:\'JetBrains Mono\',monospace;font-size:18px;color:{accent_hex};transform:translateY(-50%);">+</span>'
            f"</div>"
        )
    if overlay == "vertical-ticker":
        return (
            f'<div style="position:absolute;top:50%;right:22px;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;'
            f"font-family:'JetBrains Mono',monospace;font-size:14px;letter-spacing:0.24em;text-transform:uppercase;color:{mark};"
            f'display:flex;align-items:center;gap:18px;pointer-events:none;z-index:6;">'
            f'<span>SOLICITA · LICITAÇÕES PÚBLICAS</span>'
            f'<span style="width:6px;height:6px;background-color:{accent_hex};display:inline-block;"></span>'
            f"<span>AGENTE SOL</span></div>"
        )
    if overlay == "split-rule":
        return (
            f'<div style="position:absolute;inset:0;pointer-events:none;z-index:3;">'
            f'<div style="position:absolute;top:{spec["safeTop"] + 68}px;bottom:{spec["safeBottom"] + 70}px;left:{spec["safeMarginX"] - 28}px;width:1.5px;background-color:{mark};"></div>'
            f'<span style="position:absolute;top:50%;left:{spec["safeMarginX"] - 33}px;width:11px;height:11px;background-color:{accent_hex};transform:translateY(-50%);"></span>'
            f'<div style="position:absolute;top:50%;right:0;width:46px;height:3px;background-color:{accent_hex};"></div></div>'
        )
    return ""


def build_slide_html(format_id: str, slide: dict[str, Any], slide_index: int, total_slides: int) -> str:
    spec = FORMATS[format_id]
    layout = slide.get("layout", "hero-impact")
    card_style = slide.get("cardStyle", "asymmetric-radius")
    is_photo_bleed = layout == "hero-photo-bleed"
    is_dark = is_photo_bleed or slide.get("surface") == "indigo"
    is_stories = format_id == "instagram-stories"
    is_li_sq = format_id == "linkedin-card"
    texture = slide.get("texture", "paper-grain")
    overlay = slide.get("overlay", "none")
    has_offset = overlay == "offset-frame"

    bg_color = "#29235C" if slide.get("surface") == "indigo" else ("#FFFFFF" if slide.get("surface") == "white" else "#F6F5F1")
    primary = "#FFFFFF" if is_dark else "#29235C"
    secondary = "rgba(246, 245, 241, 0.86)" if is_dark else "#4A4668"
    muted = "rgba(246, 245, 241, 0.68)" if is_dark else "#6C6982"
    hairline = "rgba(246, 245, 241, 0.22)" if is_dark else "rgba(41, 35, 92, 0.16)"
    accent = (
        ("#FB923C" if is_dark else "#EA580C")
        if slide.get("accent") == "burnt-orange"
        else ("#F6C177" if is_dark else "#D97706")
    )
    photo_filter = "saturate(0.86) contrast(1.02) brightness(0.98)" if slide.get("photoEditorialGrade", True) else "none"
    header_meta = f"{slide_index + 1:02d} / {total_slides:02d}" if (spec["isMultiSlide"] and total_slides > 1) else str(slide.get("headerMeta", ""))
    photo_uri = asset_to_data_uri(slide.get("photoUrl", ""))
    uid = f"s{slide_index}"

    # Background photo layers
    bg_layers = ""
    if is_photo_bleed:
        p_uri = photo_uri or asset_to_data_uri("/assets/photography/desk-wood-macbook.jpg")
        bg_layers += (
            f'<img src="{p_uri}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'
            f'filter:saturate(0.82) contrast(1.05) brightness(0.86);z-index:0;"/>'
            f'<div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(27,23,61,0.52) 0%, '
            f'rgba(27,23,61,0.28) 34%, rgba(27,23,61,0.86) 66%, rgba(27,23,61,0.97) 100%);z-index:1;"></div>'
        )
    elif photo_uri and slide.get("photoLayout") == "backdrop" and layout not in {"split-photo-top", "hero-split-asymmetric"}:
        veil = (
            "linear-gradient(115deg, rgba(41,35,92,0.93) 0%, rgba(41,35,92,0.82) 58%, rgba(41,35,92,0.62) 100%)"
            if is_dark
            else "linear-gradient(115deg, rgba(246,245,241,0.94) 0%, rgba(246,245,241,0.84) 60%, rgba(246,245,241,0.48) 100%)"
        )
        bg_layers += (
            f'<img src="{photo_uri}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:{photo_filter};z-index:0;"/>'
            f'<div style="position:absolute;inset:0;background:{veil};z-index:0;"></div>'
        )

    bg_layers += render_texture(texture, is_dark, uid)
    if slide.get("graphic") == "halftone":
        bg_layers += render_halftone(float(slide.get("halftoneOpacity", 0.1)), is_dark)
    elif slide.get("graphic") == "lowres":
        bg_layers += render_lowres(is_dark, accent)
    bg_layers += render_overlay(overlay, is_dark, accent, spec)

    # Data widget helper
    def render_widget() -> str:
        dw = slide.get("dataWidget", "none")
        if dw == "sol-finding":
            score = int(slide.get("solScore", 84))
            filled = round((score / 100) * 16)
            bars = []
            for i in range(16):
                c = accent if i == filled - 1 else (("#F6F5F1" if is_dark else "#29235C") if i < filled else ("rgba(246,245,241,0.16)" if is_dark else "rgba(41,35,92,0.12)"))
                bars.append(f'<span style="width:22px;height:14px;border-radius:3px;background-color:{c};display:inline-block;"></span>')
            inner = (
                f'<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;">'
                f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:22px;font-weight:600;color:{accent};letter-spacing:0.04em;">{html.escape(str(slide.get("solFindingLabel", "")))}</span>'
                f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:22px;font-weight:600;font-variant-numeric:tabular-nums;color:{primary};">SCORE SOL: {score}/100</span></div>'
                f'<div style="font-size:30px;line-height:1.42;font-weight:500;color:{primary};">{html.escape(str(slide.get("solFindingText", "")))}</div>'
                f'<div style="display:flex;gap:6px;align-items:center;margin-top:4px;">{"".join(bars)}</div>'
            )
            return render_editorial_card(card_style, is_dark, inner, featured=False, padding="30px 34px", uid=f"{uid}-sol")
        if dw == "checklist":
            rows = []
            for i, line in enumerate(slide.get("checklistItems", [])[:3]):
                rows.append(
                    f'<div style="display:grid;grid-template-columns:64px 1fr;gap:16px;padding:22px 0;border-bottom:2px solid {hairline};align-items:baseline;">'
                    f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:26px;font-weight:600;color:{accent};">0{i + 1}</span>'
                    f'<span style="font-size:32px;line-height:1.38;color:{primary};font-weight:500;">{html.escape(str(line))}</span></div>'
                )
            return f'<div style="display:flex;flex-direction:column;border-top:2px solid {hairline};">{"".join(rows)}</div>'
        return ""

    hl_html = render_editorial_headline(str(slide.get("headline", "")), accent)
    body_txt = str(slide.get("body", "") or "").strip()
    body_esc = html.escape(body_txt)
    badge_txt = str(slide.get("floatingBadge", "") or "").strip()

    # Main content by layout
    content_html = ""
    if layout == "hero-photo-bleed":
        fs = 104 if is_stories else (94 if is_li_sq else 106)
        content_html = (
            f'<div style="display:flex;flex-direction:column;justify-content:flex-end;gap:28px;flex:1;padding-bottom:38px;">'
            f'{f"<div>{render_floating_badge(badge_txt, True, accent, True)}</div>" if badge_txt else ""}'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{fs}px;line-height:1.01;letter-spacing:-0.03em;color:#FFFFFF;max-width:98%;">{hl_html}</h1>'
            f'{f"<p style=\'margin:0;font-size:32px;line-height:1.4;color:rgba(246,245,241,0.88);max-width:88%;\'>{body_esc}</p>" if body_txt else ""}'
            f"</div>"
        )
    elif layout == "hero-impact":
        fs = 106 if is_stories else (96 if is_li_sq else 112)
        content_html = (
            f'<div style="display:flex;flex-direction:column;justify-content:center;gap:32px;flex:1;padding-top:18px;padding-bottom:24px;">'
            f'{f"<div>{render_floating_badge(badge_txt, is_dark, accent, False)}</div>" if badge_txt else ""}'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{fs}px;line-height:1.01;letter-spacing:-0.032em;color:{primary};max-width:98%;">{hl_html}</h1>'
            f'{f"<p style=\'margin:0;font-size:32px;line-height:1.42;color:{secondary};max-width:88%;\'>{body_esc}</p>" if body_txt else ""}'
            f"</div>"
        )
    elif layout == "hero-split-asymmetric":
        ph = 520 if is_stories else (390 if is_li_sq else 445)
        fs = 86 if not is_li_sq else 76
        border_c = "1.5px solid rgba(246, 245, 241, 0.25)" if is_dark else "1.5px solid rgba(41, 35, 92, 0.22)"
        content_html = (
            f'<div style="display:flex;flex-direction:column;justify-content:space-between;gap:34px;flex:1;padding-top:32px;padding-bottom:20px;">'
            f'<div style="position:relative;height:{ph}px;">'
            f'<div style="position:absolute;top:18px;left:24px;right:0;bottom:0;border-radius:44px 12px 44px 12px;border:{border_c};pointer-events:none;"></div>'
            f'<div style="position:absolute;top:0;left:0;right:22px;bottom:18px;border-radius:44px 12px 44px 12px;overflow:hidden;background-color:#1E1947;box-shadow:0 22px 44px -22px rgba(41,35,92,0.34);">'
            f'<img src="{photo_uri}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;filter:{photo_filter};"/></div>'
            f'{f"<div style=\'position:absolute;bottom:-16px;right:34px;z-index:4;\'>{render_floating_badge(badge_txt, True, accent, True)}</div>" if badge_txt else ""}'
            f"</div>"
            f'<div style="display:flex;flex-direction:column;gap:18px;padding-top:14px;">'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{fs}px;line-height:1.04;letter-spacing:-0.026em;color:{primary};">{hl_html}</h1>'
            f'{f"<p style=\'margin:0;font-size:31px;line-height:1.44;color:{secondary};max-width:94%;\'>{body_esc}</p>" if body_txt else ""}'
            f"</div></div>"
        )
    elif layout == "split-photo-top":
        ph = 500 if is_stories else (390 if is_li_sq else 430)
        fs = 72 if is_stories else 68
        offset_div = (
            f'<div style="position:absolute;inset:16px -14px -14px 16px;border-radius:40px 10px 40px 10px;border:2px solid {accent};pointer-events:none;"></div>'
            if has_offset
            else ""
        )
        content_html = (
            f'<div style="display:flex;flex-direction:column;justify-content:space-between;gap:34px;flex:1;padding-top:32px;padding-bottom:24px;">'
            f'<div style="position:relative;flex:0 0 {ph}px;">{offset_div}'
            f'<div style="position:relative;width:100%;height:100%;border-radius:40px 10px 40px 10px;overflow:hidden;background-color:{"#1E1947" if is_dark else "#E7E4DC"};box-shadow:0 22px 44px -24px rgba(41,35,92,0.3);">'
            f'<img src="{photo_uri}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;filter:{photo_filter};"/></div>'
            f'{f"<div style=\'position:absolute;bottom:-18px;left:28px;z-index:4;\'>{render_floating_badge(badge_txt, True, accent, True)}</div>" if badge_txt else ""}'
            f"</div>"
            f'<div style="display:flex;flex-direction:column;gap:20px;padding-top:12px;">'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{fs}px;line-height:1.08;letter-spacing:-0.022em;color:{primary};">{hl_html}</h1>'
            f'{f"<p style=\'margin:0;font-size:33px;line-height:1.45;color:{secondary};\'>{body_esc}</p>" if body_txt else ""}'
            f"</div></div>"
        )
    elif layout == "split-two-column":
        left_inner = (
            f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:21px;font-weight:600;letter-spacing:0.08em;color:{muted};text-transform:uppercase;">{html.escape(str(slide.get("compareLeftLabel", "")))}</span>'
            f'<div style="font-family:\'Newsreader\',Georgia,serif;font-size:40px;line-height:1.14;color:{primary};opacity:0.92;">{html.escape(str(slide.get("compareLeftTitle", "")))}</div>'
            f'<p style="margin:0;font-size:28px;line-height:1.46;color:{secondary};">{html.escape(str(slide.get("compareLeftBody", "")))}</p>'
        )
        right_inner = (
            f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:21px;font-weight:700;letter-spacing:0.08em;color:{"#D97706" if is_dark else "#F6C177"};text-transform:uppercase;">{html.escape(str(slide.get("compareRightLabel", "")))}</span>'
            f'<div style="font-family:\'Newsreader\',Georgia,serif;font-size:40px;line-height:1.14;color:{"#29235C" if is_dark else "#FFFFFF"};">{html.escape(str(slide.get("compareRightTitle", "")))}</div>'
            f'<p style="margin:0;font-size:28px;line-height:1.46;color:{"#4A4668" if is_dark else "rgba(246,245,241,0.9)"};">{html.escape(str(slide.get("compareRightBody", "")))}</p>'
        )
        c1 = render_editorial_card(card_style, is_dark, left_inner, featured=False, mirror=False, padding="34px 32px", uid=f"{uid}-c1")
        c2 = render_editorial_card(card_style, is_dark, right_inner, featured=True, mirror=True, padding="34px 32px", uid=f"{uid}-c2")
        content_html = (
            f'<div style="display:flex;flex-direction:column;gap:38px;margin:auto 0;padding-top:22px;padding-bottom:22px;">'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{70 if is_stories else 66}px;line-height:1.09;letter-spacing:-0.022em;color:{primary};">{hl_html}</h1>'
            f'<div style="display:grid;grid-template-columns:{"1fr" if is_stories else "1fr 1fr"};gap:26px;align-items:stretch;">{c1}{c2}</div></div>'
        )
    elif layout == "data-matrix":
        items = (slide.get("matrixItems") or [])[:4]
        cards = []
        for idx, card in enumerate(items):
            span_full = (not is_stories) and len(items) == 3 and idx == 2
            num_c = "#F6C177" if (idx == 0 and not is_dark) else accent
            title_c = ("#29235C" if is_dark else "#FFFFFF") if idx == 0 else primary
            det_c = ("#4A4668" if is_dark else "rgba(246,245,241,0.88)") if idx == 0 else secondary
            inner = (
                f'<span style="font-family:\'JetBrains Mono\',monospace;font-size:23px;font-weight:600;color:{num_c};">{html.escape(str(card.get("num", f"0{idx+1}")))}</span>'
                f'<div style="font-family:\'Newsreader\',Georgia,serif;font-size:38px;line-height:1.13;font-weight:500;color:{title_c};">{html.escape(str(card.get("title", "")))}</div>'
                f'<p style="margin:0;font-size:27px;line-height:1.4;color:{det_c};">{html.escape(str(card.get("detail", "")))}</p>'
            )
            ch = render_editorial_card(card_style, is_dark, inner, featured=(idx == 0), mirror=(idx % 2 == 1), padding="28px 30px", uid=f"{uid}-m{idx}")
            cards.append(f'<div style="{"grid-column:1 / -1;" if span_full else ""}">{ch}</div>')
        content_html = (
            f'<div style="display:flex;flex-direction:column;gap:32px;margin:auto 0;padding-top:18px;padding-bottom:18px;">'
            f'<div><h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{68 if is_stories else 66}px;line-height:1.08;letter-spacing:-0.022em;color:{primary};">{hl_html}</h1>'
            f'{f"<p style=\'margin:14px 0 0;font-size:30px;line-height:1.42;color:{secondary};\'>{body_esc}</p>" if body_txt else ""}</div>'
            f'<div style="display:grid;grid-template-columns:{"1fr" if is_stories else "1fr 1fr"};gap:22px;">{"".join(cards)}</div></div>'
        )
    elif layout == "big-quote":
        fs = 88 if is_stories else (76 if len(str(slide.get("headline", ""))) > 105 else 90)
        attr = str(slide.get("quoteAttribution", "") or "").strip()
        content_html = (
            f'<div style="display:flex;flex-direction:column;gap:32px;margin:auto 0;padding-left:38px;border-left:5px solid {accent};">'
            f'<div style="font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{fs}px;line-height:1.05;letter-spacing:-0.026em;color:{primary};">{hl_html}</div>'
            f'{f"<p style=\'margin:0;font-size:33px;line-height:1.46;color:{secondary};max-width:94%;\'>{body_esc}</p>" if body_txt else ""}'
            f'{f"<div style=\'font-family:JetBrains Mono,monospace;font-size:23px;letter-spacing:0.07em;text-transform:uppercase;color:{accent};padding-top:6px;\'>— {html.escape(attr)}</div>" if attr else ""}'
            f"</div>"
        )
    elif layout == "sol-intelligence":
        if slide.get("dataWidget") == "metric":
            content_html = (
                f'<div style="display:flex;flex-direction:column;gap:36px;margin:auto 0;padding-top:22px;padding-bottom:22px;">'
                f'<div style="display:grid;grid-template-columns:{"1fr" if is_stories else ("360px 1fr" if is_li_sq else "330px 1fr")};gap:44px;align-items:center;">'
                f'<div style="border-right:{"none" if is_stories else f"2px solid {hairline}"};padding-right:{0 if is_stories else 36}px;">'
                f'<div style="font-family:\'Newsreader\',Georgia,serif;font-size:{122 if is_li_sq else 114}px;line-height:0.96;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;color:{primary};">{html.escape(str(slide.get("metricValue", "")))}</div>'
                f'<div style="margin-top:18px;font-size:24px;font-weight:600;line-height:1.3;color:{accent};">{html.escape(str(slide.get("metricUnit", "")))}</div></div>'
                f'<div style="display:flex;flex-direction:column;gap:22px;">'
                f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{60 if is_li_sq else 58}px;line-height:1.11;letter-spacing:-0.02em;color:{primary};">{hl_html}</h1>'
                f'{f"<p style=\'margin:0;font-size:31px;line-height:1.46;color:{secondary};\'>{body_esc}</p>" if body_txt else ""}</div></div></div>'
            )
        else:
            content_html = (
                f'<div style="display:flex;flex-direction:column;gap:36px;margin:auto 0;padding-top:22px;padding-bottom:22px;">'
                f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:{76 if is_stories else 72}px;line-height:1.09;letter-spacing:-0.022em;color:{primary};max-width:94%;">{hl_html}</h1>'
                f'{f"<p style=\'margin:0;font-size:34px;line-height:1.52;color:{secondary};max-width:94%;\'>{body_esc}</p>" if body_txt else ""}'
                f"{render_widget()}</div>"
            )
    else:
        content_html = (
            f'<div style="display:flex;flex-direction:column;gap:34px;padding-top:24px;padding-bottom:24px;margin:auto 0;">'
            f'<h1 style="margin:0;font-family:\'Newsreader\',Georgia,serif;font-weight:500;font-size:78px;line-height:1.11;letter-spacing:-0.022em;color:{primary};">{hl_html}</h1>'
            f'{f"<p style=\'margin:0;font-size:34px;line-height:1.54;color:{secondary};max-width:94%;\'>{body_esc}</p>" if body_txt else ""}'
            f"{render_widget()}</div>"
        )

    # Logo footer (LOG-02)
    logo_variant = slide.get("logoVariant", "none")
    footer_inner = ""
    if logo_variant == "symbol-center":
        src = asset_to_data_uri("/assets/brand/solicita_logo_white.png" if is_dark else "/assets/brand/solicita_logo.png")
        footer_inner = f'<img src="{src}" alt="Solicita" style="height:52px;width:52px;object-fit:contain;display:block;opacity:0.94;"/>'
    elif logo_variant == "wordmark-center":
        src = asset_to_data_uri("/assets/brand/solicita_logo2_white.png" if is_dark else "/assets/brand/solicita_logo2.png")
        footer_inner = f'<img src="{src}" alt="Solicita" style="height:{62 if is_li_sq else 58}px;width:auto;max-width:340px;object-fit:contain;display:block;"/>'

    pad_top = spec["safeTop"] + 28 if is_stories else spec["safeTop"]
    pad_bot = spec["safeBottom"] + 24 if is_stories else spec["safeBottom"] - 8
    header_border = f"3px solid {'#F6F5F1' if is_dark else '#29235C'}" if is_li_sq else f"1.5px solid {hairline}"

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Public+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet"/>
<style>
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; padding: 0; width: {spec["width"]}px; height: {spec["height"]}px; overflow: hidden; background: transparent; }}
</style>
</head>
<body>
<div data-artboard-root="true" style="width:{spec["width"]}px;height:{spec["height"]}px;position:relative;overflow:hidden;background-color:{"#1B173D" if is_photo_bleed else bg_color};color:{primary};font-family:'Public Sans',-apple-system,BlinkMacSystemFont,sans-serif;-webkit-font-smoothing:antialiased;">
  {bg_layers}
  <div style="position:relative;z-index:8;width:100%;height:100%;padding:{pad_top}px {spec["safeMarginX"]}px {pad_bot}px;display:flex;flex-direction:column;justify-content:space-between;">
    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:{header_border};">
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="width:10px;height:10px;border-radius:50%;background-color:{accent};display:inline-block;flex-shrink:0;"></span>
        <span style="font-size:23px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:{accent};">{html.escape(str(slide.get("eyebrow", "")))}</span>
      </div>
      <span style="font-family:'JetBrains Mono',monospace;font-size:23px;font-weight:500;font-variant-numeric:tabular-nums;color:{muted};">{html.escape(header_meta)}</span>
    </div>
    {content_html}
    <div style="display:flex;justify-content:center;align-items:center;min-height:{12 if logo_variant == 'none' else 66}px;padding-top:{0 if logo_variant == 'none' else 12}px;">
      {footer_inner}
    </div>
  </div>
</div>
</body>
</html>"""


def render_project_to_pngs(project: dict[str, Any], out_dir: Path | None = None) -> list[str]:
    fmt = project.get("format", "instagram-carousel")
    spec = FORMATS[fmt]
    slides = project.get("slides", [])
    slug = sanitize_slug(str(project.get("title", "solicita-peca")))
    target_dir = out_dir or (EXPORTS_DIR / slug)
    target_dir.mkdir(parents=True, exist_ok=True)

    rendered_paths: list[str] = []
    with tempfile.TemporaryDirectory(prefix="solicita-render-") as tmpdir:
        for idx, slide in enumerate(slides):
            html_file = Path(tmpdir) / f"slide-{idx + 1:02d}.html"
            html_file.write_text(build_slide_html(fmt, slide, idx, len(slides)), encoding="utf-8")
            png_path = target_dir / f"{idx + 1:02d}-{slug}.png"

            cmd = [
                CHROME_BIN,
                "--headless=new",
                "--no-sandbox",
                "--disable-gpu",
                "--disable-dev-shm-usage",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={spec['width']},{spec['height']}",
                "--virtual-time-budget=8000",
                f"--screenshot={png_path}",
                f"file://{html_file}",
            ]
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
            if res.returncode != 0 or not png_path.exists():
                raise RuntimeError(f"Falha ao renderizar slide {idx + 1}: {res.stderr[:300]}")
            rendered_paths.append(str(png_path))

    return rendered_paths
