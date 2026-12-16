import type { ReactNode } from 'react';
import type { CatalogItemMeta } from '../types/catalog';
import { DosAndDonts } from './DosAndDonts';

interface CatalogCardProps {
  meta: CatalogItemMeta;
  children: ReactNode;
}

export function CatalogCard({ meta, children }: CatalogCardProps) {
  return (
    <article id={`item-${meta.id}`} className="catalog-card">
      <header className="card-header">
        <div>
          <div className="card-meta-row">
            <span className="card-code">{meta.code}</span>
            {meta.tags.map((tag) => (
              <span className="card-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <h3 className="card-title">{meta.title}</h3>
          <p className="card-subtitle">{meta.subtitle}</p>
        </div>
      </header>

      <div className="card-body">
        <div className="card-rationale">
          <strong>Racional editorial: </strong>
          {meta.rationale}
        </div>

        <div>{children}</div>

        <DosAndDonts rules={meta.rules} />
      </div>
    </article>
  );
}
