import { useState } from 'react';
import { ChevronLeft, ChevronRight, Grid } from 'lucide-react';
import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface SocialFormatsSectionProps {
  items: CatalogItemMeta[];
}

const CAROUSEL_SLIDES = [
  {
    num: '01 / 05',
    tag: 'CAPA · GUIA PRÁTICO',
    title: '5 cláusulas que mais desclassificam empresas em pregões eletrônicos.',
    body: 'Um guia objetivo com base na Lei 14.133/2021 para revisar antes de enviar sua proposta.',
    theme: 'dark' as const,
    footer: 'Arraste para ler o dossiê',
  },
  {
    num: '02 / 05',
    tag: 'DIAGNÓSTICO · HABILITAÇÃO',
    title: 'Atestado de capacidade técnica fora do percentual exigido.',
    body: 'Muitas empresas perdem por somar contratos incompatíveis ou ignorar a exigência de parcela de maior relevância.',
    theme: 'light' as const,
    footer: 'Lei 14.133 · Art. 67',
  },
  {
    num: '03 / 05',
    tag: 'EVIDÊNCIA · SOL DOSSIÊ 360°',
    title: 'Achado crítico mapeado com página e item exatos.',
    body: 'O SOL destaca automaticamente exigências restritivas e calcula a data-limite legal para impugnação.',
    theme: 'sol' as const,
    footer: 'sol.solicita.net',
  },
  {
    num: '04 / 05',
    tag: 'CHECKLIST OPERACIONAL',
    title: 'Verificação em 3 passos antes da sessão pública.',
    body: '1. Conferir validade das certidões. 2. Validar índice de liquidez. 3. Protocolar esclarecimento até 3 dias úteis antes.',
    theme: 'light' as const,
    footer: 'Método Solicita',
  },
  {
    num: '05 / 05',
    tag: 'ENCERRAMENTO SÓBRIO',
    title: 'Licitar com método reduz risco e protege sua margem.',
    body: 'Salve este guia para consultar na próxima análise de edital ou conheça o SOL em solicita.net.',
    theme: 'dark' as const,
    footer: 'solicita.net · SOL',
  },
];

export function SocialFormatsSection({ items }: SocialFormatsSectionProps) {
  const [showGuides, setShowGuides] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  if (items.length === 0) return null;

  const activeSlide = CAROUSEL_SLIDES[slideIdx];

  return (
    <section id="formatos-sociais" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 07 · ARQUITETURA DE PEÇAS</div>
          <h2 className="section-title">Formatos de Redes Sociais</h2>
          <p className="section-desc">
            Blueprints práticos de composição, margens de respiro e hierarquia de leitura para
            Instagram Feed (4:5), Carrossel Editorial, LinkedIn B2B e Stories (9:16).
          </p>
        </div>

        <button
          type="button"
          className={`btn ${showGuides ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowGuides((v) => !v)}
        >
          <Grid size={14} />
          <span>{showGuides ? 'Ocultar grade e área de respiro' : 'Mostrar grade e área de respiro'}</span>
        </button>
      </div>

      {items.map((meta) => {
        // FMT-01: Instagram Feed 4:5
        if (meta.id === 'fmt-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="format-stage">
                <div className="social-canvas-wrap">
                  <div className="social-canvas ratio-4-5" style={{ backgroundColor: '#F6F5F1', padding: '7.5%' }}>
                    {showGuides && (
                      <div
                        className="safe-zone-overlay"
                        style={{
                          border: '24px solid rgba(217, 119, 6, 0.13)',
                          boxShadow: 'inset 0 0 0 1px rgba(217, 119, 6, 0.55)',
                        }}
                      />
                    )}
                    <div
                      style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        zIndex: 2,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(41,35,92,0.16)', paddingBottom: 10 }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D97706' }}>
                          ANÁLISE DE EDITAL
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: '#6C6982' }}>
                          LEI 14.133/21
                        </span>
                      </div>

                      <div style={{ margin: 'auto 0' }}>
                        <div
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '1.58rem',
                            lineHeight: 1.14,
                            letterSpacing: '-0.02em',
                            color: '#29235C',
                          }}
                        >
                          O risco raramente está no preço do lance. Está na <em>cláusula ignorada</em> do anexo.
                        </div>
                        <p style={{ marginTop: 14, fontSize: '0.78rem', lineHeight: 1.5, color: '#4A4668' }}>
                          Com o Dossiê 360° do SOL, sua equipe recebe os achados críticos com indicação de página e prazo legal antes de precificar.
                        </p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid rgba(41,35,92,0.16)' }}>
                        <img
                          src="/assets/brand/solicita_logo2.png"
                          alt="Solicita"
                          style={{ height: 18, objectFit: 'contain', display: 'block' }}
                        />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: '#4A4668' }}>
                          SOL · SOLICITA.NET
                        </span>
                      </div>
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
                    Prévia escalada 4:5 (1080 × 1350px)
                  </span>
                </div>

                <div className="format-specs-panel">
                  <div className="spec-grid">
                    <div className="spec-box">
                      <div className="spec-box-label">Dimensão / Proporção</div>
                      <div className="spec-box-value tabular-nums">1080 × 1350px (4:5)</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Margem de Respiro</div>
                      <div className="spec-box-value tabular-nums">80px em todos os lados</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Área Livre Mínima</div>
                      <div className="spec-box-value tabular-nums">≥ 35% sem texto</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Teto de Palavras</div>
                      <div className="spec-box-value tabular-nums">30–45 palavras</div>
                    </div>
                  </div>

                  <div className="specimen-box white">
                    <div className="specimen-label">HIERARQUIA DE LEITURA (3 NÍVEIS)</div>
                    <ol className="hierarchy-steps">
                      <li>
                        <span className="step-num">01</span>
                        <span><strong>Eyebrow técnico</strong> (Public Sans 16px, caixa alta, Amber ou Slate) situa o tema em 1 segundo.</span>
                      </li>
                      <li>
                        <span className="step-num">02</span>
                        <span><strong>Tese central</strong> (Newsreader 52–58px) carrega o argumento principal com 1 destaque em itálico.</span>
                      </li>
                      <li>
                        <span className="step-num">03</span>
                        <span><strong>Apoio prático + Rodapé institucional</strong> (Public Sans 22px + assinatura discreta `Solicita · SOL`).</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        // FMT-02: Carrossel Editorial
        if (meta.id === 'fmt-02') {
          const isDark = activeSlide.theme === 'dark';
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="format-stage">
                <div className="social-canvas-wrap">
                  <div
                    className="social-canvas ratio-4-5"
                    style={{
                      backgroundColor: isDark ? '#29235C' : '#F6F5F1',
                      color: isDark ? '#F6F5F1' : '#29235C',
                      padding: '7.5%',
                    }}
                  >
                    {showGuides && (
                      <div
                        className="safe-zone-overlay"
                        style={{
                          border: '24px solid rgba(217, 119, 6, 0.14)',
                          boxShadow: 'inset 0 0 0 1px rgba(217, 119, 6, 0.55)',
                        }}
                      />
                    )}

                    <div
                      style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        zIndex: 2,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderBottom: isDark ? '1px solid rgba(246,245,241,0.18)' : '1px solid rgba(41,35,92,0.16)',
                          paddingBottom: 10,
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.6rem',
                            fontWeight: 700,
                            letterSpacing: '0.09em',
                            color: isDark ? '#F6C177' : '#D97706',
                          }}
                        >
                          {activeSlide.tag}
                        </span>
                        <span
                          className="tabular-nums"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.62rem',
                            opacity: 0.78,
                          }}
                        >
                          {activeSlide.num}
                        </span>
                      </div>

                      <div style={{ margin: 'auto 0' }}>
                        <div
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '1.46rem',
                            lineHeight: 1.16,
                            color: isDark ? '#FFFFFF' : '#29235C',
                          }}
                        >
                          {activeSlide.title}
                        </div>

                        {activeSlide.theme === 'sol' && (
                          <div
                            style={{
                              marginTop: 14,
                              backgroundColor: '#FFFFFF',
                              border: '1px solid var(--border-medium)',
                              borderLeft: '3px solid #EA580C',
                              borderRadius: 4,
                              padding: '10px 12px',
                              fontSize: '0.72rem',
                            }}
                          >
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: '#EA580C', fontWeight: 600 }}>
                              ACHADO CRÍTICO · PÁG. 19 · ITEM 8.2.4
                            </div>
                            <div style={{ marginTop: 4, color: '#29235C', fontWeight: 500 }}>
                              Prazo de impugnação: até 18/12 às 18h00 (3 dias úteis).
                            </div>
                          </div>
                        )}

                        <p
                          style={{
                            marginTop: 14,
                            fontSize: '0.77rem',
                            lineHeight: 1.52,
                            color: isDark ? 'rgba(246,245,241,0.84)' : '#4A4668',
                          }}
                        >
                          {activeSlide.body}
                        </p>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: 10,
                          borderTop: isDark ? '1px solid rgba(246,245,241,0.18)' : '1px solid rgba(41,35,92,0.16)',
                          fontSize: '0.66rem',
                          opacity: 0.82,
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{activeSlide.footer}</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>→</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ height: 32, padding: '0 10px' }}
                      onClick={() => setSlideIdx((i) => (i > 0 ? i - 1 : CAROUSEL_SLIDES.length - 1))}
                      aria-label="Lâmina anterior"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                      Lâmina {slideIdx + 1} de {CAROUSEL_SLIDES.length}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ height: 32, padding: '0 10px' }}
                      onClick={() => setSlideIdx((i) => (i < CAROUSEL_SLIDES.length - 1 ? i + 1 : 0))}
                      aria-label="Próxima lâmina"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="format-specs-panel">
                  <div className="spec-grid">
                    <div className="spec-box">
                      <div className="spec-box-label">Extensão Ideal</div>
                      <div className="spec-box-value">5 a 8 lâminas (4:5)</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Ritmo de Fundo</div>
                      <div className="spec-box-value">Dark Capa → Claro Miolo → Dark Fim</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Fio Condutor</div>
                      <div className="spec-box-value">Cabeçalho + contador fixo</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Densidade por Lâmina</div>
                      <div className="spec-box-value">1 ideia central (máx. 55 palavras)</div>
                    </div>
                  </div>

                  <div className="specimen-box white">
                    <div className="specimen-label">ARCO NARRATIVO EDITORIAL</div>
                    <ol className="hierarchy-steps">
                      <li>
                        <span className="step-num">L1</span>
                        <span><strong>Capa em Midnight Indigo ou Foto Sóbria:</strong> promessa clara, técnica e sem sensacionalismo.</span>
                      </li>
                      <li>
                        <span className="step-num">L2–L4</span>
                        <span><strong>Desenvolvimento em Warm Alabaster:</strong> diagnóstico prático, referência à Lei 14.133 e recorte limpo do SOL.</span>
                      </li>
                      <li>
                        <span className="step-num">L5</span>
                        <span><strong>Fechamento institucional:</strong> síntese de valor + convite discreto para salvar ou conhecer `solicita.net`.</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        // FMT-03: LinkedIn Institucional
        if (meta.id === 'fmt-03') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="format-stage">
                <div className="social-canvas-wrap">
                  <div className="social-canvas ratio-1-1" style={{ backgroundColor: '#FFFFFF', padding: '7%' }}>
                    {showGuides && (
                      <div
                        className="safe-zone-overlay"
                        style={{
                          border: '22px solid rgba(41, 35, 92, 0.08)',
                          boxShadow: 'inset 0 0 0 1px rgba(41, 35, 92, 0.35)',
                        }}
                      />
                    )}
                    <div
                      style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        zIndex: 2,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#29235C' }}>
                          RELATÓRIO DE MERCADO · SOLICITA
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: '#D97706' }}>
                          B2B · LICITAÇÕES
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1.25fr',
                          gap: 14,
                          padding: '16px 0',
                          borderTop: '2px solid #29235C',
                          borderBottom: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ borderRight: '1px solid var(--border-subtle)', paddingRight: 12 }}>
                          <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: '2.35rem', lineHeight: 1, color: '#29235C' }}>
                            3 dias
                          </div>
                          <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#EA580C', marginTop: 6 }}>
                            úteis antes da abertura
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', lineHeight: 1.2, color: '#29235C' }}>
                            Janela legal para impugnar cláusulas restritivas no edital.
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#4A4668', marginTop: 6 }}>
                            O SOL monitora automaticamente cada prazo crítico após o upload do edital.
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: '#4A4668' }}>
                        <img
                          src="/assets/brand/solicita_logo2.png"
                          alt="Solicita"
                          style={{ height: 17, objectFit: 'contain', display: 'block' }}
                        />
                        <strong style={{ color: '#29235C' }}>Lei 14.133 · Art. 164</strong>
                      </div>
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
                    Card LinkedIn 1:1 (1200 × 1200px) · Também aplicável em PDF 4:5
                  </span>
                </div>

                <div className="format-specs-panel">
                  <div className="spec-grid">
                    <div className="spec-box">
                      <div className="spec-box-label">Formatos Prioritários</div>
                      <div className="spec-box-value">1200×1200px ou PDF 4:5</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Estética Alvo</div>
                      <div className="spec-box-value">Ficha de inteligência executiva</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Margem Externa</div>
                      <div className="spec-box-value tabular-nums">84px (grade 12 colunas)</div>
                    </div>
                    <div className="spec-box">
                      <div className="spec-box-label">Foco de Conteúdo</div>
                      <div className="spec-box-value">Dado + Base Legal + Ação</div>
                    </div>
                  </div>

                  <div className="specimen-box white">
                    <div className="specimen-label">COMPOSIÇÃO PARA TOMADORES DE DECISÃO B2B</div>
                    <ol className="hierarchy-steps">
                      <li>
                        <span className="step-num">01</span>
                        <span><strong>Fio estrutural superior de 2px</strong> em Midnight Indigo evocando relatórios de consultoria financeira.</span>
                      </li>
                      <li>
                        <span className="step-num">02</span>
                        <span><strong>Dado monumental em coluna separada</strong> (números tabulares em Newsreader) acompanhado da leitura executiva.</span>
                      </li>
                      <li>
                        <span className="step-num">03</span>
                        <span><strong>Fonte normativa explícita</strong> no rodapé (ex.: artigo da Lei 14.133 ou acórdão TCU) para máxima credibilidade.</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        // FMT-04: Stories 9:16
        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div className="format-stage">
              <div className="social-canvas-wrap">
                <div className="social-canvas ratio-9-16" style={{ backgroundColor: '#F6F5F1' }}>
                  {showGuides && (
                    <div className="safe-zone-overlay" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div
                        style={{
                          height: '13%',
                          backgroundColor: 'rgba(234, 88, 12, 0.14)',
                          borderBottom: '1px dashed rgba(234, 88, 12, 0.7)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.58rem',
                          color: '#B54106',
                        }}
                      >
                        ZONA UI TOPO · 250px LIVRES
                      </div>
                      <div
                        style={{
                          height: '17.7%',
                          backgroundColor: 'rgba(234, 88, 12, 0.14)',
                          borderTop: '1px dashed rgba(234, 88, 12, 0.7)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.58rem',
                          color: '#B54106',
                        }}
                      >
                        ZONA UI BASE · 340px LIVRES
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      height: '100%',
                      padding: '22% 9% 25%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', color: '#D97706' }}>
                        RADAR SEMANAL · SOLICITA
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.35rem',
                          lineHeight: 1.15,
                          color: '#29235C',
                          marginTop: 8,
                        }}
                      >
                        Novo edital publicado? Cheque os prazos antes da planilha de custos.
                      </div>
                    </div>

                    <div
                      style={{
                        borderRadius: 6,
                        overflow: 'hidden',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <img
                        src="/assets/photography/desk-wood-macbook.jpg"
                        alt="Prévia de mesa executiva no Story"
                        style={{ width: '100%', height: 92, objectFit: 'cover', display: 'block' }}
                      />
                      <div style={{ padding: '10px 12px', fontSize: '0.68rem', color: '#4A4668' }}>
                        <strong style={{ color: '#29235C', display: 'block', marginBottom: 2 }}>
                          Dossiê 360° no SOL
                        </strong>
                        Análise completa do edital com achados críticos em minutos.
                      </div>
                    </div>

                    <div
                      style={{
                        alignSelf: 'flex-start',
                        padding: '6px 11px',
                        borderRadius: 4,
                        backgroundColor: '#29235C',
                        color: '#FFFFFF',
                        fontSize: '0.62rem',
                        fontWeight: 600,
                        letterSpacing: '0.04em',
                      }}
                    >
                      solicita.net ↗
                    </div>
                  </div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
                  Prévia Vertical 9:16 (1080 × 1920px)
                </span>
              </div>

              <div className="format-specs-panel">
                <div className="spec-grid">
                  <div className="spec-box">
                    <div className="spec-box-label">Canvas Total</div>
                    <div className="spec-box-value tabular-nums">1080 × 1920px (9:16)</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Janela Central Segura</div>
                    <div className="spec-box-value tabular-nums">920 × 1330px</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Reserva Topo / Base</div>
                    <div className="spec-box-value tabular-nums">250px topo · 340px base</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Teto de Texto</div>
                    <div className="spec-box-value tabular-nums">Máx. 25 palavras/tela</div>
                  </div>
                </div>

                <div className="specimen-box white">
                  <div className="specimen-label">BOAS PRÁTICAS DE STORIES INSTITUCIONAIS</div>
                  <ol className="hierarchy-steps">
                    <li>
                      <span className="step-num">01</span>
                      <span><strong>Zero interferência com UI nativa:</strong> avatar e barra superior ocupam 250px; barra de resposta ocupa 340px.</span>
                    </li>
                    <li>
                      <span className="step-num">02</span>
                      <span><strong>Bloco fotográfico enquadrado:</strong> usar fotos sóbrias em janela limpa (como acima) ou fundo Alabaster limpo.</span>
                    </li>
                    <li>
                      <span className="step-num">03</span>
                      <span><strong>Link nativo discreto:</strong> posicionar o adesivo de link sempre acima da linha dos 340px inferiores, alinhado à margem de 80px.</span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </CatalogCard>
        );
      })}
    </section>
  );
}
