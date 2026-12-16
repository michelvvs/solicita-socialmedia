import { Download } from 'lucide-react';
import { CatalogCard } from '../components/CatalogCard';
import type { CatalogItemMeta } from '../types/catalog';

interface BrandLogoSectionProps {
  items: CatalogItemMeta[];
}

export function BrandLogoSection({ items }: BrandLogoSectionProps) {
  if (items.length === 0) return null;

  return (
    <section id="marca-logo" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 01 · IDENTIDADE OFICIAL</div>
          <h2 className="section-title">Marca &amp; Logotipo Oficial</h2>
          <p className="section-desc">
            Assets oficiais da <strong>Solicita</strong> aplicados nas diretrizes e no Estúdio de Geração:
            assinatura horizontal completa (<code>solicita_logo2.png</code>), símbolo &quot;S&quot; com martelo de
            leilão (<code>solicita_logo.png</code>) e versões negativas monocromáticas para fundos em Midnight Indigo.
          </p>
        </div>
      </div>

      {items.map((meta) => {
        if (meta.id === 'log-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="split-2">
                  {/* Versão Positiva — Fundo Claro */}
                  <div className="specimen-box" style={{ backgroundColor: '#F6F5F1', display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="specimen-label" style={{ marginBottom: 0 }}>
                        ASSINATURA PRINCIPAL · FUNDO CLARO (ALABASTER / WHITE)
                      </div>
                      <a
                        href="/assets/brand/solicita_logo2.png"
                        download="solicita_logo_horizontal.png"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--color-indigo)', textDecoration: 'none', fontWeight: 600 }}
                      >
                        <Download size={12} /> PNG
                      </a>
                    </div>
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 6,
                        padding: '28px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 112,
                      }}
                    >
                      <img
                        src="/assets/brand/solicita_logo2.png"
                        alt="Logotipo horizontal oficial Solicita — Soluções em Licitações Públicas"
                        style={{ maxWidth: '88%', maxHeight: 62, objectFit: 'contain' }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 54,
                            height: 54,
                            borderRadius: 8,
                            backgroundColor: '#FFFFFF',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 9,
                          }}
                        >
                          <img
                            src="/assets/brand/solicita_logo.png"
                            alt="Símbolo oficial S com martelo de leilão Solicita"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-secondary)' }}>
                          <strong style={{ color: 'var(--color-indigo)', display: 'block' }}>Símbolo / Monograma &quot;S&quot;</strong>
                          Avatares, selos e co-assinatura SOL
                        </div>
                      </div>
                      <a
                        href="/assets/brand/solicita_logo.png"
                        download="solicita_simbolo.png"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--color-indigo)', textDecoration: 'none', fontWeight: 600 }}
                      >
                        <Download size={12} /> PNG
                      </a>
                    </div>
                  </div>

                  {/* Versão Negativa — Fundo Midnight Indigo */}
                  <div className="specimen-box dark" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="specimen-label" style={{ marginBottom: 0 }}>
                        VERSÃO NEGATIVA · FUNDO ESCURO (MIDNIGHT INDIGO)
                      </div>
                      <a
                        href="/assets/brand/solicita_logo2_white.png"
                        download="solicita_logo_horizontal_negativo.png"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: '#F6C177', textDecoration: 'none', fontWeight: 600 }}
                      >
                        <Download size={12} /> PNG
                      </a>
                    </div>
                    <div
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(246, 245, 241, 0.16)',
                        borderRadius: 6,
                        padding: '28px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 112,
                      }}
                    >
                      <img
                        src="/assets/brand/solicita_logo2_white.png"
                        alt="Logotipo horizontal oficial Solicita versão negativa clara"
                        style={{ maxWidth: '88%', maxHeight: 62, objectFit: 'contain' }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 54,
                            height: 54,
                            borderRadius: 8,
                            backgroundColor: 'rgba(255, 255, 255, 0.06)',
                            border: '1px solid rgba(246, 245, 241, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 9,
                          }}
                        >
                          <img
                            src="/assets/brand/solicita_logo_white.png"
                            alt="Símbolo oficial Solicita versão negativa"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(246, 245, 241, 0.8)' }}>
                          <strong style={{ color: '#FFFFFF', display: 'block' }}>Monograma Negativo (Alabaster)</strong>
                          Capas dark, carrosséis e encerramentos
                        </div>
                      </div>
                      <a
                        href="/assets/brand/solicita_logo_white.png"
                        download="solicita_simbolo_negativo.png"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: '#F6C177', textDecoration: 'none', fontWeight: 600 }}
                      >
                        <Download size={12} /> PNG
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </CatalogCard>
          );
        }

        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div className="split-2">
              <div className="specimen-box white">
                <div className="specimen-label">ÁREA DE PROTEÇÃO &amp; TAMANHO MÍNIMO (CANVAS 1080PX)</div>
                <div
                  style={{
                    border: '1px dashed rgba(217, 119, 6, 0.7)',
                    backgroundColor: 'rgba(217, 119, 6, 0.05)',
                    padding: '22px 26px',
                    borderRadius: 6,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      padding: '12px 18px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <img
                      src="/assets/brand/solicita_logo2.png"
                      alt="Área de proteção do logotipo Solicita"
                      style={{ height: 42, objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-amber)' }}>
                    Margem livre mínima = 0.5× altura do logo · Largura mín. 220px (em 1080px)
                  </span>
                </div>

                <div className="spec-grid" style={{ marginTop: 14 }}>
                  <div className="spec-box">
                    <div className="spec-box-label">Capas, Feed &amp; LinkedIn</div>
                    <div className="spec-box-value">Assinatura Horizontal</div>
                  </div>
                  <div className="spec-box">
                    <div className="spec-box-label">Avatares &amp; Miolo SOL</div>
                    <div className="spec-box-value">Símbolo &quot;S&quot; + Co-assinatura</div>
                  </div>
                </div>
              </div>

              <div className="specimen-box" style={{ backgroundColor: '#F6F5F1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                <div>
                  <div className="specimen-label">EXEMPLOS DE CO-ASSINATURA SOLICITA + SOL</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 6,
                        padding: '14px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src="/assets/brand/solicita_logo2.png"
                        alt="Assinatura horizontal Solicita"
                        style={{ height: 28, objectFit: 'contain' }}
                      />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
                        SOL · SOLICITA.NET
                      </span>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#29235C',
                        borderRadius: 6,
                        padding: '14px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src="/assets/brand/solicita_logo_white.png"
                          alt="Símbolo oficial Solicita negativo"
                          style={{ height: 24, width: 24, objectFit: 'contain' }}
                        />
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '0.94rem', color: '#FFFFFF' }}>
                          Agente Licitatório SOL
                        </span>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: '#F6C177' }}>
                        SOL.SOLICITA.NET
                      </span>
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-secondary)' }}>
                  No <strong>Estúdio de Geração</strong>, você pode alternar entre assinatura horizontal oficial,
                  símbolo + texto ou símbolo isolado diretamente na barra de Direção de Arte.
                </p>
              </div>
            </div>
          </CatalogCard>
        );
      })}
    </section>
  );
}
