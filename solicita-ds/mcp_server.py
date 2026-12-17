#!/usr/bin/env python3
"""
Servidor MCP local (stdio, JSON-RPC 2.0, zero dependências externas) para o
Sistema Visual & Estúdio de Mídias Sociais da Solicita / SOL.

Expõe ferramentas e recursos para consultar o design system compilado em JSON,
validar projetos contra as 24 diretrizes, gerar prompts fotográficos no DNA
Solicita, auditar exclusividade de fotos (FOT-04) e salvar/renderizar peças.
"""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

from compile_design_system import OUT_FILE, REPO_DIR, compile_design_system
from renderer import render_project_to_pngs
from validator import build_contextual_photo_prompt, validate_project

STUDIO_PROJECT_FILE = REPO_DIR / "data" / "studio-project.json"
USED_PHOTOS_FILE = REPO_DIR / "data" / "used-photos.json"


def load_ds() -> dict[str, Any]:
    if not OUT_FILE.exists():
        return compile_design_system()
    return json.loads(OUT_FILE.read_text(encoding="utf-8"))


TOOLS = [
    {
        "name": "get_design_system",
        "description": "Retorna o contexto estruturado completo (ou uma seção específica) do Sistema Visual Solicita / SOL em JSON canônico.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "section": {
                    "type": "string",
                    "description": "Seção desejada ou 'all' para o JSON completo.",
                    "enum": [
                        "all",
                        "summary",
                        "meta",
                        "brand",
                        "colors",
                        "typography",
                        "graphicsTexturesOverlays",
                        "cardStyles",
                        "layouts",
                        "photography",
                        "formats",
                        "catalogGuidelines",
                        "studioProjectSchema",
                    ],
                }
            },
        },
    },
    {
        "name": "get_layout_spec",
        "description": "Retorna a especificação completa de uma ou todas as 9 arquiteturas de layout (3 Capas de Impacto + 6 Miolos), com campos, tipografia e regras.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "layout": {
                    "type": "string",
                    "description": "ID opcional do layout (ex.: hero-photo-bleed, split-two-column, data-matrix, big-quote).",
                }
            },
        },
    },
    {
        "name": "validate_project",
        "description": "Audita um objeto JSON StudioProject contra todas as regras do manual Solicita (LOG-02, COL-03, TYP-03, GRF, FOT-04, MOD-01..05, FMT-01..04).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project": {"type": "object", "description": "Objeto StudioProject completo com title, format, caption e slides."},
                "checkFot04Registry": {"type": "boolean", "description": "Verifica se as fotos já constam em data/used-photos.json (padrão: true)."},
            },
            "required": ["project"],
        },
    },
    {
        "name": "build_photo_prompt",
        "description": "Gera um prompt fotográfico inédito e contextual no DNA estético Solicita (FOT-04) a partir do conteúdo de uma lâmina.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "eyebrow": {"type": "string"},
                "headline": {"type": "string"},
                "body": {"type": "string"},
            },
            "required": ["headline"],
        },
    },
    {
        "name": "check_used_photos",
        "description": "Lista todas as fotografias já utilizadas em data/used-photos.json e as fotos inéditas em public/assets/photography/generated/ para garantir exclusividade (FOT-04).",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "save_and_render_project",
        "description": "Valida, grava o StudioProject em data/studio-project.json e opcionalmente renderiza cada lâmina em PNG pixel-perfect (1080x1350, 1200x1200 ou 1080x1920) em exports/.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project": {"type": "object", "description": "Objeto StudioProject válido."},
                "renderImages": {"type": "boolean", "description": "Renderizar PNGs em resolução nativa via Chrome headless (padrão: true)."},
                "registerPhotos": {"type": "boolean", "description": "Registrar fotos usadas em data/used-photos.json conforme FOT-04 (padrão: true)."},
            },
            "required": ["project"],
        },
    },
    {
        "name": "refresh_design_system",
        "description": "Opcionalmente executa git pull no repositório solicita-socialmedia e recompila o JSON canônico solicita-design-system.json.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "gitPull": {"type": "boolean", "description": "Executar git pull --ff-only antes de recompilar (padrão: false)."}
            },
        },
    },
]

RESOURCES = [
    {
        "uri": "solicita://design-system.json",
        "name": "Solicita Design System (JSON Canônico Completo)",
        "description": "Todas as 24 diretrizes, tokens de cor, tipografia, 9 layouts, 4 cards, texturas, overlays, fotografia DNA e schema StudioProject.",
        "mimeType": "application/json",
    },
    {
        "uri": "solicita://used-photos.json",
        "name": "Registro Anti-Repetição de Fotografias (FOT-04)",
        "description": "Lista oficial de fotografias já usadas em peças anteriores.",
        "mimeType": "application/json",
    },
    {
        "uri": "solicita://studio-project.json",
        "name": "Projeto Ativo do Estúdio Solicita",
        "description": "Último StudioProject salvo em data/studio-project.json.",
        "mimeType": "application/json",
    },
]


def register_used_photos(project: dict[str, Any]) -> list[str]:
    urls = [
        s.get("photoUrl")
        for s in project.get("slides", [])
        if s.get("photoUrl") and s.get("photoLayout") != "none" and str(s.get("photoUrl")).startswith("/assets/")
    ]
    if not urls:
        return []
    reg = {"usedPhotos": []}
    if USED_PHOTOS_FILE.exists():
        try:
            reg = json.loads(USED_PHOTOS_FILE.read_text(encoding="utf-8"))
        except Exception:
            reg = {"usedPhotos": []}
    now = datetime.now(timezone.utc).isoformat()
    title = str(project.get("title", "solicita-post"))
    added: list[str] = []
    for u in urls:
        if not any(item.get("url") == u and item.get("postTitle") == title for item in reg["usedPhotos"]):
            reg["usedPhotos"].append({"url": u, "postTitle": title, "usedAt": now})
            added.append(u)
    USED_PHOTOS_FILE.parent.mkdir(parents=True, exist_ok=True)
    USED_PHOTOS_FILE.write_text(json.dumps(reg, ensure_ascii=False, indent=2), encoding="utf-8")
    return added


def handle_tool_call(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "get_design_system":
        ds = load_ds()
        sec = args.get("section", "summary")
        if sec == "all":
            return ds
        if sec == "summary":
            return {
                "schemaVersion": ds["schemaVersion"],
                "compiledAt": ds["compiledAt"],
                "sourceRepository": ds["sourceRepository"],
                "meta": ds["meta"],
                "brand": ds["brand"]["placementRule_LOG02"],
                "colorProportion": ds["colors"]["proportionRule_COL03"],
                "surfaces": list(ds["colors"]["surfaceTokens"].keys()),
                "accents": list(ds["colors"]["accentTokens"].keys()),
                "layouts": [a["id"] for a in ds["layouts"]["architectures"]],
                "cardStyles": list(ds["cardStyles"]["variants"].keys()),
                "formats": {k: f"{v['width']}x{v['height']} (max {v['recommendedMaxWords']}w)" for k, v in ds["formats"].items()},
                "guidelinesCount": len(ds["catalogGuidelines"]),
                "usedPhotosCount": len(ds["photography"]["liveAudit"]["usedUrls"]),
            }
        if sec in ds:
            return {sec: ds[sec]}
        return {"error": f"Seção desconhecida: {sec}"}

    if name == "get_layout_spec":
        ds = load_ds()
        target = args.get("layout")
        archs = ds["layouts"]["architectures"]
        if not target:
            return ds["layouts"]
        for a in archs:
            if a["id"] == target:
                return {"coverRule": ds["layouts"]["coverRule"], "layout": a}
        return {"error": f"Layout '{target}' não encontrado.", "available": [a["id"] for a in archs]}

    if name == "validate_project":
        project = args.get("project", {})
        check_reg = args.get("checkFot04Registry", True)
        return validate_project(project, check_fot04_registry=bool(check_reg))

    if name == "build_photo_prompt":
        prompt = build_contextual_photo_prompt(
            str(args.get("eyebrow", "")),
            str(args.get("headline", "")),
            str(args.get("body", "")),
        )
        return {"prompt": prompt}

    if name == "check_used_photos":
        ds = compile_design_system()
        return ds["photography"]["liveAudit"]

    if name == "save_and_render_project":
        project = args.get("project", {})
        report = validate_project(project, check_fot04_registry=False)
        STUDIO_PROJECT_FILE.parent.mkdir(parents=True, exist_ok=True)
        STUDIO_PROJECT_FILE.write_text(json.dumps(project, ensure_ascii=False, indent=2), encoding="utf-8")

        rendered: list[str] = []
        if args.get("renderImages", True):
            rendered = render_project_to_pngs(project)

        registered: list[str] = []
        if args.get("registerPhotos", True):
            registered = register_used_photos(project)
            compile_design_system()

        return {
            "savedProjectFile": str(STUDIO_PROJECT_FILE),
            "validation": report,
            "renderedImages": rendered,
            "registeredPhotos": registered,
        }

    if name == "refresh_design_system":
        pull_output = None
        if args.get("gitPull", False):
            res = subprocess.run(
                ["git", "-C", str(REPO_DIR), "pull", "--ff-only"],
                capture_output=True,
                text=True,
                timeout=30,
            )
            pull_output = {"returncode": res.returncode, "stdout": res.stdout.strip(), "stderr": res.stderr.strip()}
        ds = compile_design_system()
        return {
            "status": "refreshed",
            "gitPull": pull_output,
            "compiledAt": ds["compiledAt"],
            "commit": ds["sourceRepository"]["commit"],
            "outputFile": str(OUT_FILE),
            "guidelinesCount": len(ds["catalogGuidelines"]),
        }

    raise ValueError(f"Ferramenta desconhecida: {name}")


def handle_resource_read(uri: str) -> str:
    if uri == "solicita://design-system.json":
        return json.dumps(load_ds(), ensure_ascii=False, indent=2)
    if uri == "solicita://used-photos.json":
        return USED_PHOTOS_FILE.read_text(encoding="utf-8") if USED_PHOTOS_FILE.exists() else '{"usedPhotos":[]}'
    if uri == "solicita://studio-project.json":
        return STUDIO_PROJECT_FILE.read_text(encoding="utf-8") if STUDIO_PROJECT_FILE.exists() else "{}"
    raise ValueError(f"Recurso desconhecido: {uri}")


def write_response(payload: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main() -> None:
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError as err:
            write_response({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": f"JSON inválido: {err}"}})
            continue

        req_id = req.get("id")
        method = req.get("method", "")
        params = req.get("params") or {}

        # Notifications do not expect responses
        if req_id is None:
            continue

        try:
            if method == "initialize":
                proto = params.get("protocolVersion") or "2024-11-05"
                result = {
                    "protocolVersion": proto,
                    "capabilities": {"tools": {}, "resources": {}},
                    "serverInfo": {"name": "solicita-design-system", "version": "1.0.0"},
                }
            elif method == "ping":
                result = {}
            elif method == "tools/list":
                result = {"tools": TOOLS}
            elif method == "tools/call":
                tool_name = params.get("name", "")
                tool_args = params.get("arguments") or {}
                out = handle_tool_call(tool_name, tool_args)
                result = {"content": [{"type": "text", "text": json.dumps(out, ensure_ascii=False, indent=2)}]}
            elif method == "resources/list":
                result = {"resources": RESOURCES}
            elif method == "resources/read":
                uri = params.get("uri", "")
                text = handle_resource_read(uri)
                result = {"contents": [{"uri": uri, "mimeType": "application/json", "text": text}]}
            else:
                write_response(
                    {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Método não suportado: {method}"}}
                )
                continue

            write_response({"jsonrpc": "2.0", "id": req_id, "result": result})
        except Exception as exc:
            write_response(
                {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32000, "message": str(exc)}}
            )


if __name__ == "__main__":
    main()
