-- Esquema base Mossaico (SQL estándar compatible con SQLite y PostgreSQL)

-- Tabla: themes (Identidad visual y tokens de maquetación)
CREATE TABLE IF NOT EXISTS themes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tokens_json TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE
);

-- Tabla: publications (Publicación o proyecto editorial raíz)
CREATE TABLE IF NOT EXISTS publications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    active_theme_id TEXT NOT NULL REFERENCES themes(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: issues (Edición o entrega periódica con portada estructurada cover_json)
CREATE TABLE IF NOT EXISTS issues (
    id TEXT PRIMARY KEY,
    publication_id TEXT NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    issue_number INTEGER NOT NULL,
    status TEXT CHECK(status IN ('draft', 'in_progress', 'published')) NOT NULL DEFAULT 'draft',
    cover_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: articles (Piezas editoriales individuales)
CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    issue_id TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    thesis TEXT,
    status TEXT CHECK(status IN ('idea', 'draft', 'ready')) NOT NULL DEFAULT 'idea',
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: blocks (Catálogo ampliado de unidades semánticas literarias y de organización gráfica)
CREATE TABLE IF NOT EXISTS blocks (
    id TEXT PRIMARY KEY,
    article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    block_type TEXT CHECK(block_type IN (
        'subheading',
        'paragraph',
        'quote',
        'callout',
        'image',
        'epigraph',
        'dropcap_paragraph',
        'interview_qa',
        'marginalia',
        'divider',
        'gallery',
        'spec_sheet',
        'two_column'
    )) NOT NULL,
    content TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

-- Tabla: source_notes (Notas de síntesis vinculadas a la pieza)
CREATE TABLE IF NOT EXISTS source_notes (
    id TEXT PRIMARY KEY,
    article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices operacionales para optimización de consultas
CREATE INDEX IF NOT EXISTS idx_issues_publication ON issues(publication_id);
CREATE INDEX IF NOT EXISTS idx_articles_issue ON articles(issue_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_blocks_article ON blocks(article_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_source_notes_article ON source_notes(article_id);
