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

  // Activar integridad referencial (ON DELETE CASCADE) y WAL para concurrencia limpia
  db.pragma('foreign_keys = ON');
  if (targetPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  const schemaSql = fs.readFileSync(resolveSqlFile('schema.sql'), 'utf-8');
  db.exec(schemaSql);

  const themeCountRow = db
    .prepare('SELECT COUNT(*) as count FROM themes')
    .get() as { count: number };

  if (themeCountRow.count === 0) {
    const seedSql = fs.readFileSync(resolveSqlFile('seed.sql'), 'utf-8');
    const runSeed = db.transaction(() => {
      db.exec(seedSql);
    });
    runSeed();
  } else {
    // Sincroniza el tema por defecto "Normativo" si aún conserva los tokens previos a design.md
    const legacyTheme = db
      .prepare("SELECT id, tokens_json FROM themes WHERE id = 'theme-editorial-normativo'")
      .get() as { id: string; tokens_json: string } | undefined;

    if (legacyTheme && legacyTheme.tokens_json.includes('#F8FAFC')) {
      const updatedTokens = JSON.stringify({
        surfaces: {
          background: '#FAF6EC',
          surface_subtle: '#EFE9D8',
          surface_callout: '#E6DFCC',
          border: '#111827',
        },
        ink: {
          primary: '#111827',
          secondary: '#262F3F',
          muted: '#424B5A',
          inverse: '#FAF6EC',
        },
        accent: {
          brand: '#C2562E',
          highlight: '#111827',
        },
        typography: {
          font_family_serif: '"Fraunces", Georgia, serif',
          font_family_sans: '"Inter", system-ui, sans-serif',
          font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
          scale_ratio: 1.25,
          base_font_size: '16px',
          line_height_reading: 1.62,
          line_height_heading: 1.02,
        },
        spacing: {
          unit: '8px',
          content_max_width: '720px',
          block_gap: '24px',
          page_margin: '48px',
        },
      });

      db.prepare("UPDATE themes SET name = 'Normativo', tokens_json = ? WHERE id = ?").run(
        updatedTokens,
        legacyTheme.id
      );
    }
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
