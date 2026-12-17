/**
 * Contratos TypeScript estrictos del dominio editorial Mossaico
 * (Portada estructurada, presets de tema y pares tipográficos, y catálogo de 13 bloques semánticos)
 */

export type TypographyPairingId =
  | 'classic_serif'
  | 'high_contrast_mono'
  | 'expressive_display';

export type ReadingScaleId = 'compact' | 'standard' | 'spacious';

export interface ThemeGraphicStyle {
  border_radius: string;
  divider_width: string;
  divider_style: 'solid' | 'double' | 'dashed';
  callout_style: 'soft_box' | 'left_accent' | 'framed';
}

export interface ThemeTokens {
  surfaces: {
    background: string;
    surface_subtle: string;
    surface_callout: string;
    border: string;
  };
  ink: {
    primary: string;
    secondary: string;
    muted: string;
    inverse: string;
  };
  accent: {
    brand: string;
    highlight: string;
  };
  typography: {
    pairing_id?: TypographyPairingId;
    reading_scale?: ReadingScaleId;
    font_family_serif: string;
    font_family_sans: string;
    font_family_mono: string;
    scale_ratio: number;
    base_font_size: string;
    line_height_reading: number;
    line_height_heading: number;
  };
  spacing: {
    unit: string;
    content_max_width: string;
    block_gap: string;
    page_margin: string;
  };
  graphic_style?: ThemeGraphicStyle;
}

export interface Theme {
  id: string;
  name: string;
  tokens_json: string;
  tokens?: ThemeTokens;
  is_default: boolean;
}

export interface Publication {
  id: string;
  title: string;
  slug: string;
  active_theme_id: string;
  created_at: string;
}

export type IssueStatus = 'draft' | 'in_progress' | 'published';

export type IssueCoverLayout =
  | 'classic_vertical'
  | 'bleed_image'
  | 'minimal_typographic';

export interface IssueCoverConfig {
  layout: IssueCoverLayout;
  title: string;
  subtitle: string;
  issue_label: string;
  cover_image: {
    src: string;
    alt: string;
    credit: string;
  };
  featured_article_ids: string[];
}

export interface Issue {
  id: string;
  publication_id: string;
  title: string;
  issue_number: number;
  status: IssueStatus;
  cover_json?: string | null;
  cover?: IssueCoverConfig | null;
  created_at: string;
}

export type ArticleStatus = 'idea' | 'draft' | 'ready';

export interface Article {
  id: string;
  issue_id: string;
  title: string;
  thesis: string | null;
  status: ArticleStatus;
  sort_order: number;
  updated_at: string;
  block_count?: number;
  note_count?: number;
}

export type BlockType =
  | 'subheading'
  | 'paragraph'
  | 'quote'
  | 'callout'
  | 'image'
  | 'epigraph'
  | 'dropcap_paragraph'
  | 'interview_qa'
  | 'marginalia'
  | 'divider'
  | 'gallery'
  | 'spec_sheet'
  | 'two_column';

export interface ImageBlockContent {
  src: string;
  alt: string;
  caption?: string;
  credit: string;
}

export interface EpigraphBlockContent {
  text: string;
  attribution?: string;
}

export interface InterviewQaBlockContent {
  question: string;
  answer: string;
  speaker?: string;
}

export interface MarginaliaBlockContent {
  label?: string;
  body: string;
}

export type DividerVariant = 'line' | 'ornament' | 'space';

export interface DividerBlockContent {
  variant: DividerVariant;
}

export interface GalleryItem {
  src: string;
  alt: string;
}

export interface GalleryBlockContent {
  columns: 2 | 3;
  items: GalleryItem[];
  caption?: string;
  credit?: string;
}

export interface SpecSheetRow {
  label: string;
  value: string;
}

export interface SpecSheetBlockContent {
  title?: string;
  rows: SpecSheetRow[];
}

export interface TwoColumnBlockContent {
  left: string;
  right: string;
}

export interface Block {
  id: string;
  article_id: string;
  block_type: BlockType;
  content: string;
  sort_order: number;
}

export interface SourceNote {
  id: string;
  article_id: string;
  body: string;
  created_at: string;
}

/* DTOs compuestos para respuestas hidratadas de la API */

export interface IssueBundleResponse {
  issue: Issue;
  publication: Publication;
  theme: Theme;
  available_themes?: Theme[];
  articles: Article[];
}

export interface ThemesListResponse {
  active_theme_id: string | null;
  publication_id: string | null;
  themes: Theme[];
}

export interface ArticleWorkshopResponse {
  article: Article;
  issue: Issue;
  publication: Publication;
  theme: Theme;
  blocks: Block[];
  source_notes: SourceNote[];
}

export interface ExportedArticleNode extends Article {
  blocks: Block[];
  source_notes: SourceNote[];
}

export interface IssueExportTree {
  exported_at: string;
  schema_version: string;
  publication: Publication;
  theme: Theme;
  issue: Issue;
  articles: ExportedArticleNode[];
}

export interface EditorialAuditFinding {
  severity: 'error' | 'warning' | 'info';
  articleId?: string;
  articleTitle?: string;
  message: string;
}
