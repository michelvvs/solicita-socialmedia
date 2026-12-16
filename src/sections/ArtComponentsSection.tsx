import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface ArtComponentsSectionProps {
  items: CatalogItemMeta[];
}

export function ArtComponentsSection({ items }: ArtComponentsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section id="componentes-arte" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 06 · COMPONENTES &amp; MÓDULOS DE ARTE</div>
          <h2 className="section-title">Componentes &amp; Módulos de Arte</h2>
          <p className="section-desc">
            Catálogo completo dos blocos estruturais utilizados pelo Estúdio na montagem das peças:
            cabeçalho/rodapé fixos, cartão de Achado SOL, Dado Monumental, Checklist numerado, janelas
            fotográficas e CTA sóbrio de Stories.
          </p>
        </div>
      </div>

      {items.map((meta) => {
        if (meta.id === 'mod-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <div
                  style={{
                    borderRadius: '32px 8px 32px 8px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(41, 35, 92, 0.12)',
                    boxShadow: '0 14px 28px -22px rgba(41, 35, 92, 0.22)',
                    padding: '18px 20px',
                  }}
                >
                  <div className="specimen-label" style={{ color: 'var(--color-amber)', marginBottom: 6 }}>
                    ASYMMETRIC RADIUS &amp; TONAL LAYERED
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.12rem', color: '#29235C' }}>
                    Cantos assimétricos (`42px / 10px`) com hairline neutra
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.8rem', color: '#4A4668' }}>
                    Zero borda colorida ou tarja lateral — sofisticação sustentada por forma e contraste tonal.
                  </p>
                </div>

                <div
                  style={{
                    borderRadius: '8px 32px 8px 32px',
                    background: 'linear-gradient(155deg, #2C2663 0%, #201B4A 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 16px 32px -20px rgba(30, 25, 71, 0.36)',
                    padding: '18px 20px',
                    color: '#F6F5F1',
                  }}
                >
                  <div className="specimen-label" style={{ color: '#F6C177', marginBottom: 6 }}>
                    FROSTED GLASS &amp; SCULPTED TRAPEZOID
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.12rem', color: '#FFFFFF' }}>
                    Vidro fosco neutro e trapezóides arredondados
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.8rem', color: 'rgba(246,245,241,0.82)' }}>
                    Silhuetas limpas e sóbrias sem contornos chamativos.
                  </p>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'mod-02') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="specimen-box white">
                <div className="specimen-label">MÓDULO DE EVIDÊNCIA TÉCNICA · AGENTE SOL</div>
                <div
                  style={{
                    backgroundColor: '#F6F5F1',
                    border: '1px solid var(--border-medium)',
                    borderLeft: '5px solid #EA580C',
                    borderRadius: 8,
                    padding: '18px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    maxWidth: 620,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 600, color: '#EA580C' }}>
                      ACHADO CRÍTICO · PÁG. 19 · ITEM 8.2.4
                    </span>
                    <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 600, color: '#29235C' }}>
                      SCORE SOL: 84/100
                    </span>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 500, color: '#29235C', lineHeight: 1.45 }}>
                    Exigência restritiva sem justificativa técnica. Minuta de impugnação sugerida até 3 dias úteis antes da abertura.
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                    {Array.from({ length: 16 }).map((_, idx) => (
                      <span
                        key={idx}
                        style={{
                          width: 14,
                          height: 9,
                          backgroundColor:
                            idx === 12 ? '#EA580C' : idx < 12 ? '#29235C' : 'rgba(41,35,92,0.14)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'mod-03') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <div className="specimen-box white">
                  <div className="specimen-label">MÓDULO DADO MONUMENTAL (B2B / LINKEDIN)</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 18, alignItems: 'center', paddingTop: 6 }}>
                    <div style={{ borderRight: '1px solid var(--border-subtle)', paddingRight: 14 }}>
                      <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', lineHeight: 1, color: '#29235C' }}>
                        3 dias
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#EA580C', marginTop: 6 }}>
                        úteis antes da sessão
                      </div>
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', lineHeight: 1.2, color: '#29235C' }}>
                        Janela legal para impugnar cláusulas restritivas.
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#4A4668', marginTop: 6 }}>
                        Base normativa explícita no Art. 164 da Lei nº 14.133/2021.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="specimen-box" style={{ backgroundColor: '#F6F5F1' }}>
                  <div className="specimen-label">MÓDULO CHECKLIST NUMERADO (ATÉ 3 PASSOS)</div>
                  <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    {[
                      'Manter documentação fiscal e habilitação sempre regularizadas.',
                      'Formar preços com margem segura e capacidade operacional validada.',
                      'Acompanhar editais compatíveis com o perfil real da empresa.',
                    ].map((txt, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '32px 1fr',
                          gap: 8,
                          padding: '9px 0',
                          borderBottom: '1px solid var(--border-subtle)',
                          fontSize: '0.82rem',
                          color: '#29235C',
                          fontWeight: 500,
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 600, color: '#D97706' }}>
                          0{idx + 1}
                        </span>
                        <span>{txt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'mod-04') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="split-2">
                <div className="specimen-box" style={{ backgroundColor: '#F6F5F1' }}>
                  <div className="specimen-label">JANELA FOTOGRÁFICA ENQUADRADA (BORDA 2PX · RAIO 12PX)</div>
                  <div
                    style={{
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: '1px solid var(--border-medium)',
                      height: 150,
                    }}
                  >
                    <img
                      src="/assets/photography/desk-wood-macbook.jpg"
                      alt="Exemplo de janela fotográfica enquadrada"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'saturate(0.86)' }}
                    />
                  </div>
                </div>

                <div className="specimen-box white" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <div className="specimen-label">PÍLULA DE CTA SÓBRIO PARA STORIES</div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
                      <span
                        style={{
                          padding: '8px 16px',
                          borderRadius: 6,
                          backgroundColor: '#29235C',
                          color: '#FFFFFF',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                        }}
                      >
                        solicita.net ↗
                      </span>
                      <div style={{ backgroundColor: '#29235C', padding: '8px 12px', borderRadius: 6 }}>
                        <span
                          style={{
                            padding: '6px 14px',
                            borderRadius: 5,
                            backgroundColor: '#F6F5F1',
                            color: '#29235C',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            display: 'inline-block',
                          }}
                        >
                          conhecer o SOL ↗
                        </span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-secondary)' }}>
                    Alinhado à margem esquerda, sempre dentro da janela segura central (acima dos 340px inferiores do Story).
                  </p>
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
                  id: 'hero-photo-bleed',
                  name: 'Capa 01 · Foto Full-Bleed (Impacto)',
                  use: 'Slide 1 chamativo: foto sangrada 100%, gradação Midnight Indigo, título gigante (94px) e selo flutuante.',
                },
                {
                  id: 'hero-impact',
                  name: 'Capa 02 · Tipografia Monumental',
                  use: 'Slide 1 puramente tipográfico (100px) com pouco texto, monograma S ao fundo e filete de acento.',
                },
                {
                  id: 'hero-split-asymmetric',
                  name: 'Capa 03 · Assimétrica c/ Selo',
                  use: 'Foto recortada com moldura deslocada + selo cruzando a borda da imagem + título grande (78px).',
                },
                {
                  id: 'split-two-column',
                  name: 'Miolo 04 · Comparativo 2 Colunas',
                  use: 'Contrapõe visão comum (cartão neutro) vs. empresa preparada (bloco Midnight Indigo).',
                },
                {
                  id: 'data-matrix',
                  name: 'Miolo 05 · Grade Modular 2×2',
                  use: 'Organiza 4 pilares operacionais em cartões numerados (`01`–`04`) com leitura executiva.',
                },
                {
                  id: 'split-photo-top',
                  name: 'Miolo 06 · Foto Superior c/ Selo',
                  use: 'Fotografia protagonista no topo com badge sobreposto na borda e tese ancorada embaixo.',
                },
                {
                  id: 'big-quote',
                  name: 'Miolo 07 · Manifesto / Big Quote',
                  use: 'Filete vertical em acento + frase-tese monumental (78px) para encerramentos fortes.',
                },
                {
                  id: 'sol-intelligence',
                  name: 'Miolo 08 · Ficha Técnica SOL',
                  use: 'Destaque para dado monumental, achado crítico de edital ou checklist numerado.',
                },
                {
                  id: 'editorial-cover',
                  name: 'Miolo 09 · Editorial Clássico',
                  use: 'Composição flexível com alinhamento vertical (topo/centro/base), foto opcional ou widget.',
                },
              ].map((arch) => (
                <div key={arch.id} className="specimen-box white" style={{ padding: 16 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--color-amber)', marginBottom: 4 }}>
                    {arch.id}
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.03rem', fontWeight: 600, color: 'var(--color-indigo)' }}>
                    {arch.name}
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.78rem', color: 'var(--color-ink-secondary)', lineHeight: 1.45 }}>
                    {arch.use}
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
