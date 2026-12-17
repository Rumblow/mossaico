import express from 'express';
import cors from 'cors';
import { getDb } from './db/connection';
import issuesRoutes from './routes/issues.routes';
import articlesRoutes from './routes/articles.routes';
import blocksRoutes from './routes/blocks.routes';
import notesRoutes from './routes/notes.routes';
import themesRoutes from './routes/themes.routes';

// Inicializa conexión SQLite, esquema, migraciones y seed si la base está vacía
getDb();

const app = express();

app.use(cors());
app.use(express.json({ limit: '30mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'mossaico-server', timestamp: new Date().toISOString() });
});

app.use('/api/issues', issuesRoutes);
app.use('/api/articles', articlesRoutes);
app.use('/api/blocks', blocksRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/themes', themesRoutes);

// Endpoint dedicado /api/export: árbol relacional completo (con cover_json hidratado) para auditoría y exportación HTML/JSON
app.get(['/api/export', '/api/export/issues/:id'], (req, res) => {
  const db = getDb();
  const issueId =
    req.params.id || (typeof req.query.issueId === 'string' ? req.query.issueId : undefined);

  const rawIssue = (
    issueId
      ? db.prepare('SELECT * FROM issues WHERE id = ?').get(issueId)
      : db
          .prepare(
            `SELECT * FROM issues
             ORDER BY CASE status WHEN 'in_progress' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END,
                      issue_number DESC, created_at DESC
             LIMIT 1`
          )
          .get()
  ) as
    | {
        id: string;
        publication_id: string;
        title: string;
        issue_number: number;
        status: string;
        cover_json: string | null;
        created_at: string;
      }
    | undefined;

  if (!rawIssue) {
    res.status(404).json({ error: 'Edición no encontrada para exportación.' });
    return;
  }

  let parsedCover = null;
  if (rawIssue.cover_json) {
    try {
      parsedCover = JSON.parse(rawIssue.cover_json);
    } catch {
      parsedCover = null;
    }
  }

  const issue = {
    ...rawIssue,
    cover: parsedCover,
  };

  const publication = db
    .prepare('SELECT * FROM publications WHERE id = ?')
    .get(issue.publication_id) as {
    id: string;
    title: string;
    slug: string;
    active_theme_id: string;
    created_at: string;
  };

  const rawTheme = db
    .prepare('SELECT * FROM themes WHERE id = ?')
    .get(publication.active_theme_id) as {
    id: string;
    name: string;
    tokens_json: string;
    is_default: number;
  };

  const rawArticles = db
    .prepare('SELECT * FROM articles WHERE issue_id = ? ORDER BY sort_order ASC, id ASC')
    .all(issue.id) as Array<{
    id: string;
    issue_id: string;
    title: string;
    thesis: string | null;
    status: string;
    sort_order: number;
    updated_at: string;
  }>;

  const blocksStmt = db.prepare(
    'SELECT * FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC'
  );
  const notesStmt = db.prepare(
    'SELECT * FROM source_notes WHERE article_id = ? ORDER BY created_at ASC, id ASC'
  );

  const articles = rawArticles.map((art) => ({
    ...art,
    blocks: blocksStmt.all(art.id),
    source_notes: notesStmt.all(art.id),
  }));

  res.json({
    exported_at: new Date().toISOString(),
    schema_version: '1.1.0',
    publication,
    theme: {
      id: rawTheme.id,
      name: rawTheme.name,
      tokens_json: rawTheme.tokens_json,
      tokens: JSON.parse(rawTheme.tokens_json),
      is_default: Boolean(rawTheme.is_default),
    },
    issue,
    articles,
  });
});

const PORT = Number(process.env.PORT) || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[Mossaico Server] API editorial escuchando en http://localhost:${PORT}/api`);
  });
}

export default app;
