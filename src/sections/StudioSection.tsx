import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  FileText,
  Grid,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { SocialMockupFrame } from '../components/studio/SocialMockupFrame';
import {
  createBlankSlide,
  evaluateSlideCompliance,
  PHOTO_LIBRARY,
  STUDIO_FORMATS,
  STUDIO_PRESETS,
} from '../data/studioPresets';
import type {
  AccentTone,
  BrandLogoVariant,
  CardSurfaceStyle,
  DataWidgetKind,
  GraphicOverlayStyle,
  GraphicStyle,
  MatrixCardItem,
  PhotoLayout,
  RenderRequestPayload,
  SlideLayoutVariant,
  StudioFormatId,
  StudioProject,
  StudioSlide,
  SurfaceTheme,
  TextureStyle,
  VerticalAlign,
} from '../types/studio';
import { buildProjectFromBriefing } from '../utils/briefingParser';
import { buildContextualPhotoPrompt } from '../utils/photoPromptBuilder';

const SAMPLE_BRIEFING = `POST 01 — O que faz uma empresa estar preparada para vender ao governo?
Estar preparada para vender ao governo exige mais do que ter um bom produto ou serviço.
É preciso manter a documentação regularizada, conhecer a capacidade operacional da empresa, formar preços corretamente e acompanhar oportunidades compatíveis com o negócio.
Uma empresa preparada não apenas participa de licitações: ela sabe quando, onde e como competir.
#Licitações #VendasAoGoverno`;

function normalizeProject(raw: StudioProject): StudioProject {
  return {
    ...raw,
    slides: raw.slides.map((s) => createBlankSlide(s)),
  };
}

export function StudioSection() {
  const [project, setProject] = useState<StudioProject>(() => STUDIO_PRESETS[0].project);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'mockup' | 'clean'>('mockup');
  const [showSafeZones, setShowSafeZones] = useState(false);

  // Sincronização ao vivo com data/studio-project.json
  const [liveSyncReady, setLiveSyncReady] = useState(false);
  const [liveSyncNote, setLiveSyncNote] = useState<string>('Carregando pauta local...');
  const lastMtimeRef = useRef<number>(0);
  const skipNextPutRef = useRef<boolean>(true);
  const putTimerRef = useRef<number | null>(null);

  // Conversor / Diretor de Arte de Briefing Textual
  const [showBriefingBox, setShowBriefingBox] = useState(true);
  const [briefingText, setBriefingText] = useState(SAMPLE_BRIEFING);
  const [feedbackText, setFeedbackText] = useState('');
  const [variationCount, setVariationCount] = useState(0);
  const [isDirectingAi, setIsDirectingAi] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [briefingReason, setBriefingReason] = useState<string | null>(null);

  // Exportação Playwright
  const [exportingType, setExportingType] = useState<RenderRequestPayload['exportType'] | null>(null);
  const [exportStatus, setExportStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Controle de fotos inéditas e anti-repetição
  const [usedPhotos, setUsedPhotos] = useState<Array<{ url: string; postTitle: string; usedAt: string }>>([]);
  const [generatedPhotos, setGeneratedPhotos] = useState<Array<{ id: string; label: string; url: string }>>([]);
  const [isGeneratingPhoto, setIsGeneratingPhoto] = useState(false);
  const [photoGenNotice, setPhotoGenNotice] = useState<string | null>(null);
  const [showPhotoPrompt, setShowPhotoPrompt] = useState(false);

  // Modal JSON
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const photoUploadRef = useRef<HTMLInputElement | null>(null);

  // 1) Carrega data/studio-project.json ao iniciar e escuta atualizações externas (ex.: quando você manda feedback no chat)
  useEffect(() => {
    let cancelled = false;

    const pullLatest = async (isInitial: boolean) => {
      try {
        const res = await fetch('/api/studio-project');
        if (!res.ok) return;
        const data = (await res.json()) as {
          exists: boolean;
          mtimeMs: number;
          project: StudioProject | null;
        };
        if (cancelled) return;
        setLiveSyncReady(true);

        if (data.exists && data.project && data.mtimeMs > lastMtimeRef.current) {
          lastMtimeRef.current = data.mtimeMs;
          skipNextPutRef.current = true;
          setProject(normalizeProject(data.project));
          if (isInitial) {
            setActiveSlideIndex(0);
            setLiveSyncNote('Sincronizado com data/studio-project.json');
          } else {
            setLiveSyncNote('Atualizado ao vivo via data/studio-project.json');
          }
        } else if (isInitial) {
          setLiveSyncNote('Sincronizado com data/studio-project.json');
        }
      } catch {
        if (!cancelled && isInitial) {
          setLiveSyncReady(false);
          setLiveSyncNote('Modo estático (sem API local)');
        }
      }
    };

    pullLatest(true);
    fetch('/api/render-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setAiConfigured(Boolean(d.aiArtDirectorConfigured));
      })
      .catch(() => {});
    fetch('/api/used-photos')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) {
          setUsedPhotos(d.usedPhotos ?? []);
          setGeneratedPhotos(d.generatedPhotos ?? []);
        }
      })
      .catch(() => {});
    const interval = window.setInterval(() => pullLatest(false), 1400);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  // 2) Salva edições feitas manualmente no Estúdio de volta para data/studio-project.json
  useEffect(() => {
    if (skipNextPutRef.current) {
      skipNextPutRef.current = false;
      return;
    }
    if (!liveSyncReady) return;

    if (putTimerRef.current) {
      window.clearTimeout(putTimerRef.current);
    }

    putTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/studio-project', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(project),
        });
        if (res.ok) {
          const saved = (await res.json()) as { mtimeMs: number };
          lastMtimeRef.current = saved.mtimeMs;
          setLiveSyncNote('Salvo em data/studio-project.json');
        }
      } catch {
        // ignore
      }
    }, 400);
  }, [project, liveSyncReady]);

  const safeIndex = Math.min(activeSlideIndex, Math.max(project.slides.length - 1, 0));
  const currentSlide = project.slides[safeIndex] ?? project.slides[0];
  const formatSpec = STUDIO_FORMATS[project.format];

  // Verifica se a fotografia da lâmina atual está repetida em outra lâmina ou já foi usada em outro post
  const currentPhotoUrl = currentSlide.photoLayout !== 'none' ? currentSlide.photoUrl : '';
  const isDuplicateInCarousel = Boolean(
    currentPhotoUrl &&
      project.slides.some((s, idx) => idx !== safeIndex && s.photoLayout !== 'none' && s.photoUrl === currentPhotoUrl)
  );
  const usedInOtherPost = currentPhotoUrl
    ? usedPhotos.find((u) => u.url === currentPhotoUrl && u.postTitle !== project.title)
    : undefined;

  const baseCompliance = evaluateSlideCompliance(currentSlide, project.format);
  const complianceChecks = [
    ...baseCompliance,
    ...(currentPhotoUrl
      ? [
          {
            id: 'photo-uniqueness',
            label: 'Exclusividade fotográfica (FOT-04)',
            status: isDuplicateInCarousel || usedInOtherPost ? ('warn' as const) : ('ok' as const),
            detail: isDuplicateInCarousel
              ? 'Foto repetida em outra lâmina deste carrossel — gere uma nova foto contextual.'
              : usedInOtherPost
                ? `Foto já utilizada em "${usedInOtherPost.postTitle}" — gere uma imagem inédita para esta peça.`
                : 'Fotografia exclusiva para esta lâmina (sem repetição registrada).',
          },
        ]
      : []),
  ];

  const contextualPhotoPrompt = buildContextualPhotoPrompt(currentSlide);

  const handleGenerateContextualPhoto = async () => {
    setIsGeneratingPhoto(true);
    setPhotoGenNotice(null);
    try {
      const res = await fetch('/api/generate-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: contextualPhotoPrompt,
          slug: `${project.title}-s${safeIndex + 1}`,
        }),
      });
      const data = (await res.json()) as { generated?: boolean; url?: string; error?: string; details?: string };
      if (!res.ok || !data.url) {
        setShowPhotoPrompt(true);
        setPhotoGenNotice(
          data.error ||
            data.details ||
            'Prompt contextual pronto abaixo: copie ou peça no chat para gerar a imagem inédita.'
        );
        return;
      }

      updateSlide({
        photoUrl: data.url,
        photoLayout: currentSlide.photoLayout === 'none' ? 'framed' : currentSlide.photoLayout,
      });
      setPhotoGenNotice(`Nova foto inédita gerada e aplicada: ${data.url}`);
      // Atualiza galeria de fotos geradas
      fetch('/api/used-photos')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) {
            setUsedPhotos(d.usedPhotos ?? []);
            setGeneratedPhotos(d.generatedPhotos ?? []);
          }
        })
        .catch(() => {});
    } catch {
      setShowPhotoPrompt(true);
      setPhotoGenNotice('Prompt contextual gerado abaixo para criação da imagem inédita.');
    } finally {
      setIsGeneratingPhoto(false);
    }
  };

  const updateSlide = (patch: Partial<StudioSlide>) => {
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((s, idx) => (idx === safeIndex ? { ...s, ...patch } : s)),
    }));
  };

  const handleFormatChange = (nextFormat: StudioFormatId) => {
    const nextSpec = STUDIO_FORMATS[nextFormat];
    setProject((prev) => {
      let nextSlides = prev.slides;
      if (!nextSpec.isMultiSlide && prev.slides.length > 1) {
        nextSlides = [prev.slides[safeIndex] ?? prev.slides[0]];
      }
      return { ...prev, format: nextFormat, slides: nextSlides };
    });
    setActiveSlideIndex(0);
  };

  const handleApplyPreset = (presetId: string) => {
    const found = STUDIO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setProject(normalizeProject(JSON.parse(JSON.stringify(found.project)) as StudioProject));
    setActiveSlideIndex(0);
    setExportStatus(null);
  };

  const handleGenerateFromBriefing = async (
    forcedFormat?: StudioFormatId,
    nextVariation?: number,
    refinementFeedback?: string
  ) => {
    if (!briefingText.trim()) return;

    // Se GEMINI_API_KEY estiver configurada no ambiente local, usa o Diretor de Arte IA real
    if (aiConfigured) {
      setIsDirectingAi(true);
      setBriefingReason(null);
      try {
        const res = await fetch('/api/art-direct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            briefing: briefingText,
            forcedFormat,
            feedback: refinementFeedback,
            currentProject: refinementFeedback ? project : undefined,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { project: StudioProject };
          setProject(normalizeProject(data.project));
          setActiveSlideIndex(0);
          setBriefingReason(
            data.project.artDirectionNote ||
              'Nova direção de arte gerada via Gemini IA respeitando todas as diretrizes da Solicita.'
          );
          if (refinementFeedback) setFeedbackText('');
          setIsDirectingAi(false);
          return;
        }
      } catch {
        // Fallback para motor semântico local abaixo
      } finally {
        setIsDirectingAi(false);
      }
    }

    const vIdx = nextVariation ?? 0;
    const result = buildProjectFromBriefing(briefingText, forcedFormat, vIdx);
    setProject(normalizeProject(result.project));
    setActiveSlideIndex(0);
    setBriefingReason(
      `${result.directionSummary} — ${
        forcedFormat
          ? `Formato: ${STUDIO_FORMATS[forcedFormat].label}.`
          : `Sugerido: ${STUDIO_FORMATS[result.recommendedFormat].label}.`
      } ${result.reason}`
    );
    setExportStatus(null);
  };

  const handleAddSlide = () => {
    const newSlide = createBlankSlide({
      layout: 'data-matrix',
      surface: 'alabaster',
      graphic: 'none',
      logoVariant: 'none',
      cardStyle: 'asymmetric-radius',
      eyebrow: 'CONTINUAÇÃO · SOLICITA',
      headline: 'Nova lâmina editorial com *clareza operacional*.',
      body: 'Desenvolva um único argumento central por lâmina para manter ritmo de leitura no carrossel.',
    });
    setProject((prev) => ({ ...prev, slides: [...prev.slides, newSlide] }));
    setActiveSlideIndex(project.slides.length);
  };

  const handleDuplicateSlide = () => {
    const copy: StudioSlide = {
      ...currentSlide,
      id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      checklistItems: [...currentSlide.checklistItems] as [string, string, string],
    };
    setProject((prev) => {
      const next = [...prev.slides];
      next.splice(safeIndex + 1, 0, copy);
      return { ...prev, slides: next };
    });
    setActiveSlideIndex(safeIndex + 1);
  };

  const handleDeleteSlide = () => {
    if (project.slides.length <= 1) return;
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.filter((_, idx) => idx !== safeIndex),
    }));
    setActiveSlideIndex(Math.max(0, safeIndex - 1));
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    const target = safeIndex + direction;
    if (target < 0 || target >= project.slides.length) return;
    setProject((prev) => {
      const next = [...prev.slides];
      const [moved] = next.splice(safeIndex, 1);
      next.splice(target, 0, moved);
      return { ...prev, slides: next };
    });
    setActiveSlideIndex(target);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      updateSlide({
        photoUrl: dataUrl,
        photoLayout: currentSlide.photoLayout === 'none' ? 'framed' : currentSlide.photoLayout,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportMedia = async (exportType: RenderRequestPayload['exportType']) => {
    setExportingType(exportType);
    setExportStatus(null);

    try {
      const body: RenderRequestPayload = {
        format: project.format,
        exportType,
        filenameBase: project.title || 'solicita-midia',
        slides: project.slides,
        activeSlideIndex: safeIndex,
      };

      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        let message = `Erro HTTP ${res.status}`;
        try {
          const errJson = await res.json();
          message = errJson.details || errJson.error || message;
        } catch {
          // ignore
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      const savedPath = res.headers.get('X-Solicita-Saved-Path');
      const disposition = res.headers.get('Content-Disposition') ?? '';
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] ?? `solicita-export.${exportType}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportStatus({
        kind: 'ok',
        text: savedPath
          ? `Arquivo "${filename}" gerado em resolução nativa (${formatSpec.width}×${formatSpec.height}px) e salvo em ${savedPath}.`
          : `Arquivo "${filename}" baixado em resolução nativa (${formatSpec.width}×${formatSpec.height}px).`,
      });
    } catch (error) {
      setExportStatus({
        kind: 'err',
        text: `Não foi possível renderizar: ${error instanceof Error ? error.message : String(error)}. Certifique-se de rodar localmente via "npm run dev".`,
      });
    } finally {
      setExportingType(null);
    }
  };

  const openJsonModal = () => {
    setJsonDraft(JSON.stringify(project, null, 2));
    setJsonError(null);
    setShowJsonModal(true);
  };

  const applyJsonDraft = () => {
    try {
      const parsed = JSON.parse(jsonDraft) as Partial<StudioProject>;
      if (!parsed.format || !STUDIO_FORMATS[parsed.format]) {
        throw new Error('Campo "format" inválido.');
      }
      if (!Array.isArray(parsed.slides) || parsed.slides.length === 0) {
        throw new Error('O JSON precisa conter ao menos 1 item no array "slides".');
      }
      setProject(
        normalizeProject({
          title: parsed.title || 'pauta-importada-solicita',
          format: parsed.format,
          caption: parsed.caption || '',
          slides: parsed.slides,
        })
      );
      setActiveSlideIndex(0);
      setShowJsonModal(false);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'JSON inválido');
    }
  };

  return (
    <div className="studio-root">
      {/* Cabeçalho do Estúdio */}
      <div className="studio-hero-bar">
        <div>
          <div className="section-eyebrow" style={{ marginBottom: 4 }}>
            ESTÚDIO DE PRODUÇÃO · PLAYWRIGHT CHROMIUM 1:1 · LIVE SYNC
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', lineHeight: 1.15 }}>
            Gerador de Mídias &amp; Mockups — Solicita / SOL
          </h1>
          <p style={{ marginTop: 4, fontSize: '0.88rem', color: 'var(--color-ink-secondary)' }}>
            Envie briefings e feedbacks pelo chat (atualiza ao vivo via <code>data/studio-project.json</code>) ou
            cole um texto abaixo para testar variações de formato e baixar os arquivos finais.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.74rem',
              padding: '6px 10px',
              borderRadius: 999,
              backgroundColor: 'var(--color-white)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--color-ink-secondary)',
            }}
          >
            <RefreshCw size={12} style={{ color: liveSyncReady ? 'var(--status-approved-text)' : 'var(--color-ink-muted)' }} />
            <span>{liveSyncNote}</span>
          </span>

          <button
            type="button"
            className={`btn ${showBriefingBox ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowBriefingBox((v) => !v)}
          >
            <Wand2 size={14} />
            <span>{showBriefingBox ? 'Ocultar Briefing Rápido' : 'Colar Briefing Textual'}</span>
          </button>

          <button type="button" className="btn btn-subtle" onClick={openJsonModal}>
            <FileCode2 size={15} />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Conversor rápido de Briefing Textual -> Peça/Carrossel */}
      {showBriefingBox && (
        <div className="studio-panel" style={{ borderLeft: '4px solid var(--color-amber)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div className="studio-panel-title" style={{ marginBottom: 0 }}>
              <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 6 }} />
              Transformar Briefing Textual em Rascunho Estruturado
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>
              Cole o texto bruto (título, corpo e #hashtags) — o sistema avalia se vira Carrossel ou Peça Única
            </span>
          </div>

          <textarea
            className="studio-textarea"
            rows={5}
            value={briefingText}
            onChange={(e) => setBriefingText(e.target.value)}
            placeholder="Cole seu briefing aqui (ex.: POST 02 — Título...)"
          />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={isDirectingAi}
              onClick={() => {
                setVariationCount(0);
                handleGenerateFromBriefing(undefined, 0);
              }}
            >
              {isDirectingAi ? <Loader2 size={14} className="spin" /> : <Wand2 size={14} />}
              <span>{aiConfigured ? 'Criar Direção de Arte com IA' : 'Criar Direção de Arte (Auto)'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isDirectingAi}
              onClick={() => {
                const nextV = variationCount + 1;
                setVariationCount(nextV);
                handleGenerateFromBriefing(project.format, nextV);
              }}
            >
              <RefreshCw size={13} />
              <span>Repensar Composição (Outra Direção)</span>
            </button>
            <button type="button" className="btn btn-subtle" disabled={isDirectingAi} onClick={() => handleGenerateFromBriefing('instagram-carousel', variationCount)}>
              <span>Carrossel 4:5</span>
            </button>
            <button type="button" className="btn btn-subtle" disabled={isDirectingAi} onClick={() => handleGenerateFromBriefing('instagram-feed', variationCount)}>
              <span>Feed 4:5</span>
            </button>
            <button type="button" className="btn btn-subtle" disabled={isDirectingAi} onClick={() => handleGenerateFromBriefing('linkedin-card', variationCount)}>
              <span>LinkedIn 1:1</span>
            </button>
            <button type="button" className="btn btn-subtle" disabled={isDirectingAi} onClick={() => handleGenerateFromBriefing('instagram-stories', variationCount)}>
              <span>Stories 9:16</span>
            </button>
          </div>

          {aiConfigured ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
              <input
                type="text"
                className="studio-input"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Dê feedback para a IA refazer (ex.: 'Troque a lâmina 2 para comparativo e deixe a capa clara')..."
              />
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isDirectingAi || !feedbackText.trim()}
                onClick={() => handleGenerateFromBriefing(project.format, variationCount, feedbackText)}
              >
                <span>Aplicar Feedback</span>
              </button>
            </div>
          ) : (
            <div style={{ fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>
              <strong>Dica:</strong> O motor local já escolhe entre 6 layouts distintos (Capa, Comparativo 2 Colunas, Grade 2×2, Foto Superior, Manifesto e Ficha SOL) e varia toda a direção ao clicar em <em>Repensar Composição</em>. Para direção generativa ilimitada direto no navegador, adicione <code>GEMINI_API_KEY</code> ao ambiente — ou envie o briefing/feedback no chat que eu atualizo ao vivo via <code>data/studio-project.json</code>.
            </div>
          )}

          {briefingReason && (
            <div className="studio-export-feedback ok">
              <CheckCircle2 size={14} />
              <span>{briefingReason}</span>
            </div>
          )}
        </div>
      )}

      {/* Presets prontos */}
      <div className="studio-presets-bar">
        <span className="studio-bar-label">Modelos base:</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {STUDIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-chip"
              onClick={() => handleApplyPreset(preset.id)}
            >
              <span className="preset-chip-badge">{preset.badge}</span>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Área Principal: Controles à Esquerda + Palco Mockup/Exportação à Direita */}
      <div className="studio-grid">
        {/* COLUNA ESQUERDA: INPUTS */}
        <div className="studio-editor-col">
          {/* 1. Formato e Nome da Peça */}
          <div className="studio-panel">
            <div className="studio-panel-title">1. Formato &amp; Identificação</div>
            <div className="studio-format-pills">
              {(Object.keys(STUDIO_FORMATS) as StudioFormatId[]).map((fid) => {
                const f = STUDIO_FORMATS[fid];
                return (
                  <button
                    key={fid}
                    type="button"
                    className={`studio-format-btn ${project.format === fid ? 'active' : ''}`}
                    onClick={() => handleFormatChange(fid)}
                  >
                    <strong>{f.shortLabel}</strong>
                    <span className="tabular-nums">
                      {f.width}×{f.height}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="studio-field" style={{ marginTop: 12 }}>
              <label htmlFor="studio-title">Nome base dos arquivos exportados</label>
              <input
                id="studio-title"
                type="text"
                className="studio-input"
                value={project.title}
                onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                placeholder="ex: post-01-empresa-preparada-vender-governo"
              />
            </div>
          </div>

          {/* Gerenciador de Lâminas (para Carrossel e LinkedIn PDF) */}
          {formatSpec.isMultiSlide && (
            <div className="studio-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="studio-panel-title" style={{ marginBottom: 0 }}>
                  <Layers size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
                  Lâminas do Carrossel ({project.slides.length})
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn btn-subtle" style={{ height: 30, padding: '0 8px' }} onClick={() => handleMoveSlide(-1)} disabled={safeIndex === 0} title="Mover para esquerda">
                    <ArrowLeft size={13} />
                  </button>
                  <button type="button" className="btn btn-subtle" style={{ height: 30, padding: '0 8px' }} onClick={() => handleMoveSlide(1)} disabled={safeIndex === project.slides.length - 1} title="Mover para direita">
                    <ArrowRight size={13} />
                  </button>
                  <button type="button" className="btn btn-subtle" style={{ height: 30, padding: '0 8px' }} onClick={handleDuplicateSlide} title="Duplicar lâmina">
                    <Copy size={13} />
                  </button>
                  <button type="button" className="btn btn-danger-ghost" style={{ height: 30, padding: '0 8px' }} onClick={handleDeleteSlide} disabled={project.slides.length <= 1} title="Remover lâmina">
                    <Trash2 size={13} />
                  </button>
                  <button type="button" className="btn btn-primary" style={{ height: 30, padding: '0 10px', fontSize: '0.75rem' }} onClick={handleAddSlide}>
                    <Plus size={13} />
                    <span>Nova</span>
                  </button>
                </div>
              </div>

              <div className="slide-tabs-row">
                {project.slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`slide-tab-btn ${idx === safeIndex ? 'active' : ''}`}
                    onClick={() => setActiveSlideIndex(idx)}
                  >
                    <span className="tabular-nums">0{idx + 1}</span>
                    <span className="slide-tab-preview">{s.eyebrow.split('·')[0].trim() || 'Lâmina'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Conteúdo Editorial */}
          <div className="studio-panel">
            <div className="studio-panel-title">
              2. Conteúdo Editorial {formatSpec.isMultiSlide ? `(Lâmina ${safeIndex + 1}/${project.slides.length})` : ''}
            </div>

            <div className="studio-fields-2">
              <div className="studio-field">
                <label htmlFor="field-eyebrow">Categoria (Eyebrow)</label>
                <input
                  id="field-eyebrow"
                  type="text"
                  className="studio-input"
                  value={currentSlide.eyebrow}
                  onChange={(e) => updateSlide({ eyebrow: e.target.value })}
                />
              </div>

              <div className="studio-field">
                <label htmlFor="field-meta">
                  {formatSpec.isMultiSlide ? 'Contador (automático no carrossel)' : 'Metadado Direito'}
                </label>
                <input
                  id="field-meta"
                  type="text"
                  className="studio-input"
                  value={
                    formatSpec.isMultiSlide
                      ? `${String(safeIndex + 1).padStart(2, '0')} / ${String(project.slides.length).padStart(2, '0')}`
                      : currentSlide.headerMeta
                  }
                  disabled={formatSpec.isMultiSlide}
                  onChange={(e) => updateSlide({ headerMeta: e.target.value })}
                />
              </div>
            </div>

            <div className="studio-field">
              <label htmlFor="field-headline">
                Título Principal (Newsreader) —{' '}
                <span style={{ fontWeight: 400, color: 'var(--color-ink-muted)' }}>
                  use *termo* para itálico editorial
                </span>
              </label>
              <textarea
                id="field-headline"
                className="studio-textarea"
                rows={2}
                value={currentSlide.headline}
                onChange={(e) => updateSlide({ headline: e.target.value })}
              />
            </div>

            <div className="studio-field">
              <label htmlFor="field-body">Corpo / Apoio (em Capas de Impacto, deixe vazio ou curto)</label>
              <textarea
                id="field-body"
                className="studio-textarea"
                rows={2}
                value={currentSlide.body}
                onChange={(e) => updateSlide({ body: e.target.value })}
              />
            </div>

            {(currentSlide.layout === 'hero-photo-bleed' ||
              currentSlide.layout === 'hero-impact' ||
              currentSlide.layout === 'hero-split-asymmetric' ||
              currentSlide.layout === 'split-photo-top') && (
              <div className="studio-field">
                <label htmlFor="field-floating-badge">Selo / Badge Flutuante (sobreposto à capa ou foto)</label>
                <input
                  id="field-floating-badge"
                  type="text"
                  className="studio-input"
                  value={currentSlide.floatingBadge ?? ''}
                  onChange={(e) => updateSlide({ floatingBadge: e.target.value })}
                  placeholder="Ex.: 4 PILARES PRÁTICOS (deixe vazio para ocultar)"
                />
              </div>
            )}

            {currentSlide.layout === 'split-two-column' && (
              <div className="studio-subbox" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="studio-panel-title" style={{ marginBottom: 0 }}>
                  Colunas do Comparativo (Esquerda vs. Direita)
                </div>
                <div className="studio-fields-2">
                  <div className="studio-field">
                    <label>Rótulo Esquerdo</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={currentSlide.compareLeftLabel}
                      onChange={(e) => updateSlide({ compareLeftLabel: e.target.value })}
                    />
                  </div>
                  <div className="studio-field">
                    <label>Rótulo Direito (Destaque)</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={currentSlide.compareRightLabel}
                      onChange={(e) => updateSlide({ compareRightLabel: e.target.value })}
                    />
                  </div>
                </div>
                <div className="studio-fields-2">
                  <div className="studio-field">
                    <label>Título Esquerdo</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={currentSlide.compareLeftTitle}
                      onChange={(e) => updateSlide({ compareLeftTitle: e.target.value })}
                    />
                  </div>
                  <div className="studio-field">
                    <label>Título Direito</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={currentSlide.compareRightTitle}
                      onChange={(e) => updateSlide({ compareRightTitle: e.target.value })}
                    />
                  </div>
                </div>
                <div className="studio-fields-2">
                  <div className="studio-field">
                    <label>Texto Esquerdo</label>
                    <textarea
                      className="studio-textarea"
                      rows={2}
                      value={currentSlide.compareLeftBody}
                      onChange={(e) => updateSlide({ compareLeftBody: e.target.value })}
                    />
                  </div>
                  <div className="studio-field">
                    <label>Texto Direito</label>
                    <textarea
                      className="studio-textarea"
                      rows={2}
                      value={currentSlide.compareRightBody}
                      onChange={(e) => updateSlide({ compareRightBody: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {currentSlide.layout === 'data-matrix' && (
              <div className="studio-subbox" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="studio-panel-title" style={{ marginBottom: 0 }}>
                  Cartões da Grade Modular 2×2 (4 Pilares)
                </div>
                {(currentSlide.matrixItems ?? []).slice(0, 4).map((card, idx) => (
                  <div key={idx} className="studio-fields-2">
                    <div className="studio-field">
                      <label>Card {card.num} — Título</label>
                      <input
                        type="text"
                        className="studio-input"
                        value={card.title}
                        onChange={(e) => {
                          const next: MatrixCardItem[] = [...(currentSlide.matrixItems ?? [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          updateSlide({ matrixItems: next });
                        }}
                      />
                    </div>
                    <div className="studio-field">
                      <label>Card {card.num} — Explicação</label>
                      <input
                        type="text"
                        className="studio-input"
                        value={card.detail}
                        onChange={(e) => {
                          const next: MatrixCardItem[] = [...(currentSlide.matrixItems ?? [])];
                          next[idx] = { ...next[idx], detail: e.target.value };
                          updateSlide({ matrixItems: next });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentSlide.layout === 'big-quote' && (
              <div className="studio-field">
                <label>Assinatura / Atribuição do Manifesto</label>
                <input
                  type="text"
                  className="studio-input"
                  value={currentSlide.quoteAttribution}
                  onChange={(e) => updateSlide({ quoteAttribution: e.target.value })}
                />
              </div>
            )}

            {/* Módulo Opcional de Dados / SOL */}
            <div className="studio-field">
              <label>Bloco Estruturado de Dado / SOL</label>
              <div className="studio-segmented-row">
                {(
                  [
                    { id: 'none', label: 'Nenhum' },
                    { id: 'sol-finding', label: 'Achado SOL' },
                    { id: 'metric', label: 'Dado Monumental' },
                    { id: 'checklist', label: 'Checklist (3)' },
                  ] as Array<{ id: DataWidgetKind; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`studio-seg-btn ${currentSlide.dataWidget === opt.id ? 'active' : ''}`}
                    onClick={() => updateSlide({ dataWidget: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {currentSlide.dataWidget === 'sol-finding' && (
              <div className="studio-subbox">
                <div className="studio-fields-2">
                  <div className="studio-field">
                    <label>Referência do Achado</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={currentSlide.solFindingLabel}
                      onChange={(e) => updateSlide({ solFindingLabel: e.target.value })}
                    />
                  </div>
                  <div className="studio-field">
                    <label>Score SOL ({currentSlide.solScore}/100)</label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={currentSlide.solScore}
                      onChange={(e) => updateSlide({ solScore: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="studio-field">
                  <label>Descrição do Achado Crítico</label>
                  <textarea
                    className="studio-textarea"
                    rows={2}
                    value={currentSlide.solFindingText}
                    onChange={(e) => updateSlide({ solFindingText: e.target.value })}
                  />
                </div>
              </div>
            )}

            {currentSlide.dataWidget === 'metric' && (
              <div className="studio-subbox studio-fields-2">
                <div className="studio-field">
                  <label>Número / Destaque</label>
                  <input
                    type="text"
                    className="studio-input"
                    value={currentSlide.metricValue}
                    onChange={(e) => updateSlide({ metricValue: e.target.value })}
                  />
                </div>
                <div className="studio-field">
                  <label>Unidade / Legenda</label>
                  <input
                    type="text"
                    className="studio-input"
                    value={currentSlide.metricUnit}
                    onChange={(e) => updateSlide({ metricUnit: e.target.value })}
                  />
                </div>
              </div>
            )}

            {currentSlide.dataWidget === 'checklist' && (
              <div className="studio-subbox" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {currentSlide.checklistItems.map((val, idx) => (
                  <div className="studio-field" key={idx}>
                    <label>Item 0{idx + 1}</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={val}
                      onChange={(e) => {
                        const next = [...currentSlide.checklistItems] as [string, string, string];
                        next[idx] = e.target.value;
                        updateSlide({ checklistItems: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {project.format === 'instagram-stories' && (
              <div className="studio-field">
                <label htmlFor="field-story-cta">Botão / Link Discreto (dentro da zona segura)</label>
                <input
                  id="field-story-cta"
                  type="text"
                  className="studio-input"
                  value={currentSlide.storyCtaLabel}
                  onChange={(e) => updateSlide({ storyCtaLabel: e.target.value })}
                  placeholder="Deixe vazio para ocultar"
                />
              </div>
            )}
          </div>

          {/* 3. Direção de Arte (Trilhos do Manual) */}
          <div className="studio-panel">
            <div className="studio-panel-title">3. Direção de Arte &amp; Arquitetura da Lâmina</div>

            <div className="studio-field">
              <label>Arquitetura de Layout (3 Capas de Impacto + 6 Miolos)</label>
              <div className="studio-segmented-row">
                {(
                  [
                    { id: 'hero-photo-bleed', label: 'Capa Foto Full-Bleed' },
                    { id: 'hero-impact', label: 'Capa Título Gigante' },
                    { id: 'hero-split-asymmetric', label: 'Capa Assimétrica' },
                    { id: 'split-two-column', label: 'Comparativo 2 Col.' },
                    { id: 'data-matrix', label: 'Grade 2×2' },
                    { id: 'split-photo-top', label: 'Foto Superior' },
                    { id: 'big-quote', label: 'Manifesto / Quote' },
                    { id: 'sol-intelligence', label: 'Ficha SOL' },
                    { id: 'editorial-cover', label: 'Clássico' },
                  ] as Array<{ id: SlideLayoutVariant; label: string }>
                ).map((lay) => (
                  <button
                    key={lay.id}
                    type="button"
                    className={`studio-seg-btn ${(currentSlide.layout ?? 'hero-impact') === lay.id ? 'active' : ''}`}
                    onClick={() => updateSlide({ layout: lay.id })}
                  >
                    {lay.label}
                  </button>
                ))}
              </div>
            </div>

            {currentSlide.layout === 'editorial-cover' && (
              <div className="studio-field">
                <label>Posição Vertical do Bloco de Texto</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'top', label: 'Topo' },
                      { id: 'center', label: 'Centro' },
                      { id: 'bottom', label: 'Base' },
                    ] as Array<{ id: VerticalAlign; label: string }>
                  ).map((va) => (
                    <button
                      key={va.id}
                      type="button"
                      className={`studio-seg-btn ${(currentSlide.verticalAlign ?? 'center') === va.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ verticalAlign: va.id })}
                    >
                      {va.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="studio-fields-2">
              <div className="studio-field">
                <label>Assinatura na Base (Limpa &amp; Centralizada)</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'symbol-center', label: 'Só "S" Centralizado' },
                      { id: 'wordmark-center', label: 'Logo Completo Centralizado' },
                      { id: 'none', label: 'Limpo (sem logo)' },
                    ] as Array<{ id: BrandLogoVariant; label: string }>
                  ).map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      className={`studio-seg-btn ${(currentSlide.logoVariant ?? 'symbol-center') === lv.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ logoVariant: lv.id })}
                    >
                      {lv.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field">
                <label>Formato &amp; Acabamento dos Cards (Anti-IA)</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'asymmetric-radius', label: 'Cantos Assimétricos' },
                      { id: 'sculpted-trapezoid', label: 'Trapezóide Suave' },
                      { id: 'frosted-glass', label: 'Vidro Fosco (Glass)' },
                      { id: 'tonal-layered', label: 'Tonal Elevado' },
                    ] as Array<{ id: CardSurfaceStyle; label: string }>
                  ).map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      className={`studio-seg-btn ${(currentSlide.cardStyle ?? 'asymmetric-radius') === cs.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ cardStyle: cs.id })}
                    >
                      {cs.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="studio-fields-2">
              <div className="studio-field">
                <label>Superfície Base</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'alabaster', label: 'Alabaster', hex: '#F6F5F1' },
                      { id: 'white', label: 'White', hex: '#FFFFFF' },
                      { id: 'indigo', label: 'Indigo', hex: '#29235C' },
                    ] as Array<{ id: SurfaceTheme; label: string; hex: string }>
                  ).map((surf) => (
                    <button
                      key={surf.id}
                      type="button"
                      className={`studio-seg-btn ${currentSlide.surface === surf.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ surface: surf.id })}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 2,
                          backgroundColor: surf.hex,
                          border: '1px solid rgba(41,35,92,0.3)',
                          display: 'inline-block',
                        }}
                      />
                      <span>{surf.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field">
                <label>Acento Cirúrgico (máx. 2%)</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'amber', label: 'Amber', hex: '#D97706' },
                      { id: 'burnt-orange', label: 'Burnt Orange', hex: '#EA580C' },
                    ] as Array<{ id: AccentTone; label: string; hex: string }>
                  ).map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      className={`studio-seg-btn ${currentSlide.accent === acc.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ accent: acc.id })}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 2,
                          backgroundColor: acc.hex,
                          display: 'inline-block',
                        }}
                      />
                      <span>{acc.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="studio-field">
              <label>Grafismo Exclusivo (Halftone vs. Low-Res)</label>
              <div className="studio-segmented-row">
                {(
                  [
                    { id: 'none', label: 'Limpo (sem grafismo)' },
                    { id: 'halftone', label: 'Halftone (Solicita)' },
                    { id: 'lowres', label: 'Low-Res / Pixel (SOL)' },
                  ] as Array<{ id: GraphicStyle; label: string }>
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`studio-seg-btn ${currentSlide.graphic === g.id ? 'active' : ''}`}
                    onClick={() => updateSlide({ graphic: g.id })}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              {currentSlide.graphic === 'halftone' && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.76rem' }}>
                  <span style={{ color: 'var(--color-ink-muted)' }}>Opacidade travada na faixa ideal (6%–14%):</span>
                  <input
                    type="range"
                    min={0.06}
                    max={0.14}
                    step={0.01}
                    value={currentSlide.halftoneOpacity}
                    onChange={(e) => updateSlide({ halftoneOpacity: Number(e.target.value) })}
                  />
                  <strong className="tabular-nums">{Math.round(currentSlide.halftoneOpacity * 100)}%</strong>
                </div>
              )}
            </div>

            <div className="studio-fields-2">
              <div className="studio-field">
                <label>Textura Tátil (Anti-IA)</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'none', label: 'Lisa' },
                      { id: 'paper-grain', label: 'Grão Papel' },
                      { id: 'architectural-grid', label: 'Grade 60px' },
                      { id: 'diagonal-hatch', label: 'Hachura' },
                    ] as Array<{ id: TextureStyle; label: string }>
                  ).map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      className={`studio-seg-btn ${(currentSlide.texture ?? 'paper-grain') === tx.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ texture: tx.id })}
                    >
                      {tx.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field">
                <label>Sobreposição Gráfica Proprietária</label>
                <div className="studio-segmented-row">
                  {(
                    [
                      { id: 'none', label: 'Nenhuma' },
                      { id: 'monogram-watermark', label: 'Monograma S' },
                      { id: 'registration-marks', label: 'Registro +' },
                      { id: 'offset-frame', label: 'Moldura +14px' },
                      { id: 'vertical-ticker', label: 'Ticker Vertical' },
                      { id: 'split-rule', label: 'Eixo + Fio' },
                    ] as Array<{ id: GraphicOverlayStyle; label: string }>
                  ).map((ov) => (
                    <button
                      key={ov.id}
                      type="button"
                      className={`studio-seg-btn ${(currentSlide.overlay ?? 'none') === ov.id ? 'active' : ''}`}
                      onClick={() => updateSlide({ overlay: ov.id })}
                    >
                      {ov.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Banco Fotográfico + Geração Contextual Inédita (FOT-04) */}
            <div className="studio-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <label>Fotografia Contextual (Regra FOT-04: não repetir entre peças)</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ height: 28, padding: '0 10px', fontSize: '0.73rem' }}
                    disabled={isGeneratingPhoto}
                    onClick={handleGenerateContextualPhoto}
                  >
                    {isGeneratingPhoto ? <Loader2 size={12} className="spin" /> : <Sparkles size={12} />}
                    <span>Gerar Foto Inédita Contextual</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-subtle"
                    style={{ height: 28, padding: '0 9px', fontSize: '0.73rem' }}
                    onClick={() => setShowPhotoPrompt((v) => !v)}
                  >
                    <span>{showPhotoPrompt ? 'Ocultar Prompt' : 'Ver Prompt Contextual'}</span>
                  </button>
                  <input
                    ref={photoUploadRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handlePhotoUpload}
                  />
                  <button
                    type="button"
                    className="btn btn-subtle"
                    style={{ height: 28, padding: '0 9px', fontSize: '0.73rem' }}
                    onClick={() => photoUploadRef.current?.click()}
                  >
                    <Upload size={12} />
                    <span>Subir foto</span>
                  </button>
                </div>
              </div>

              {photoGenNotice && (
                <div
                  className={`studio-export-feedback ${photoGenNotice.startsWith('Nova foto') ? 'ok' : 'err'}`}
                  style={{ marginTop: 4 }}
                >
                  <span>{photoGenNotice}</span>
                </div>
              )}

              {showPhotoPrompt && (
                <div className="studio-subbox" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-indigo)' }}>
                      PROMPT FOTOGRÁFICO CONTEXTUAL (DNA SOLICITA)
                    </span>
                    <button
                      type="button"
                      className="btn btn-subtle"
                      style={{ height: 24, padding: '0 8px', fontSize: '0.7rem' }}
                      onClick={() => navigator.clipboard.writeText(contextualPhotoPrompt).catch(() => {})}
                    >
                      <Copy size={11} />
                      <span>Copiar Prompt</span>
                    </button>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      fontSize: '0.71rem',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--color-ink-secondary)',
                      lineHeight: 1.45,
                    }}
                  >
                    {contextualPhotoPrompt}
                  </pre>
                </div>
              )}

              <div className="studio-photo-picker">
                <button
                  type="button"
                  className={`photo-pick-tile ${!currentSlide.photoUrl || currentSlide.photoLayout === 'none' ? 'active' : ''}`}
                  onClick={() => updateSlide({ photoUrl: '', photoLayout: 'none' })}
                >
                  <div className="photo-pick-empty">Sem foto</div>
                  <span>Tipográfico</span>
                </button>

                {[...generatedPhotos, ...PHOTO_LIBRARY].map((photo) => {
                  const isSelected = currentSlide.photoUrl === photo.url && currentSlide.photoLayout !== 'none';
                  const alreadyUsed = usedPhotos.some((u) => u.url === photo.url && u.postTitle !== project.title);
                  const isGenerated = photo.url.includes('/generated/');
                  return (
                    <button
                      key={photo.url}
                      type="button"
                      className={`photo-pick-tile ${isSelected ? 'active' : ''}`}
                      onClick={() =>
                        updateSlide({
                          photoUrl: photo.url,
                          photoLayout:
                            currentSlide.photoLayout === 'none'
                              ? photo.id === 'clean-alabaster'
                                ? 'backdrop'
                                : 'framed'
                              : currentSlide.photoLayout,
                        })
                      }
                      title={alreadyUsed ? 'Atenção: foto já utilizada anteriormente' : photo.label}
                    >
                      <div style={{ position: 'relative' }}>
                        <img src={photo.url} alt={photo.label} />
                        {isGenerated && !alreadyUsed && (
                          <span
                            style={{
                              position: 'absolute',
                              top: 3,
                              left: 3,
                              backgroundColor: 'var(--status-approved-text)',
                              color: '#FFFFFF',
                              fontSize: '0.56rem',
                              padding: '1px 4px',
                              borderRadius: 3,
                              fontWeight: 700,
                            }}
                          >
                            INÉDITA
                          </span>
                        )}
                        {alreadyUsed && (
                          <span
                            style={{
                              position: 'absolute',
                              top: 3,
                              right: 3,
                              backgroundColor: 'rgba(181, 65, 6, 0.9)',
                              color: '#FFFFFF',
                              fontSize: '0.55rem',
                              padding: '1px 4px',
                              borderRadius: 3,
                              fontWeight: 700,
                            }}
                          >
                            JÁ USADA
                          </span>
                        )}
                      </div>
                      <span>{photo.label}</span>
                    </button>
                  );
                })}
              </div>

              {currentSlide.photoUrl && currentSlide.photoLayout !== 'none' && (
                <div className="studio-subbox" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div className="studio-segmented-row">
                    {(
                      [
                        { id: 'framed', label: 'Card Enquadrado' },
                        { id: 'backdrop', label: 'Fundo c/ Véu' },
                      ] as Array<{ id: PhotoLayout; label: string }>
                    ).map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        className={`studio-seg-btn ${currentSlide.photoLayout === pl.id ? 'active' : ''}`}
                        onClick={() => updateSlide({ photoLayout: pl.id })}
                      >
                        {pl.label}
                      </button>
                    ))}
                  </div>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={currentSlide.photoEditorialGrade}
                      onChange={(e) => updateSlide({ photoEditorialGrade: e.target.checked })}
                    />
                    <span>Tratamento editorial (-14% sat.)</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* 4. Legenda da Publicação (exibida no Mockup) */}
          <div className="studio-panel">
            <div className="studio-panel-title">4. Legenda da Publicação (Prévia no Mockup)</div>
            <textarea
              className="studio-textarea"
              rows={4}
              value={project.caption}
              onChange={(e) => setProject((p) => ({ ...p, caption: e.target.value }))}
              placeholder="Escreva a legenda que acompanhará o post no Instagram ou LinkedIn..."
            />
          </div>
        </div>

        {/* COLUNA DIREITA: PALCO STICKY DE MOCKUP + EXPORTAÇÃO + CONFORMIDADE */}
        <div className="studio-preview-col">
          <div className="studio-stage-card">
            <div className="studio-stage-toolbar">
              <div className="filter-group">
                <button
                  type="button"
                  className={`filter-pill ${viewMode === 'mockup' ? 'active' : ''}`}
                  onClick={() => setViewMode('mockup')}
                >
                  <Smartphone size={13} />
                  <span>Mockup da Rede</span>
                </button>
                <button
                  type="button"
                  className={`filter-pill ${viewMode === 'clean' ? 'active' : ''}`}
                  onClick={() => setViewMode('clean')}
                >
                  <Eye size={13} />
                  <span>Arte Pura</span>
                </button>
              </div>

              <button
                type="button"
                className={`btn ${showSafeZones ? 'btn-primary' : 'btn-subtle'}`}
                style={{ height: 32, padding: '0 10px', fontSize: '0.75rem' }}
                onClick={() => setShowSafeZones((v) => !v)}
              >
                <Grid size={13} />
                <span>{showSafeZones ? 'Ocultar Safe Zones' : 'Safe Zones'}</span>
              </button>
            </div>

            <div className="studio-stage-canvas">
              <SocialMockupFrame
                format={project.format}
                slides={project.slides}
                activeSlideIndex={safeIndex}
                caption={project.caption}
                showSafeZones={showSafeZones}
                viewMode={viewMode}
                onSelectSlide={setActiveSlideIndex}
              />
            </div>

            {/* Barra de Exportação Real (Playwright Headless) */}
            <div className="studio-export-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <div className="studio-panel-title" style={{ marginBottom: 0 }}>
                  Gerar Mídias Finais ({formatSpec.width} × {formatSpec.height}px)
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
                  Playwright Chromium · JPG 95% / PNG / PDF
                </span>
              </div>

              <div className="studio-export-actions">
                {formatSpec.isMultiSlide ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('zip-jpg')}
                    >
                      {exportingType === 'zip-jpg' ? <Loader2 size={14} className="spin" /> : <FileArchive size={14} />}
                      <span>Baixar Carrossel (.ZIP JPG)</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('pdf')}
                    >
                      {exportingType === 'pdf' ? <Loader2 size={14} className="spin" /> : <FileText size={14} />}
                      <span>Baixar PDF (LinkedIn)</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-subtle"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('zip-png')}
                    >
                      {exportingType === 'zip-png' ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
                      <span>ZIP (PNG)</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-subtle"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('jpg')}
                    >
                      {exportingType === 'jpg' ? <Loader2 size={14} className="spin" /> : <ImageIcon size={14} />}
                      <span>Só Lâmina {safeIndex + 1} (JPG)</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('jpg')}
                    >
                      {exportingType === 'jpg' ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
                      <span>Baixar JPG (Pronto p/ Postar)</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={exportingType !== null}
                      onClick={() => handleExportMedia('png')}
                    >
                      {exportingType === 'png' ? <Loader2 size={14} className="spin" /> : <ImageIcon size={14} />}
                      <span>Baixar PNG (Lossless)</span>
                    </button>
                  </>
                )}
              </div>

              {exportStatus && (
                <div className={`studio-export-feedback ${exportStatus.kind}`}>
                  {exportStatus.kind === 'ok' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  <span>{exportStatus.text}</span>
                </div>
              )}
            </div>
          </div>

          {/* Painel de Conformidade com o Manual */}
          <div className="studio-panel">
            <div className="studio-panel-title">Auditoria Automática do Manual Solicita / SOL</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {complianceChecks.map((chk) => (
                <div key={chk.id} className="compliance-row">
                  {chk.status === 'ok' ? (
                    <CheckCircle2 size={15} style={{ color: 'var(--status-approved-text)', flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertTriangle size={15} style={{ color: 'var(--color-burnt-orange)', flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-indigo)' }}>{chk.label}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-ink-secondary)' }}>{chk.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Importar / Exportar Pauta JSON */}
      {showJsonModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowJsonModal(false);
          }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 2 }}>PAUTA ESTRUTURADA EM JSON</div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                  Importar ou Copiar Pauta Completa
                </h2>
              </div>
              <button type="button" className="btn btn-subtle" onClick={() => setShowJsonModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.84rem', color: 'var(--color-ink-secondary)' }}>
                O Estúdio já sincroniza automaticamente com <code>data/studio-project.json</code>. Use este modal se
                quiser copiar ou colar uma pauta JSON manualmente.
              </p>
              <textarea
                className="studio-textarea"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', minHeight: 280 }}
                value={jsonDraft}
                onChange={(e) => setJsonDraft(e.target.value)}
              />
              {jsonError && (
                <p style={{ fontSize: '0.8rem', color: 'var(--status-adjust-text)', fontWeight: 600 }}>
                  {jsonError}
                </p>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigator.clipboard.writeText(jsonDraft).catch(() => {})}
              >
                <Copy size={14} />
                <span>Copiar JSON atual</span>
              </button>
              <button type="button" className="btn btn-primary" onClick={applyJsonDraft}>
                <CheckCircle2 size={14} />
                <span>Aplicar Pauta no Estúdio</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
