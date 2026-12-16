import { useState } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface TypographySectionProps {
  items: CatalogItemMeta[];
}

export function TypographySection({ items }: TypographySectionProps) {
  const [specimenTheme, setSpecimenTheme] = useState<'light' | 'dark'>('light');
  const [sampleHeadline, setSampleHeadline] = useState(
    'Antes do lance, a margem se ganha na leitura do edital.'
  );

  if (items.length === 0) return null;

  return (
    <section id="tipografia" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 03 · SISTEMA TIPOGRÁFICO</div>
          <h2 className="section-title">Tipografia Editorial + Funcional</h2>
          <p className="section-desc">
            Combinação deliberada entre <strong>Newsreader</strong> (serifa editorial de alto contraste e
            autoridade jornalística) e <strong>Public Sans</strong> (clareza operacional para dados, normas e
            interface do SOL).
          </p>
        </div>
      </div>

      {items.map((meta) => {
        if (meta.id === 'typ-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="control-strip">
                  <label>
                    <span>Superfície de teste:</span>
                    <div className="filter-group">
                      <button
                        type="button"
                        className={`filter-pill ${specimenTheme === 'light' ? 'active' : ''}`}
                        onClick={() => setSpecimenTheme('light')}
                      >
                        Warm Alabaster
                      </button>
                      <button
                        type="button"
                        className={`filter-pill ${specimenTheme === 'dark' ? 'active' : ''}`}
                        onClick={() => setSpecimenTheme('dark')}
                      >
                        Midnight Indigo
                      </button>
                    </div>
                  </label>

                  <label style={{ flex: 1, minWidth: 240 }}>
                    <span>Simular título:</span>
                    <input
                      type="text"
                      className="search-input"
                      style={{ width: '100%', paddingLeft: 12 }}
                      value={sampleHeadline}
                      onChange={(e) => setSampleHeadline(e.target.value)}
                    />
                  </label>
                </div>

                <div className="split-2">
                  <div className={`specimen-box ${specimenTheme === 'dark' ? 'dark' : ''}`}>
                    <div className="specimen-label">SERIFA EDITORIAL · NEWSREADER (400 / 500 / ITALIC)</div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '2.1rem',
                        lineHeight: 1.12,
                        letterSpacing: '-0.02em',
                        color: specimenTheme === 'dark' ? '#FFFFFF' : '#29235C',
                      }}
                    >
                      {sampleHeadline}
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: 'var(--font-serif)',
                        fontStyle: 'italic',
                        fontSize: '1.1rem',
                        color: specimenTheme === 'dark' ? '#F6C177' : '#D97706',
                      }}
                    >
                      Itálico reservado para ênfase editorial pontual em 1 ou 2 palavras.
                    </div>
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 12,
                        borderTop:
                          specimenTheme === 'dark'
                            ? '1px solid rgba(246,245,241,0.16)'
                            : '1px solid var(--border-subtle)',
                        fontSize: '0.78rem',
                        opacity: 0.78,
                      }}
                    >
                      Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz · 0123456789
                    </div>
                  </div>

                  <div className={`specimen-box ${specimenTheme === 'dark' ? 'dark' : 'white'}`}>
                    <div className="specimen-label">SANS-SERIF OPERACIONAL · PUBLIC SANS (400 / 500 / 600)</div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: specimenTheme === 'dark' ? '#F6C177' : '#D97706',
                        marginBottom: 8,
                      }}
                    >
                      DOSSIÊ 360° · SOLICITA / SOL
                    </div>
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.96rem',
                        lineHeight: 1.58,
                        color: specimenTheme === 'dark' ? 'rgba(246,245,241,0.9)' : '#29235C',
                      }}
                    >
                      A Public Sans sustenta a leitura prática: resumos de exigências de habilitação,
                      prazos de esclarecimento, artigos da Lei 14.133/2021 e quadros de pontuação do
                      agente licitatório SOL.
                    </p>
                    <div
                      className="tabular-nums"
                      style={{
                        marginTop: 16,
                        padding: '10px 12px',
                        borderRadius: 6,
                        backgroundColor:
                          specimenTheme === 'dark' ? 'rgba(255,255,255,0.07)' : 'var(--color-alabaster)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      <span>Pregão Eletrônico nº 042/2026</span>
                      <span style={{ color: specimenTheme === 'dark' ? '#F6C177' : '#EA580C' }}>
                        3 achados críticos
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'typ-02') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="type-scale-list">
                <div className="type-scale-row">
                  <div className="type-scale-spec">
                    <strong>Display Editorial (Capa Impacto)</strong>
                    <span>Newsreader · 500</span>
                    <span>96–112px (canvas 1080px)</span>
                    <span>Line-height: 1.02 · Track: -0.03em</span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '2.35rem',
                      lineHeight: 1.06,
                      letterSpacing: '-0.028em',
                      color: '#29235C',
                    }}
                  >
                    Como reduzir o risco de inabilitação na Lei 14.133
                  </div>
                </div>

                <div className="type-scale-row">
                  <div className="type-scale-spec">
                    <strong>Título de Lâmina / Card</strong>
                    <span>Newsreader · 500</span>
                    <span>66–78px (canvas 1080px)</span>
                    <span>Line-height: 1.08 · Track: -0.022em</span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.65rem',
                      lineHeight: 1.14,
                      letterSpacing: '-0.018em',
                      color: '#29235C',
                    }}
                  >
                    Os 3 pontos de atenção antes de protocolar sua proposta técnica
                  </div>
                </div>

                <div className="type-scale-row">
                  <div className="type-scale-spec">
                    <strong>Títulos de Cards Internos</strong>
                    <span>Newsreader · 500</span>
                    <span>38–42px (canvas 1080px)</span>
                    <span>Line-height: 1.14</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem', fontWeight: 500, lineHeight: 1.25, color: '#29235C' }}>
                    Documentação regularizada e capacidade operacional real.
                  </div>
                </div>

                <div className="type-scale-row">
                  <div className="type-scale-spec">
                    <strong>Corpo &amp; Texto de Cards</strong>
                    <span>Public Sans · 400</span>
                    <span>28–36px (canvas 1080px)</span>
                    <span>Line-height: 1.44</span>
                  </div>
                  <div style={{ fontSize: '0.98rem', lineHeight: 1.5, color: '#4A4668' }}>
                    O SOL percorre o edital completo e os anexos, estruturando um Dossiê 360° com indicação exata de página e item para cada cláusula crítica encontrada.
                  </div>
                </div>

                <div className="type-scale-row">
                  <div className="type-scale-spec">
                    <strong>Rótulos, Metadados &amp; Dados</strong>
                    <span>Public Sans / JetBrains Mono</span>
                    <span>21–24px · ALL CAPS / Tabular</span>
                    <span>Track: +0.08em · tabular-nums</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        letterSpacing: '0.09em',
                        textTransform: 'uppercase',
                        color: '#D97706',
                      }}
                    >
                      GUIA OPERACIONAL · 02 / 06
                    </span>
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: '#29235C',
                        backgroundColor: '#F6F5F1',
                        padding: '4px 10px',
                        borderRadius: 4,
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      IMPUGNAÇÃO: 3 DIAS ÚTEIS · SCORE SOL: 84/100
                    </span>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div className="split-2">
              <div className="specimen-box" style={{ backgroundColor: '#F6F5F1' }}>
                <div className="specimen-label" style={{ color: 'var(--status-approved-text)' }}>
                  DO — COLUNA À ESQUERDA, RESPIRO E ÊNFASE ÚNICA
                </div>
                <div style={{ maxWidth: 360 }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#D97706' }}>
                    PRAZO LEGAL · ART. 164
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.38rem', lineHeight: 1.18, marginTop: 6, color: '#29235C' }}>
                    Impugnar no prazo protege a <em>competitividade</em> da proposta.
                  </div>
                  <p style={{ fontSize: '0.84rem', lineHeight: 1.56, color: '#4A4668', marginTop: 10 }}>
                    Cláusulas restritivas precisam ser questionadas até 3 dias úteis antes da data de abertura do certame.
                  </p>
                </div>
              </div>

              <div className="specimen-box" style={{ backgroundColor: '#FFF7F3', borderColor: '#F2B592' }}>
                <div className="specimen-label" style={{ color: 'var(--status-adjust-text)' }}>
                  DON&apos;T — CENTRALIZADO, GRITADO E MARCA-TEXTO EXCESSIVO
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.08rem', lineHeight: 1.25, textTransform: 'uppercase', color: '#29235C' }}>
                    VOCÊ SABIA QUE <span style={{ backgroundColor: '#FDE047', padding: '0 4px' }}>90% DAS EMPRESAS</span> PERDEM POR NÃO LER O EDITAL?!
                  </div>
                  <p style={{ fontSize: '0.82rem', lineHeight: 1.35, color: '#4A4668', marginTop: 10 }}>
                    <strong>CORRA</strong> para conferir <strong>TUDO</strong> sobre <strong>IMPUGNAÇÃO</strong> antes que seja tarde demais!!!
                  </p>
                </div>
              </div>
            </div>
          </CatalogCard>
        );
      })}
    </section>
  );
}
