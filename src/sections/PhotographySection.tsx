import { useState } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface PhotographySectionProps {
  items: CatalogItemMeta[];
}

export function PhotographySection({ items }: PhotographySectionProps) {
  const [editorialGrade, setEditorialGrade] = useState(true);

  if (items.length === 0) return null;

  const imgFilterStyle = editorialGrade
    ? { filter: 'saturate(0.86) contrast(0.98) brightness(1.01)', transition: 'filter 0.25s ease' }
    : { filter: 'none', transition: 'filter 0.25s ease' };

  return (
    <section id="fotografia" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 05 · DIREÇÃO DE FOTOGRAFIA &amp; CENÁRIOS</div>
          <h2 className="section-title">Cenários, Fotografias e Fundos</h2>
          <p className="section-desc">
            Referências visuais reais para fundos arquitetônicos limpos, mesas de trabalho sóbrias com
            madeira e MacBooks, e símbolos institucionais de licitação (martelo de leilão e dossiês).
          </p>
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '8px 12px',
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={editorialGrade}
            onChange={(e) => setEditorialGrade(e.target.checked)}
          />
          <span>Aplicar tratamento editorial (-14% saturação)</span>
        </label>
      </div>

      {items.map((meta) => {
        if (meta.id === 'fot-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <figure className="photo-figure">
                  <div className="photo-frame">
                    <img
                      src="/assets/photography/clean-surface-alabaster.jpg"
                      alt="Superfície arquitetônica em Warm Alabaster e travertino com sombra diagonal suave"
                      style={imgFilterStyle}
                    />
                  </div>
                  <figcaption className="photo-caption">
                    <span>
                      <strong>Fundo Arquitetônico Alabaster</strong> · Reboco fosco + luz lateral suave
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>REF-FOT-01A</span>
                  </figcaption>
                </figure>

                <div
                  className="specimen-box"
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    backgroundImage: 'url(/assets/photography/clean-surface-alabaster.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    minHeight: 230,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(90deg, rgba(246,245,241,0.92) 0%, rgba(246,245,241,0.72) 55%, rgba(246,245,241,0.25) 100%)',
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 2, maxWidth: '78%' }}>
                    <div className="specimen-label">APLICAÇÃO COM TIPOGRAFIA SOBRE SUPERFÍCIE LIMPA</div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.52rem',
                        lineHeight: 1.16,
                        color: '#29235C',
                      }}
                    >
                      Segurança jurídica começa na organização dos seus documentos.
                    </div>
                  </div>
                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.72rem',
                      fontFamily: 'var(--font-mono)',
                      color: '#4A4668',
                      paddingTop: 12,
                      borderTop: '1px solid rgba(41,35,92,0.16)',
                    }}
                  >
                    <span>SOLICITA · EDITORIAL</span>
                    <span>SOLICITA.NET</span>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'fot-02') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="split-2">
                  <figure className="photo-figure">
                    <div className="photo-frame">
                      <img
                        src="/assets/photography/desk-wood-macbook.jpg"
                        alt="Mesa executiva de nogueira com MacBook prata, dossiê impresso e caneta tinteiro"
                        style={imgFilterStyle}
                      />
                    </div>
                    <figcaption className="photo-caption">
                      <span>
                        <strong>Mesa Executiva em Nogueira + MacBook</strong> · Detalhe operacional
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>REF-FOT-02A</span>
                    </figcaption>
                  </figure>

                  <figure className="photo-figure">
                    <div className="photo-frame">
                      <img
                        src="/assets/photography/executive-workspace-wide.jpg"
                        alt="Mesa de carvalho claro em sala iluminada por luz natural com notebook fechado e pasta de dossiê"
                        style={imgFilterStyle}
                      />
                    </div>
                    <figcaption className="photo-caption">
                      <span>
                        <strong>Sala de Trabalho em Carvalho Claro</strong> · Plano aberto institucional
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>REF-FOT-02B</span>
                    </figcaption>
                  </figure>
                </div>

                <div className="spec-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                  <div className="spec-box">
                    <div className="spec-box-label">Iluminação</div>
                    <div className="spec-box-value">Natural lateral difusa</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Materiais-chave</div>
                    <div className="spec-box-value">Nogueira, carvalho, papel, alumínio</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Color Grading</div>
                    <div className="spec-box-value">Saturação -10% a -15%</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Densidade de objetos</div>
                    <div className="spec-box-value">Máx. 3–4 itens por cena</div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'fot-03') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <figure className="photo-figure">
                  <div className="photo-frame">
                    <img
                      src="/assets/photography/gavel-institutional.jpg"
                      alt="Martelo de leilão em madeira escura em repouso sobre linho e travertino claro ao lado de documentos"
                      style={imgFilterStyle}
                    />
                  </div>
                  <figcaption className="photo-caption">
                    <span>
                      <strong>Martelo de Leilão &amp; Dossiê</strong> · Repouso arquitetônico, espaço negativo à esquerda
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>REF-FOT-03A</span>
                  </figcaption>
                </figure>

                <div className="specimen-box white" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <div className="specimen-label">DIRETRIZ DE ENQUADRAMENTO E TRATAMENTO</div>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem', marginBottom: 8 }}>
                      Símbolo de pregão sem caricatura de tribunal
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: 'var(--color-ink-secondary)', lineHeight: 1.55 }}>
                      Ao fotografar ou gerar referências com martelo de leilão, pastas de edital e cadernos de
                      análise, o objeto deve aparecer <strong>em repouso</strong> sobre pedra clara, linho ou
                      madeira fosca, deixando ao menos 40% da composição livre para eventual chamada editorial.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                      <span style={{ color: 'var(--color-ink-muted)' }}>Temperatura de cor</span>
                      <strong>Neutra-quente (5200K–5600K)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                      <span style={{ color: 'var(--color-ink-muted)' }}>Profundidade de campo</span>
                      <strong>Suave (f/2.8–f/4), sem blur artificial</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                      <span style={{ color: 'var(--color-ink-muted)' }}>Uso de texto sobre foto</span>
                      <strong>Apenas na zona negativa ou card sólido</strong>
                    </div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div className="specimen-box white" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="specimen-label">PROTOCOLO OBRIGATÓRIO DE IMAGEM INÉDITA POR PEÇA</div>
              <div className="pillars-grid">
                <div className="spec-box">
                  <div className="spec-box-label">1. Zero Repetição</div>
                  <div className="spec-box-value" style={{ fontSize: '0.82rem', fontWeight: 500, marginTop: 6 }}>
                    Cada novo post gera cenas inéditas em <code>public/assets/photography/generated/</code> e registra o uso em <code>data/used-photos.json</code>.
                  </div>
                </div>
                <div className="spec-box">
                  <div className="spec-box-label">2. Contexto do Texto</div>
                  <div className="spec-box-value" style={{ fontSize: '0.82rem', fontWeight: 500, marginTop: 6 }}>
                    Os objetos da foto refletem o assunto exato (ex.: pastas e óculos para regras; calculadora metálica para preços; sala iluminada para oportunidades).
                  </div>
                </div>
                <div className="spec-box">
                  <div className="spec-box-label">3. DNA Estético Fixo</div>
                  <div className="spec-box-value" style={{ fontSize: '0.82rem', fontWeight: 500, marginTop: 6 }}>
                    Luz natural lateral difusa, Warm Alabaster, madeira nogueira/carvalho, linho/papel, saturação -14%, zero pessoas posando, zero texto na imagem.
                  </div>
                </div>
              </div>
            </div>
          </CatalogCard>
        );
      })}
    </section>
  );
}
