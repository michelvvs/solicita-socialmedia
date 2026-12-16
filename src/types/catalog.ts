export type SectionId =
  | 'visao-geral'
  | 'marca-logo'
  | 'paleta-cores'
  | 'tipografia'
  | 'grafismos'
  | 'fotografia'
  | 'componentes-arte'
  | 'formatos-sociais';

export interface DoDontItem {
  doText: string;
  dontText: string;
}

export interface CatalogItemMeta {
  id: string;
  sectionId: Exclude<SectionId, 'visao-geral'>;
  sectionLabel: string;
  code: string;
  title: string;
  subtitle: string;
  rationale: string;
  tags: string[];
  rules: DoDontItem[];
}
