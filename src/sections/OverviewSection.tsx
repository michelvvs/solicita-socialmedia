import { X } from 'lucide-react';
import { CATALOG_ITEMS } from '../data/catalogData';

interface OverviewSectionProps {
  onJumpToItem: (itemId: string) => void;
}

const ANTI_PATTERNS = [
  'Visual "divertido demais", ilustrações cartoon, avatares 3D genéricos ou memes infantis.',
  'Estética clichê de "IA": fundos pretos com brilho neon roxo/ciano, cérebros digitais ou redes neurais luminosas.',
  'Linguagem visual de "promoção apelativa / curso barato": tarjas vermelhas, setas gigantes, exclamações ou caixa alta gritada.',
  'Poluição de informação: slides lotados sem respiro, mistura de 3+ fontes ou sobreposição de grafismos atrás do texto.',
];

export function OverviewSection({ onJumpToItem }: OverviewSectionProps) {
  return (
    <section id="visao-geral" className="catalog-section">
      <div className="hero-editorial">
        <div className="hero-kicker">
          <span>SISTEMA VISUAL · MÍDIAS SOCIAIS</span>
          <span>·</span>
          <span>SOLICITA &amp; PRODUTO SOL</span>
        </div>

        <h1 className="hero-title">
          Clareza operacional e <em>autoridade editorial</em> para quem atua em licitações públicas.
        </h1>

        <p className="hero-lead">
          Este manual cataloga todos os elementos visuais que compõem as artes de mídias sociais da{' '}
          <strong style={{ color: '#FFFFFF' }}>Solicita</strong> e do agente licitatório{' '}
          <strong style={{ color: '#FFFFFF' }}>SOL</strong> — da marca oficial e paleta até os blocos
          estruturais aplicados diretamente no <strong>Estúdio de Geração</strong>.
        </p>

        <div className="hero-meta-strip">
          <div>
            <div className="hero-stat-label">Tom Editorial</div>
            <div className="hero-stat-value">Institucional &amp; Técnico</div>
          </div>
          <div>
            <div className="hero-stat-label">Público-Alvo</div>
            <div className="hero-stat-value">Iniciantes a Escala B2B</div>
          </div>
          <div>
            <div className="hero-stat-label">Elementos Catalogados</div>
            <div className="hero-stat-value tabular-nums">{CATALOG_ITEMS.length} referências</div>
          </div>
          <div>
            <div className="hero-stat-label">Produção de Peças</div>
            <div className="hero-stat-value">Estúdio + Playwright 1:1</div>
          </div>
        </div>
      </div>

      <div className="pillars-grid">
        <div className="pillar-card">
          <div className="pillar-num">PILAR 01</div>
          <h3 className="pillar-title">Sobriedade de Imprensa Financeira</h3>
          <p className="pillar-text">
            Superfícies claras em Warm Alabaster, tipografia serifada Newsreader para teses e ampla área de
            respiro. Autoridade silenciosa que transmite confiança jurídica e maturidade de mercado.
          </p>
        </div>

        <div className="pillar-card">
          <div className="pillar-num">PILAR 02</div>
          <h3 className="pillar-title">Clareza Operacional Acessível</h3>
          <p className="pillar-text">
            A comunicação acolhe tanto o empresário que está abrindo seu primeiro edital quanto o diretor de
            licitações que busca escala — traduzindo Lei 14.133 e prazos sem jargão hermético nem simplificação
            rasa.
          </p>
        </div>

        <div className="pillar-card">
          <div className="pillar-num">PILAR 03</div>
          <h3 className="pillar-title">Toque Tecnológico Contido (SOL)</h3>
          <p className="pillar-text">
            A tecnologia aparece como precisão matricial discreta (low-res/pixelização controlada, dados
            tabulares e recortes limpos do Dossiê 360°), nunca como efeitos luminosos exagerados.
          </p>
        </div>
      </div>

      <div className="anti-patterns-box">
        <div className="anti-patterns-title">Fronteiras Inegociáveis — O que este sistema rejeita</div>
        <div className="anti-patterns-list">
          {ANTI_PATTERNS.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <X
                size={15}
                strokeWidth={2.5}
                style={{ color: 'var(--status-adjust-text)', marginTop: 3, flexShrink: 0 }}
              />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
            Índice Completo de Elementos das Artes ({CATALOG_ITEMS.length} itens)
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
            Todos os ativos, módulos e formatos usados no Estúdio estão mapeados abaixo
          </span>
        </div>

        <div className="index-table-wrap">
          <table className="index-table">
            <thead>
              <tr>
                <th style={{ width: 96 }}>Código</th>
                <th style={{ width: 220 }}>Seção</th>
                <th>Elemento / Diretriz</th>
                <th style={{ width: 240 }}>Aplicação Principal</th>
              </tr>
            </thead>
            <tbody>
              {CATALOG_ITEMS.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 500 }}>
                    {item.code}
                  </td>
                  <td style={{ color: 'var(--color-ink-secondary)', fontSize: '0.8rem' }}>
                    {item.sectionLabel}
                  </td>
                  <td>
                    <button type="button" className="jump-link" onClick={() => onJumpToItem(item.id)}>
                      {item.title}
                    </button>
                  </td>
                  <td style={{ color: 'var(--color-ink-muted)', fontSize: '0.78rem' }}>
                    {item.tags.join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
