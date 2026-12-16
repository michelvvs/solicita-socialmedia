import { BookOpen, ExternalLink, Sparkles } from 'lucide-react';
import { CATALOG_ITEMS, SECTIONS } from '../data/catalogData';
import type { SectionId } from '../types/catalog';

export type AppWorkspaceMode = 'catalog' | 'studio';

interface SidebarNavProps {
  mode: AppWorkspaceMode;
  activeSection: SectionId;
  onModeChange: (mode: AppWorkspaceMode) => void;
  onSelectSection: (sectionId: SectionId) => void;
}

export function SidebarNav({
  mode,
  activeSection,
  onModeChange,
  onSelectSection,
}: SidebarNavProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-lockup">
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              backgroundColor: 'var(--color-alabaster)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 5,
              flexShrink: 0,
            }}
          >
            <img
              src="/assets/brand/solicita_logo.png"
              alt="Logo oficial Solicita"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <div>
            <div className="brand-title">Solicita · SOL</div>
            <div className="brand-sub">Sistema Visual Social</div>
          </div>
        </div>

        <div className="mode-switcher" role="tablist" aria-label="Modo da aplicação">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'catalog'}
            className={`mode-switch-btn ${mode === 'catalog' ? 'active' : ''}`}
            onClick={() => onModeChange('catalog')}
          >
            <BookOpen size={13} />
            <span>Manual</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'studio'}
            className={`mode-switch-btn ${mode === 'studio' ? 'active' : ''}`}
            onClick={() => onModeChange('studio')}
          >
            <Sparkles size={13} />
            <span>Estúdio</span>
          </button>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Índice do catálogo visual">
        <div className="sidebar-nav-label">
          {mode === 'catalog' ? 'Índice do Sistema Visual' : 'Referências do Manual'}
        </div>
        {SECTIONS.map((sec) => {
          const sectionCount = CATALOG_ITEMS.filter((item) => item.sectionId === sec.id).length;

          return (
            <button
              key={sec.id}
              type="button"
              className={`nav-item ${mode === 'catalog' && activeSection === sec.id ? 'active' : ''}`}
              onClick={() => {
                if (mode !== 'catalog') {
                  onModeChange('catalog');
                  window.setTimeout(() => onSelectSection(sec.id), 60);
                } else {
                  onSelectSection(sec.id);
                }
              }}
            >
              <span className="nav-item-left">
                <span className="nav-index">{sec.index}</span>
                <span className="nav-label">{sec.shortLabel}</span>
              </span>
              {sectionCount > 0 && <span className="nav-badge">{sectionCount}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontSize: '0.73rem', color: 'var(--color-ink-secondary)' }}>
          {CATALOG_ITEMS.length} elementos catalogados · v1.2
        </div>
        <a
          href="https://solicita.net/"
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            color: 'var(--color-indigo)',
            textDecoration: 'none',
            fontWeight: 500,
          }}
        >
          <span>solicita.net</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </aside>
  );
}
