import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db/connection';
import { normalizeAndReorder } from '../services/reorderService';
import {
  ArticleStatus,
  sanitizeCleanText,
  VALID_ARTICLE_STATUSES,
} from '../services/validationService';

const router = Router();

interface ArticleRow {
  id: string;
  issue_id: string;
  title: string;
  thesis: string | null;
  status: ArticleStatus;
  sort_order: number;
  updated_at: string;
}

function hydrateArticleDetail(articleId: string) {
  const db = getDb();
  const article = db
    .prepare('SELECT * FROM articles WHERE id = ?')
    .get(articleId) as ArticleRow | undefined;

  if (!article) {
    return null;
  }

  const issue = db
    .prepare('SELECT * FROM issues WHERE id = ?')
    .get(article.issue_id) as { id: string; publication_id: string; title: string; issue_number: number; status: string };

  const publication = db
    .prepare('SELECT * FROM publications WHERE id = ?')
    .get(issue.publication_id) as { id: string; title: string; slug: string; active_theme_id: string };

  const rawTheme = db
    .prepare('SELECT * FROM themes WHERE id = ?')
    .get(publication.active_theme_id) as { id: string; name: string; tokens_json: string; is_default: number };

  const blocks = db
    .prepare('SELECT * FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC')
    .all(article.id);

  const source_notes = db
    .prepare('SELECT * FROM source_notes WHERE article_id = ? ORDER BY created_at ASC, id ASC')
    .all(article.id);

  return {
    article,
    issue,
    publication,
    theme: {
      id: rawTheme.id,
      name: rawTheme.name,
      tokens_json: rawTheme.tokens_json,
      tokens: JSON.parse(rawTheme.tokens_json),
      is_default: Boolean(rawTheme.is_default),
    },
    blocks,
    source_notes,
  };
}

// GET /api/articles?issueId=... -> Lista artículos (opcionalmente filtrados por edición)
router.get('/', (req, res) => {
  const db = getDb();
  const { issueId } = req.query;

  if (typeof issueId === 'string' && issueId.trim()) {
    const rows = db
      .prepare('SELECT * FROM articles WHERE issue_id = ? ORDER BY sort_order ASC, id ASC')
      .all(issueId);
    res.json(rows);
    return;
  }

  const rows = db.prepare('SELECT * FROM articles ORDER BY sort_order ASC, id ASC').all();
  res.json(rows);
});

// GET /api/articles/:id -> Detalle completo para el Taller de Redacción (artículo + bloques + notas + tema)
router.get('/:id', (req, res) => {
  const detail = hydrateArticleDetail(req.params.id);
  if (!detail) {
    res.status(404).json({ error: 'Artículo no encontrado.' });
    return;
  }
  res.json(detail);
});

// POST /api/articles -> Crea un nuevo artículo al final del índice de la edición
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { issue_id, title, thesis = '', status = 'idea', createInitialBlock = true } = req.body;

    if (!issue_id || typeof issue_id !== 'string') {
      res.status(400).json({ error: 'El campo "issue_id" es obligatorio.' });
      return;
    }

    const issueExists = db.prepare('SELECT id FROM issues WHERE id = ?').get(issue_id);
    if (!issueExists) {
      res.status(404).json({ error: 'La edición especificada no existe.' });
      return;
    }

    const cleanTitle = sanitizeCleanText(title, 'title').trim();
    const cleanThesis = thesis !== null && thesis !== undefined ? sanitizeCleanText(String(thesis), 'thesis', true).trim() : '';

    if (!VALID_ARTICLE_STATUSES.includes(status)) {
      res.status(400).json({ error: `Estado de artículo inválido: ${status}` });
      return;
    }

    const id = `art-${crypto.randomUUID().slice(0, 8)}`;

    const tx = db.transaction(() => {
      const nextOrderRow = db
        .prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM articles WHERE issue_id = ?')
        .get(issue_id) as { next_order: number };

      db.prepare(
        'INSERT INTO articles (id, issue_id, title, thesis, status, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, issue_id, cleanTitle, cleanThesis, status, nextOrderRow.next_order);

      if (createInitialBlock) {
        const blockId = `blk-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare(
          'INSERT INTO blocks (id, article_id, block_type, content, sort_order) VALUES (?, ?, ?, ?, ?)'
        ).run(blockId, id, 'paragraph', '', 0);
      }

      normalizeAndReorder(db, 'articles', issue_id);
    });

    tx();
    res.status(201).json(hydrateArticleDetail(id));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// PATCH /api/articles/:id -> Actualiza título, tesis o estado editorial (idea | draft | ready)
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM articles WHERE id = ?')
      .get(req.params.id) as ArticleRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Artículo no encontrado.' });
      return;
    }

    const nextTitle =
      req.body.title !== undefined
        ? sanitizeCleanText(req.body.title, 'title').trim()
        : existing.title;

    const nextThesis =
      req.body.thesis !== undefined
        ? req.body.thesis === null
          ? ''
          : sanitizeCleanText(req.body.thesis, 'thesis', true)
        : existing.thesis ?? '';

    const nextStatus: ArticleStatus =
      req.body.status !== undefined ? req.body.status : existing.status;

    if (!VALID_ARTICLE_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: `Estado de artículo inválido: ${nextStatus}` });
      return;
    }

    db.prepare(
      'UPDATE articles SET title = ?, thesis = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(nextTitle, nextThesis, nextStatus, existing.id);

    const updated = db.prepare('SELECT * FROM articles WHERE id = ?').get(existing.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// DELETE /api/articles/:id -> Elimina artículo (CASCADE borra bloques y notas) y compacta sort_order
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, issue_id FROM articles WHERE id = ?')
    .get(req.params.id) as { id: string; issue_id: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Artículo no encontrado.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare('DELETE FROM articles WHERE id = ?').run(existing.id);
    normalizeAndReorder(db, 'articles', existing.issue_id);
  });

  tx();
  res.status(204).send();
});

// PUT /api/articles/:id/blocks/reorder -> Reordena transaccionalmente los bloques del artículo
router.put('/:id/blocks/reorder', (req, res) => {
  try {
    const db = getDb();
    const { orderedIds } = req.body as { orderedIds?: string[] };

    if (!Array.isArray(orderedIds)) {
      res.status(400).json({ error: 'Se requiere un arreglo "orderedIds" con los IDs de bloques.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM articles WHERE id = ?').get(req.params.id);
    if (!exists) {
      res.status(404).json({ error: 'Artículo no encontrado.' });
      return;
    }

    normalizeAndReorder(db, 'blocks', req.params.id, orderedIds);
    const blocks = db
      .prepare('SELECT * FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC')
      .all(req.params.id);
    res.json(blocks);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

export default router;
