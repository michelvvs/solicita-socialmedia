import { useState } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface GraphicsSectionProps {
  items: CatalogItemMeta[];
}

/**
 * Gera uma trama SVG halftone progressiva (pontos maiores à direita diminuindo para esquerda),
 * evocando imprensa econômica e papel institucional.
 */
function HalftonePatternSvg({ opacity }: { opacity: number }) {
  const cols = 22;
  const rows = 12;
  const spacing = 12;
  const dots: Array<{ cx: number; cy: number; r: number }> = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const progress = col / (cols - 1);
      const radius = 0.5 + progress * 2.25;
      dots.push({
        cx: 8 + col * spacing,
        cy: 8 + row * spacing,
        r: Number(radius.toFixed(2)),
      });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${cols * spacing + 8} ${rows * spacing + 8}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      {dots.map((d, idx) => (
        <circle key={idx} cx={d.cx} cy={d.cy} r={d.r} fill="#29235C" fillOpacity={opacity} />
      ))}
    </svg>
  );
}

/**
 * Gera um grafismo low-res / pixelização discreta (dither matricial geométrico),
 * funcionando como assinatura tecnológica contida do agente SOL.
 */
function LowResDitherSvg() {
  const cells = [
    // Coluna escalonada de dither controlada (20x10)
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 2, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 3],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1],
  ];

  const size = 10;
  return (
    <svg viewBox="0 0 200 100" width="100%" height="100%" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      {cells.map((row, y) =>
        row.map((val, x) => {
          if (val === 0) return null;
          const fill =
            val === 2 ? '#D97706' : val === 3 ? '#EA580C' : '#29235C';
          const opacity = val === 1 ? 0.16 : 0.92;
          return (
            <rect
              key={`${x}-${y}`}
              x={x * size}
              y={y * size}
              width={size - 1.5}
              height={size - 1.5}
              fill={fill}
              fillOpacity={opacity}
            />
          );
        })
      )}
    </svg>
  );
}

export function GraphicsSection({ items }: GraphicsSectionProps) {
  const [halftoneOpacity, setHalftoneOpacity] = useState(0.11);

  if (items.length === 0) return null;

  const isExcessive = halftoneOpacity > 0.18;

  return (
    <section id="grafismos" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 04 · SISTEMA DE GRAFISMOS</div>
          <h2 className="section-title">Halftone vs. Low-Res / Pixelização</h2>
          <p className="section-desc">
            Dois recursos gráficos contidos com papéis distintos: <strong>Halftone</strong> ancora a
            herança editorial e analítica da Solicita; <strong>Low-Res / Pixelização discreta</strong>{' '}
            sinaliza a leitura computacional de editais pelo SOL sem recorrer a clichês de IA.
          </p>
        </div>
      </div>

      {items.map((meta) => {
        if (meta.id === 'grf-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="control-strip">
                  <label>
                    <span>Intensidade da trama halftone:</span>
                    <input
                      type="range"
                      min={0.05}
                      max={0.35}
                      step={0.01}
                      value={halftoneOpacity}
                      onChange={(e) => setHalftoneOpacity(Number(e.target.value))}
                    />
                    <span
                      className="tabular-nums"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                        color: isExcessive ? 'var(--status-adjust-text)' : 'var(--status-approved-text)',
                      }}
                    >
                      {Math.round(halftoneOpacity * 100)}%{' '}
                      {isExcessive ? '(excessivo — compromete limpeza)' : '(faixa ideal: 6%–14%)'}
                    </span>
                  </label>
                </div>

                <div className="split-2">
                  <div
                    className="specimen-box"
                    style={{ position: 'relative', overflow: 'hidden', minHeight: 205, backgroundColor: '#F6F5F1' }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        width: '56%',
                        pointerEvents: 'none',
                      }}
                    >
                      <HalftonePatternSvg opacity={halftoneOpacity} />
                    </div>
                    <div style={{ position: 'relative', zIndex: 2, maxWidth: '68%' }}>
                      <div className="specimen-label">HALFTONE SOBRE WARM ALABASTER</div>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.38rem',
                          lineHeight: 1.18,
                          color: '#29235C',
                        }}
                      >
                        Análise editorial com textura de publicação econômica.
                      </div>
                      <p style={{ marginTop: 10, fontSize: '0.8rem', color: '#4A4668' }}>
                        A trama nasce na borda oposta ao texto e desaparece antes da coluna de leitura.
                      </p>
                    </div>
                  </div>

                  <div
                    className="specimen-box dark"
                    style={{ position: 'relative', overflow: 'hidden', minHeight: 205 }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage:
                          'radial-gradient(rgba(246, 245, 241, 0.16) 1.1px, transparent 1.1px)',
                        backgroundSize: '8px 8px',
                        maskImage: 'linear-gradient(120deg, transparent 42%, rgba(0,0,0,0.95) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <div style={{ position: 'relative', zIndex: 2, maxWidth: '72%' }}>
                      <div className="specimen-label">HALFTONE SOBRE MIDNIGHT INDIGO</div>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.38rem',
                          lineHeight: 1.18,
                          color: '#FFFFFF',
                        }}
                      >
                        Profundidade sutil para capas de relatório e guias institucionais.
                      </div>
                      <p style={{ marginTop: 10, fontSize: '0.8rem', color: 'rgba(246,245,241,0.78)' }}>
                        Evita fundo chapado monótono sem adicionar gradientes brilhantes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'grf-02') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <div
                  className="specimen-box white"
                  style={{ position: 'relative', overflow: 'hidden', minHeight: 215 }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '54%',
                      height: '100%',
                      pointerEvents: 'none',
                    }}
                  >
                    <LowResDitherSvg />
                  </div>
                  <div style={{ position: 'relative', zIndex: 2, maxWidth: '64%' }}>
                    <div className="specimen-label">LOW-RES / DITHER MATRICIAL · SOL</div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        color: '#29235C',
                        backgroundColor: '#F6F5F1',
                        border: '1px solid var(--border-subtle)',
                        padding: '3px 8px',
                        marginBottom: 10,
                      }}
                    >
                      <span style={{ width: 6, height: 6, backgroundColor: '#EA580C', display: 'inline-block' }} />
                      SOL · SCANNER DE EDITAL
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.3rem',
                        lineHeight: 1.18,
                        color: '#29235C',
                      }}
                    >
                      148 páginas lidas. 3 cláusulas restritivas mapeadas.
                    </div>
                    <p style={{ marginTop: 10, fontSize: '0.79rem', color: '#4A4668' }}>
                      Os blocos escalonados com 1–2 pixels em Amber/Burnt Orange traduzem leitura algorítmica com
                      contenção suíça.
                    </p>
                  </div>
                </div>

                <div className="specimen-box" style={{ backgroundColor: '#F6F5F1', minHeight: 215 }}>
                  <div className="specimen-label">MICRO-ELEMENTOS PIXELIZADOS PERMITIDOS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 600, marginBottom: 6 }}>
                        1. Separador escalonado (1px/4px)
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <div style={{ height: 2, flex: 1, backgroundColor: '#29235C', opacity: 0.2 }} />
                        <span style={{ width: 4, height: 4, backgroundColor: '#29235C' }} />
                        <span style={{ width: 4, height: 4, backgroundColor: '#D97706' }} />
                        <span style={{ width: 4, height: 4, backgroundColor: '#29235C', opacity: 0.35 }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 600, marginBottom: 6 }}>
                        2. Barra de score / progresso discreta (Dossiê 360°)
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {Array.from({ length: 14 }).map((_, i) => (
                          <span
                            key={i}
                            style={{
                              width: 10,
                              height: 10,
                              backgroundColor:
                                i < 10 ? '#29235C' : i === 10 ? '#D97706' : 'rgba(41, 35, 92, 0.14)',
                            }}
                          />
                        ))}
                        <span
                          className="tabular-nums"
                          style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600 }}
                        >
                          84/100
                        </span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 600, marginBottom: 6 }}>
                        3. Marcador de etapa / cantoneira de recorte
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 12px', backgroundColor: '#FFFFFF', border: '1px solid var(--border-subtle)', position: 'relative' }}>
                        <span style={{ position: 'absolute', top: -1, left: -1, width: 6, height: 6, borderTop: '2px solid #29235C', borderLeft: '2px solid #29235C' }} />
                        <span style={{ position: 'absolute', bottom: -1, right: -1, width: 6, height: 6, borderBottom: '2px solid #EA580C', borderRight: '2px solid #EA580C' }} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
                          ITEM 9.4 · PÁG. 22 · IMPUGNAÇÃO SUGERIDA
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'grf-03') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="index-table-wrap">
                <table className="index-table">
                  <thead>
                    <tr>
                      <th style={{ width: 170 }}>Dimensão</th>
                      <th>Halftone Editorial (Solicita)</th>
                      <th>Low-Res / Pixelização Discreta (SOL)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Papel na marca</strong></td>
                      <td>Repertório editorial, imprensa econômica, tese jurídica e credibilidade institucional.</td>
                      <td>Precisão computacional, leitura automatizada de editais, telemetria e escala.</td>
                    </tr>
                    <tr>
                      <td><strong>Onde aplicar</strong></td>
                      <td>Capas de artigos, carrosséis educativos de Lei 14.133, citações e transições de fundo.</td>
                      <td>Cards de funcionalidade do SOL, scores do Dossiê 360°, separadores de dados e alertas de prazo.</td>
                    </tr>
                    <tr>
                      <td><strong>Limite de ocupação</strong></td>
                      <td>Opacidade 6%–14%; restrito a bordas ou área sem texto sobreposto.</td>
                      <td>Máximo 10%–15% da área da arte; pixels precisos com no máximo 1 acento Amber/Burnt Orange.</td>
                    </tr>
                    <tr>
                      <td><strong>O que nunca fazer</strong></td>
                      <td>Bolas grandes pop-art, halftone colorido ou trama cobrindo parágrafos.</td>
                      <td>Glitch RGB, estilo videogame 8-bit, fontes pixeladas ou efeito &quot;hacker/Matrix&quot;.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'grf-04') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="pillars-grid">
                <div className="specimen-box" style={{ backgroundColor: '#F6F5F1', position: 'relative', overflow: 'hidden', minHeight: 150 }}>
                  <div className="specimen-label">PAPER GRAIN (GRÃO TÁTIL)</div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#29235C' }}>
                    Granulação orgânica de papel algodão / filme fotográfico (6%–8%)
                  </div>
                  <p style={{ marginTop: 8, fontSize: '0.78rem', color: '#4A4668' }}>
                    Remove o brilho plástico digital em capas escuras, fotos full-bleed e manifestos.
                  </p>
                </div>

                <div
                  className="specimen-box white"
                  style={{
                    minHeight: 150,
                    backgroundImage:
                      'linear-gradient(to right, rgba(41,35,92,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(41,35,92,0.07) 1px, transparent 1px)',
                    backgroundSize: '26px 26px',
                  }}
                >
                  <div className="specimen-label">ARCHITECTURAL GRID (GRADE 60PX)</div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#29235C' }}>
                    Malha milimétrica de precisão técnica
                  </div>
                  <p style={{ marginTop: 8, fontSize: '0.78rem', color: '#4A4668' }}>
                    Ideal para comparativos em 2 colunas, grades 2×2 e capas assimétricas sobre fundo claro.
                  </p>
                </div>

                <div
                  className="specimen-box"
                  style={{
                    backgroundColor: '#F6F5F1',
                    minHeight: 150,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      bottom: 0,
                      width: '34%',
                      backgroundImage:
                        'repeating-linear-gradient(-45deg, rgba(41,35,92,0.09) 0px, rgba(41,35,92,0.09) 1.5px, transparent 1.5px, transparent 10px)',
                      borderLeft: '1px solid rgba(41,35,92,0.09)',
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 2, maxWidth: '72%' }}>
                    <div className="specimen-label">DIAGONAL HATCH (GRAVURA)</div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#29235C' }}>
                      Hachura fina estilo papel-moeda
                    </div>
                    <p style={{ marginTop: 8, fontSize: '0.78rem', color: '#4A4668' }}>
                      Faixa lateral sutil para fichas técnicas e cenas fotográficas.
                    </p>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div className="swatches-grid">
              {[
                {
                  code: 'monogram-watermark',
                  title: 'Monograma "S" Gigante',
                  desc: 'Símbolo oficial da Solicita sangrando em 5%–7% de opacidade na lateral. Assinatura proprietária de altíssimo valor.',
                },
                {
                  code: 'registration-marks',
                  title: 'Marcas de Registro (+ / ⌜ ⌟)',
                  desc: 'Cantoneiras finas e cruzes de registro nas extremidades, evocando editorial impresso e direção de estúdio.',
                },
                {
                  code: 'offset-frame',
                  title: 'Moldura Deslocada (+14px)',
                  desc: 'Fio fino deslocado em Amber/Indigo atrás de fotografias e cartões-destaque, quebrando simetria rígida.',
                },
                {
                  code: 'vertical-ticker',
                  title: 'Ticker Vertical na Borda',
                  desc: 'Micro-tipografia rotacionada 90° na lateral direita (`SOLICITA · LICITAÇÕES PÚBLICAS · SOL`).',
                },
                {
                  code: 'split-rule',
                  title: 'Eixo + Filete de Continuidade',
                  desc: 'Linha vertical com nó quadrado em acento + barra lateral que conecta uma lâmina do carrossel à seguinte.',
                },
                {
                  code: 'floating-badge',
                  title: 'Selo Cruzando Borda da Foto',
                  desc: 'Tag curta em Midnight Indigo ou Amber sobreposta na linha de corte da fotografia para gerar profundidade real.',
                },
              ].map((ov) => (
                <div key={ov.code} className="specimen-box white" style={{ padding: 16 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--color-amber)', marginBottom: 4 }}>
                    {ov.code}
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-indigo)' }}>
                    {ov.title}
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.78rem', color: 'var(--color-ink-secondary)', lineHeight: 1.45 }}>
                    {ov.desc}
                  </p>
                </div>
              ))}
            </div>
          </CatalogCard>
        );
      })}
    </section>
  );
}
