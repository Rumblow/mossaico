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
