import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

export interface InitializeDbOptions {
  dbPath?: string;
}

let dbInstance: Database.Database | null = null;

function resolveSqlFile(filename: string): string {
  const candidates = [
    path.join(__dirname, filename),
    path.resolve(process.cwd(), 'src', 'db', filename),
    path.resolve(process.cwd(), 'server', 'src', 'db', filename),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(`No se encontró el archivo SQL requerido: ${filename}`);
}

const PRESET_THEMES: Array<{
  id: string;
  name: string;
  is_default: number;
  tokens: Record<string, unknown>;
}> = [
  {
    id: 'theme-editorial-normativo',
    name: 'Papel y Tinta Clásica (Normativo)',
    is_default: 1,
    tokens: {
      surfaces: {
        background: '#FAF6EC',
        surface_subtle: '#EFE9D8',
        surface_callout: '#FFFFFF',
        border: '#E6DFCC',
      },
      ink: {
        primary: '#111827',
        secondary: '#262F3F',
        muted: '#525B6B',
        inverse: '#FAF6EC',
      },
      accent: {
        brand: '#C2562E',
        highlight: '#111827',
      },
      typography: {
        pairing_id: 'expressive_display',
        reading_scale: 'standard',
        font_family_serif: '"Fraunces", Georgia, serif',
        font_family_sans: '"Inter", system-ui, sans-serif',
        font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
        scale_ratio: 1.25,
        base_font_size: '16px',
        line_height_reading: 1.65,
        line_height_heading: 1.05,
      },
      spacing: {
        unit: '8px',
        content_max_width: '760px',
        block_gap: '24px',
        page_margin: '48px',
      },
      graphic_style: {
        border_radius: '14px',
        divider_width: '1px',
        divider_style: 'solid',
        callout_style: 'soft_box',
      },
    },
  },
  {
    id: 'theme-editorial-contraste',
    name: 'Editorial Oscura de Alto Contraste',
    is_default: 0,
    tokens: {
      surfaces: {
        background: '#12161F',
        surface_subtle: '#1A202C',
        surface_callout: '#1E2533',
        border: '#2D3748',
      },
      ink: {
        primary: '#F5F2EB',
        secondary: '#D6D1C4',
        muted: '#9CA3AF',
        inverse: '#12161F',
      },
      accent: {
        brand: '#E06D44',
        highlight: '#F0B93B',
      },
      typography: {
        pairing_id: 'high_contrast_mono',
        reading_scale: 'standard',
        font_family_serif: '"Playfair Display", Didot, Georgia, serif',
        font_family_sans: '"Inter", system-ui, sans-serif',
        font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
        scale_ratio: 1.28,
        base_font_size: '16px',
        line_height_reading: 1.68,
        line_height_heading: 1.04,
      },
      spacing: {
        unit: '8px',
        content_max_width: '760px',
        block_gap: '24px',
        page_margin: '48px',
      },
      graphic_style: {
        border_radius: '4px',
        divider_width: '1px',
        divider_style: 'solid',
        callout_style: 'left_accent',
      },
    },
  },
  {
    id: 'theme-editorial-sepia',
    name: 'Sepia y Archivo',
    is_default: 0,
    tokens: {
      surfaces: {
        background: '#F3E9D2',
        surface_subtle: '#E8DCC0',
        surface_callout: '#EFE3C6',
        border: '#C8B896',
      },
      ink: {
        primary: '#2B2118',
        secondary: '#4A3B2C',
        muted: '#6E5A47',
        inverse: '#F3E9D2',
      },
      accent: {
        brand: '#8C3B2B',
        highlight: '#2B2118',
      },
      typography: {
        pairing_id: 'classic_serif',
        reading_scale: 'spacious',
        font_family_serif: '"Newsreader", Georgia, serif',
        font_family_sans: '"Newsreader", Georgia, serif',
        font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
        scale_ratio: 1.22,
        base_font_size: '18px',
        line_height_reading: 1.75,
        line_height_heading: 1.1,
      },
      spacing: {
        unit: '8px',
        content_max_width: '740px',
        block_gap: '28px',
        page_margin: '52px',
      },
      graphic_style: {
        border_radius: '2px',
        divider_width: '2px',
        divider_style: 'double',
        callout_style: 'framed',
      },
    },
  },
  {
    id: 'theme-editorial-minimal',
    name: 'Minimalista Contemporánea',
    is_default: 0,
    tokens: {
      surfaces: {
        background: '#FFFFFF',
        surface_subtle: '#F6F6F6',
        surface_callout: '#FAFAFA',
        border: '#E5E5E5',
      },
      ink: {
        primary: '#0A0A0A',
        secondary: '#262626',
        muted: '#666666',
        inverse: '#FFFFFF',
      },
      accent: {
        brand: '#1F6F54',
        highlight: '#0A0A0A',
      },
      typography: {
        pairing_id: 'classic_serif',
        reading_scale: 'standard',
        font_family_serif: '"Newsreader", Georgia, serif',
        font_family_sans: '"Inter", system-ui, sans-serif',
        font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
        scale_ratio: 1.25,
        base_font_size: '16px',
        line_height_reading: 1.65,
        line_height_heading: 1.06,
      },
      spacing: {
        unit: '8px',
        content_max_width: '760px',
        block_gap: '24px',
        page_margin: '48px',
      },
      graphic_style: {
        border_radius: '0px',
        divider_width: '1px',
        divider_style: 'solid',
        callout_style: 'left_accent',
      },
    },
  },
];

/**
 * Ejecuta migraciones idempotentes sobre bases SQLite preexistentes:
 * 1. Añade issues.cover_json si aún no existe.
 * 2. Amplía la restricción CHECK(block_type IN (...)) de blocks a los 13 tipos literarios/gráficos sin perder datos.
 * 3. Registra los 4 presets de tema si faltan en la tabla themes.
 */
function runMigrations(db: Database.Database): void {
  // 1. Columna cover_json en issues
  const issueCols = db
    .prepare('PRAGMA table_info(issues)')
    .all() as Array<{ name: string }>;

  if (!issueCols.some((c) => c.name === 'cover_json')) {
    db.exec('ALTER TABLE issues ADD COLUMN cover_json TEXT;');
  }

  // Inicializar cover_json por defecto en ediciones antiguas que aún lo tengan NULL
  const issuesWithoutCover = db
    .prepare('SELECT id, title, issue_number FROM issues WHERE cover_json IS NULL')
    .all() as Array<{ id: string; title: string; issue_number: number }>;

  if (issuesWithoutCover.length > 0) {
    const updateCoverStmt = db.prepare('UPDATE issues SET cover_json = ? WHERE id = ?');
    for (const iss of issuesWithoutCover) {
      const firstArt = db
        .prepare('SELECT id FROM articles WHERE issue_id = ? ORDER BY sort_order ASC LIMIT 2')
        .all(iss.id) as Array<{ id: string }>;

      const defaultCover = JSON.stringify({
        layout: 'classic_vertical',
        title: iss.title,
        subtitle: 'Notas sobre producción y diseño editorial digital',
        issue_label: `Año I · N.º ${String(iss.issue_number).padStart(2, '0')}`,
        cover_image: {
          src: '',
          alt: `Portada de ${iss.title}`,
          credit: 'Redacción Mossaico',
        },
        featured_article_ids: firstArt.map((a) => a.id),
      });
      updateCoverStmt.run(defaultCover, iss.id);
    }
  }

  // 2. Ampliar CHECK(block_type) en blocks si proviene del esquema MVP inicial de 5 tipos
  const blocksMaster = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'blocks'")
    .get() as { sql?: string } | undefined;

  if (blocksMaster?.sql && !blocksMaster.sql.includes('epigraph')) {
    db.pragma('foreign_keys = OFF');
    const migrateBlocksTx = db.transaction(() => {
      db.exec(`
        CREATE TABLE blocks_v2 (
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
        INSERT INTO blocks_v2 (id, article_id, block_type, content, sort_order)
          SELECT id, article_id, block_type, content, sort_order FROM blocks;
        DROP TABLE blocks;
        ALTER TABLE blocks_v2 RENAME TO blocks;
        CREATE INDEX IF NOT EXISTS idx_blocks_article ON blocks(article_id, sort_order);
      `);
    });
    migrateBlocksTx();
    db.pragma('foreign_keys = ON');
  }

  // 3. Asegurar los 4 presets de tema
  const insertThemeStmt = db.prepare(
    'INSERT OR IGNORE INTO themes (id, name, tokens_json, is_default) VALUES (?, ?, ?, ?)'
  );
  for (const preset of PRESET_THEMES) {
    insertThemeStmt.run(
      preset.id,
      preset.name,
      JSON.stringify(preset.tokens),
      preset.is_default
    );
  }
}

export function getDb(options?: InitializeDbOptions): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const defaultDbPath = path.resolve(process.cwd(), 'data', 'mossaico.sqlite');
  const targetPath = options?.dbPath || process.env.MOSSAICO_DB_PATH || defaultDbPath;

  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new Database(targetPath);

  db.pragma('foreign_keys = ON');
  if (targetPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  const schemaSql = fs.readFileSync(resolveSqlFile('schema.sql'), 'utf-8');
  db.exec(schemaSql);

  const pubCountRow = db
    .prepare('SELECT COUNT(*) as count FROM publications')
    .get() as { count: number };

  if (pubCountRow.count === 0) {
    const seedSql = fs.readFileSync(resolveSqlFile('seed.sql'), 'utf-8');
    const runSeed = db.transaction(() => {
      db.exec(seedSql);
    });
    runSeed();
  } else {
    runMigrations(db);
  }

  dbInstance = db;
  return dbInstance;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
