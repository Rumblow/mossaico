/**
 * Contratos TypeScript estrictos del dominio editorial Mossaico (MVP + escalabilidad multi-proyecto/tema)
 */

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

export interface Issue {
  id: string;
  publication_id: string;
  title: string;
  issue_number: number;
  status: IssueStatus;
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

export type BlockType = 'subheading' | 'paragraph' | 'quote' | 'callout' | 'image';

export interface ImageBlockContent {
  src: string;
  alt: string;
  caption?: string;
  credit: string;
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
  articles: Article[];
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
