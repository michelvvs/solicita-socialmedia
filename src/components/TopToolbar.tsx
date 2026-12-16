import { Search, Sparkles } from 'lucide-react';

interface TopToolbarProps {
  searchQuery: string;
  totalItems: number;
  visibleItems: number;
  onSearchChange: (query: string) => void;
  onOpenStudio: () => void;
}

export function TopToolbar({
  searchQuery,
  totalItems,
  visibleItems,
  onSearchChange,
  onOpenStudio,
}: TopToolbarProps) {
  return (
    <header className="top-toolbar">
      <div className="toolbar-left">
        <div className="search-box">
          <Search size={14} className="search-icon" />
          <input
            type="search"
            className="search-input"
            style={{ width: 320 }}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar código, elemento ou regra (ex.: LOG-01, halftone, SOL)..."
            aria-label="Buscar recursos visuais"
          />
        </div>
        <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
          {searchQuery.trim()
            ? `${visibleItems} de ${totalItems} elementos encontrados`
            : `${totalItems} elementos catalogados no sistema`}
        </span>
      </div>

      <div className="toolbar-right">
        <button type="button" className="btn btn-primary" onClick={onOpenStudio}>
          <Sparkles size={15} />
          <span>Abrir Estúdio de Geração</span>
        </button>
      </div>
    </header>
  );
}
