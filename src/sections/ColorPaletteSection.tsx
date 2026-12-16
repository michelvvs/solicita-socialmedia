import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CatalogCard } from '../components/CatalogCard';
import { BRAND_COLORS } from '../data/catalogData';
import type { CatalogItemMeta } from '../types/catalog';
import { getContrastRatio } from '../utils/contrastUtils';

interface ColorPaletteSectionProps {
  items: CatalogItemMeta[];
}

const CONTRAST_PAIRS = [
  {
    title: 'Editorial Padrão',
    fg: '#29235C',
    fgName: 'Midnight Indigo',
    bg: '#F6F5F1',
    bgName: 'Warm Alabaster',
    sample: 'Edital analisado em 3 minutos com indicação de página e item.',
    verdict: 'Aprovado para títulos e corpo',
  },
  {
    title: 'Card de Dados / SOL',
    fg: '#29235C',
    fgName: 'Midnight Indigo',
    bg: '#FFFFFF',
    bgName: 'Crisp White',
    sample: 'Lei 14.133/2021 · Art. 164 · Prazo legal de impugnação: 3 dias úteis.',
    verdict: 'Contraste máximo (AAA)',
  },
  {
    title: 'Bloco Institucional Dark',
    fg: '#F6F5F1',
    fgName: 'Warm Alabaster',
    bg: '#29235C',
    bgName: 'Midnight Indigo',
    sample: 'Precisão jurídica antes da sessão pública de lances.',
    verdict: 'Capas e fechamentos',
  },
  {
    title: 'Texto Secundário',
    fg: '#4A4668',
    fgName: 'Slate Indigo Ink',
    bg: '#F6F5F1',
    bgName: 'Warm Alabaster',
    sample: 'Apoio operacional para empresas que buscam previsibilidade em pregões.',
    verdict: 'Parágrafos e legendas (AAA)',
  },
  {
    title: 'Destaque sobre Indigo',
    fg: '#F59E0B',
    fgName: 'Amber sobre Dark',
    bg: '#29235C',
    bgName: 'Midnight Indigo',
    sample: 'ACHADO CRÍTICO · CLÁUSULA RESTRITIVA (PÁG. 14)',
    verdict: 'Rótulos e marcadores',
  },
  {
    title: 'Acento em Tag Controlada',
    fg: '#FFFFFF',
    fgName: 'Crisp White',
    bg: '#B54106',
    bgName: 'Burnt Orange (Escurecido p/ texto)',
    sample: 'PRAZO DE IMPUGNAÇÃO: HOJE 18H',
    verdict: 'Uso pontual em badges curtos',
  },
];

export function ColorPaletteSection({ items }: ColorPaletteSectionProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // ignore
    }
  };

  if (items.length === 0) return null;

  return (
    <section id="paleta-cores" className="catalog-section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">SEÇÃO 02 · IDENTIDADE CROMÁTICA</div>
          <h2 className="section-title">Paleta de Cores</h2>
          <p className="section-desc">
            Equilíbrio entre superfícies editoriais claras (Warm Alabaster e Crisp White), autoridade em
            Midnight Indigo e destaques análogos controlados em Amber Highlight e Burnt Orange Accent.
          </p>
        </div>
      </div>

      {items.map((meta) => {
        if (meta.id === 'col-01') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="swatches-grid">
                {BRAND_COLORS.map((color) => {
                  const isLightBg = color.hex === '#F6F5F1' || color.hex === '#FFFFFF';
                  const chipText = isLightBg ? '#29235C' : '#FFFFFF';
                  return (
                    <div className="swatch-card" key={color.hex}>
                      <div
                        className="swatch-chip"
                        style={{
                          backgroundColor: color.hex,
                          color: chipText,
                          borderBottom: isLightBg ? '1px solid var(--border-subtle)' : 'none',
                        }}
                      >
                        <span
                          className="swatch-tier"
                          style={{
                            backgroundColor: isLightBg ? 'rgba(41, 35, 92, 0.08)' : 'rgba(255, 255, 255, 0.16)',
                            color: chipText,
                          }}
                        >
                          {color.tier}
                        </span>
                        <button
                          type="button"
                          className="copy-hex-btn"
                          onClick={() => handleCopyHex(color.hex)}
                          title={`Copiar ${color.hex}`}
                        >
                          {copiedHex === color.hex ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedHex === color.hex ? 'Copiado' : color.hex}</span>
                        </button>
                      </div>
                      <div className="swatch-info">
                        <div className="swatch-name">{color.name}</div>
                        <div className="swatch-role">{color.role}</div>
                        <p className="swatch-usage">{color.usage}</p>
                        <div className="swatch-codes tabular-nums">
                          <span>RGB({color.rgb})</span>
                          {color.proportion && <span>Meta: {color.proportion}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CatalogCard>
          );
        }

        if (meta.id === 'col-02') {
          return (
            <CatalogCard key={meta.id} meta={meta}>
              <div className="contrast-grid">
                {CONTRAST_PAIRS.map((pair) => {
                  const ratio = getContrastRatio(pair.fg, pair.bg);
                  const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'AA Large';
                  return (
                    <div
                      key={pair.title}
                      className="contrast-tile"
                      style={{ backgroundColor: pair.bg, color: pair.fg }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: '0.68rem',
                            fontFamily: 'var(--font-mono)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            opacity: 0.78,
                            marginBottom: 8,
                          }}
                        >
                          {pair.title}
                        </div>
                        <p
                          style={{
                            fontFamily: pair.title.includes('Dark') ? 'var(--font-serif)' : 'var(--font-sans)',
                            fontSize: pair.title.includes('Tag') || pair.title.includes('Destaque') ? '0.78rem' : '0.94rem',
                            fontWeight: pair.title.includes('Tag') || pair.title.includes('Destaque') ? 700 : 500,
                            letterSpacing: pair.title.includes('Tag') || pair.title.includes('Destaque') ? '0.05em' : 'normal',
                            lineHeight: 1.4,
                          }}
                        >
                          {pair.sample}
                        </p>
                      </div>

                      <div>
                        <div className="contrast-badge-row">
                          <span style={{ opacity: 0.8 }}>
                            {pair.fg} / {pair.bg}
                          </span>
                          <span
                            className="wcag-pill tabular-nums"
                            style={{
                              backgroundColor: pair.bg === '#29235C' || pair.bg === '#B54106' ? 'rgba(255,255,255,0.16)' : 'rgba(41,35,92,0.08)',
                            }}
                          >
                            {ratio}:1 · {level}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.72rem', marginTop: 4, opacity: 0.76 }}>{pair.verdict}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                Nota técnica de acessibilidade: <code>#D97706</code> (contraste 2,95:1 sobre Alabaster) e{' '}
                <code>#EA580C</code> (3,28:1 sobre Alabaster) são excelentes para fios, ícones, pontos de gráfico e
                destaques sobre <code>#29235C</code>, mas não devem ser usados para parágrafos corridos em fundo claro.
              </p>
            </CatalogCard>
          );
        }

        return (
          <CatalogCard key={meta.id} meta={meta}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div className="specimen-label" style={{ marginBottom: 8 }}>
                  Distribuição recomendada por peça (Regra 70 / 20 / 8 / 2)
                </div>
                <div className="proportion-bar tabular-nums" role="img" aria-label="Proporção 70% claro, 20% Midnight Indigo, 8% neutros e 2% Amber/Burnt Orange">
                  <div className="proportion-seg" style={{ width: '45%', backgroundColor: '#F6F5F1', color: '#29235C' }}>
                    Alabaster 45%
                  </div>
                  <div
                    className="proportion-seg"
                    style={{ width: '25%', backgroundColor: '#FFFFFF', color: '#29235C', borderLeft: '1px solid var(--border-subtle)' }}
                  >
                    White 25%
                  </div>
                  <div className="proportion-seg" style={{ width: '20%', backgroundColor: '#29235C', color: '#F6F5F1' }}>
                    Indigo 20%
                  </div>
                  <div className="proportion-seg" style={{ width: '8%', backgroundColor: '#4A4668', color: '#FFFFFF' }}>
                    8%
                  </div>
                  <div
                    className="proportion-seg"
                    style={{ width: '2%', background: 'linear-gradient(180deg, #D97706 50%, #EA580C 50%)', color: '#FFFFFF' }}
                    title="Amber Highlight + Burnt Orange Accent (2%)"
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.76rem', color: 'var(--color-ink-muted)', flexWrap: 'wrap', gap: 8 }}>
                  <span>70% Superfícies claras (respiro e leitura)</span>
                  <span>20% Midnight Indigo (estrutura e títulos)</span>
                  <span>8% Neutros derivados (corpo e fios)</span>
                  <span style={{ color: 'var(--color-burnt-orange)', fontWeight: 600 }}>2% Amber / Burnt Orange (foco cirúrgico)</span>
                </div>
              </div>

              <div className="split-2">
                <div className="specimen-box" style={{ backgroundColor: '#F6F5F1' }}>
                  <div className="specimen-label" style={{ color: 'var(--status-approved-text)' }}>
                    EXEMPLO APROVADO — DISCIPLINA 70/20/8/2
                  </div>
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: 18,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <span style={{ width: 8, height: 8, backgroundColor: '#D97706', display: 'inline-block' }} />
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#4A4668' }}>
                        ANÁLISE DE EDITAL · LEI 14.133
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem', lineHeight: 1.2, color: '#29235C' }}>
                      Exigência de atestado acima de 50% do quantitativo pode ser impugnada.
                    </div>
                    <div style={{ marginTop: 10, fontSize: '0.8rem', color: '#4A4668' }}>
                      Súmula e jurisprudência do TCU delimitam a proporcionalidade da qualificação técnica.
                    </div>
                  </div>
                </div>

                <div className="specimen-box" style={{ backgroundColor: '#FFF3EC', borderColor: '#F2B592' }}>
                  <div className="specimen-label" style={{ color: 'var(--status-adjust-text)' }}>
                    EXEMPLO A EVITAR — EXCESSO PROMOCIONAL
                  </div>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #EA580C, #D97706)',
                      borderRadius: 6,
                      padding: 18,
                      color: '#FFFFFF',
                    }}
                  >
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', backgroundColor: '#29235C', display: 'inline-block', padding: '2px 8px' }}>
                      ALERTA URGENTE!!!
                    </div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.15, marginTop: 10, textTransform: 'uppercase' }}>
                      NÃO PERCA MAIS NENHUMA LICITAÇÃO COM ESSA DICA SECRETA!
                    </div>
                    <div style={{ marginTop: 8, fontSize: '0.78rem', opacity: 0.92 }}>
                      Visual saturado com cara de panfleto/curso barato destrói a credibilidade institucional.
                    </div>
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
