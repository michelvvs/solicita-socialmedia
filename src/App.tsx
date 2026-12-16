import { useEffect, useMemo, useState } from 'react';
import { SidebarNav, type AppWorkspaceMode } from './components/SidebarNav';
import { HeadlessRenderView } from './components/studio/HeadlessRenderView';
import { TopToolbar } from './components/TopToolbar';
import { CATALOG_ITEMS, SECTIONS } from './data/catalogData';
import { ArtComponentsSection } from './sections/ArtComponentsSection';
import { BrandLogoSection } from './sections/BrandLogoSection';
import { ColorPaletteSection } from './sections/ColorPaletteSection';
import { GraphicsSection } from './sections/GraphicsSection';
import { OverviewSection } from './sections/OverviewSection';
import { PhotographySection } from './sections/PhotographySection';
import { SocialFormatsSection } from './sections/SocialFormatsSection';
import { StudioSection } from './sections/StudioSection';
import { TypographySection } from './sections/TypographySection';
import type { SectionId } from './types/catalog';

export function App() {
  // Rota dedicada ao Playwright Chromium Headless (?renderMode=studio)
  const isHeadlessRender = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('renderMode') === 'studio';
  }, []);

  if (isHeadlessRender) {
    return <HeadlessRenderView />;
  }

  return <MainApp />;
}

function MainApp() {
  const [mode, setMode] = useState<AppWorkspaceMode>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'studio' ? 'studio' : 'catalog';
  });
  const [activeSection, setActiveSection] = useState<SectionId>('visao-geral');
  const [searchQuery, setSearchQuery] = useState('');

  // Atualiza destaque da seção ativa na barra lateral conforme o scroll
  useEffect(() => {
    if (mode !== 'catalog') return;

    const sectionIds = SECTIONS.map((s) => s.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [mode, searchQuery]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return CATALOG_ITEMS;

    return CATALOG_ITEMS.filter((item) => {
      const searchable = [
        item.code,
        item.title,
        item.subtitle,
        item.sectionLabel,
        item.rationale,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [searchQuery]);

  const itemsBySection = useMemo(() => {
    return {
      'marca-logo': filteredItems.filter((i) => i.sectionId === 'marca-logo'),
      'paleta-cores': filteredItems.filter((i) => i.sectionId === 'paleta-cores'),
      tipografia: filteredItems.filter((i) => i.sectionId === 'tipografia'),
      grafismos: filteredItems.filter((i) => i.sectionId === 'grafismos'),
      fotografia: filteredItems.filter((i) => i.sectionId === 'fotografia'),
      'componentes-arte': filteredItems.filter((i) => i.sectionId === 'componentes-arte'),
      'formatos-sociais': filteredItems.filter((i) => i.sectionId === 'formatos-sociais'),
    };
  }, [filteredItems]);

  const handleSelectSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToItem = (itemId: string) => {
    if (searchQuery.trim() !== '') {
      setSearchQuery('');
      window.setTimeout(() => {
        document.getElementById(`item-${itemId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    document.getElementById(`item-${itemId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isSearching = searchQuery.trim() !== '';

  return (
    <div className="app-shell">
      <SidebarNav
        mode={mode}
        activeSection={activeSection}
        onModeChange={setMode}
        onSelectSection={handleSelectSection}
      />

      <div className="main-content">
        {mode === 'catalog' ? (
          <>
            <TopToolbar
              searchQuery={searchQuery}
              totalItems={CATALOG_ITEMS.length}
              visibleItems={filteredItems.length}
              onSearchChange={setSearchQuery}
              onOpenStudio={() => setMode('studio')}
            />

            <main className="page-container">
              {!isSearching && <OverviewSection onJumpToItem={handleJumpToItem} />}

              {filteredItems.length === 0 ? (
                <div className="empty-filter-state">
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--color-indigo)' }}>
                    Nenhum elemento corresponde à busca atual.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ marginTop: 16 }}
                    onClick={() => setSearchQuery('')}
                  >
                    Limpar busca
                  </button>
                </div>
              ) : (
                <>
                  <BrandLogoSection items={itemsBySection['marca-logo']} />
                  <ColorPaletteSection items={itemsBySection['paleta-cores']} />
                  <TypographySection items={itemsBySection.tipografia} />
                  <GraphicsSection items={itemsBySection.grafismos} />
                  <PhotographySection items={itemsBySection.fotografia} />
                  <ArtComponentsSection items={itemsBySection['componentes-arte']} />
                  <SocialFormatsSection items={itemsBySection['formatos-sociais']} />
                </>
              )}
            </main>
          </>
        ) : (
          <main className="studio-container">
            <StudioSection />
          </main>
        )}
      </div>
    </div>
  );
}
