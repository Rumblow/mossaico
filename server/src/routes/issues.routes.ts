import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db/connection';
import { normalizeAndReorder } from '../services/reorderService';
import {
  IssueStatus,
  sanitizeCleanText,
  VALID_ISSUE_STATUSES,
} from '../services/validationService';

const router = Router();

interface IssueRow {
  id: string;
  publication_id: string;
  title: string;
  issue_number: number;
  status: IssueStatus;
  created_at: string;
}

interface PublicationRow {
  id: string;
  title: string;
  slug: string;
  active_theme_id: string;
  created_at: string;
}

interface ThemeRow {
  id: string;
  name: string;
  tokens_json: string;
  is_default: number | boolean;
}

function hydrateIssueBundle(issueId?: string) {
  const db = getDb();

  const issue = (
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
  ) as IssueRow | undefined;

  if (!issue) {
    return null;
  }

  const publication = db
    .prepare('SELECT * FROM publications WHERE id = ?')
    .get(issue.publication_id) as PublicationRow;

  const rawTheme = db
    .prepare('SELECT * FROM themes WHERE id = ?')
    .get(publication.active_theme_id) as ThemeRow;

  const theme = {
    id: rawTheme.id,
    name: rawTheme.name,
    tokens_json: rawTheme.tokens_json,
    tokens: JSON.parse(rawTheme.tokens_json),
    is_default: Boolean(rawTheme.is_default),
  };

  const articles = db
    .prepare(
      `SELECT a.*,
              (SELECT COUNT(*) FROM blocks b WHERE b.article_id = a.id) AS block_count,
              (SELECT COUNT(*) FROM source_notes n WHERE n.article_id = a.id) AS note_count
       FROM articles a
       WHERE a.issue_id = ?
       ORDER BY a.sort_order ASC, a.id ASC`
    )
    .all(issue.id);

  return {
    issue,
    publication,
    theme,
    articles,
  };
}

// GET /api/issues -> Lista todas las ediciones
router.get('/', (_req, res) => {
  const db = getDb();
  const issues = db
    .prepare('SELECT * FROM issues ORDER BY issue_number DESC, created_at DESC')
    .all();
  res.json(issues);
});

// GET /api/issues/active -> Obtiene la edición activa con publicación, tema y sumario de artículos
router.get('/active', (_req, res) => {
  const bundle = hydrateIssueBundle();
  if (!bundle) {
    res.status(404).json({ error: 'No existe ninguna edición registrada.' });
    return;
  }
  res.json(bundle);
});

// GET /api/issues/:id -> Obtiene una edición específica con publicación, tema y artículos
router.get('/:id', (req, res) => {
  const bundle = hydrateIssueBundle(req.params.id);
  if (!bundle) {
    res.status(404).json({ error: 'Edición no encontrada.' });
    return;
  }
  res.json(bundle);
});

// POST /api/issues -> Crea una nueva edición asociada a la publicación activa
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { title, issue_number, status = 'draft', publication_id } = req.body;

    const cleanTitle = sanitizeCleanText(title, 'title');
    if (!VALID_ISSUE_STATUSES.includes(status)) {
      res.status(400).json({ error: `Estado de edición inválido: ${status}` });
      return;
    }

    const pub = (
      publication_id
        ? db.prepare('SELECT id FROM publications WHERE id = ?').get(publication_id)
        : db.prepare('SELECT id FROM publications ORDER BY created_at ASC LIMIT 1').get()
    ) as { id: string } | undefined;

    if (!pub) {
      res.status(400).json({ error: 'No existe una publicación base configurada.' });
      return;
    }

    const nextNumberRow = db
      .prepare('SELECT COALESCE(MAX(issue_number), 0) + 1 AS next_num FROM issues WHERE publication_id = ?')
      .get(pub.id) as { next_num: number };

    const parsedNumber =
      typeof issue_number === 'number' && Number.isInteger(issue_number) && issue_number > 0
        ? issue_number
        : nextNumberRow.next_num;

    const id = `issue-${crypto.randomUUID().slice(0, 8)}`;

    const tx = db.transaction(() => {
      if (status === 'in_progress') {
        db.prepare(
          "UPDATE issues SET status = 'draft' WHERE publication_id = ? AND status = 'in_progress'"
        ).run(pub.id);
      }

      db.prepare(
        'INSERT INTO issues (id, publication_id, title, issue_number, status) VALUES (?, ?, ?, ?, ?)'
      ).run(id, pub.id, cleanTitle.trim(), parsedNumber, status);
    });

    tx();
    res.status(201).json(hydrateIssueBundle(id));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// PATCH /api/issues/:id -> Actualiza metadatos de la edición activa
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM issues WHERE id = ?')
      .get(req.params.id) as IssueRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Edición no encontrada.' });
      return;
    }

    const nextTitle =
      req.body.title !== undefined
        ? sanitizeCleanText(req.body.title, 'title').trim()
        : existing.title;

    const nextNumber =
      req.body.issue_number !== undefined ? Number(req.body.issue_number) : existing.issue_number;

    if (!Number.isInteger(nextNumber) || nextNumber <= 0) {
      res.status(400).json({ error: 'El número de edición debe ser un entero positivo.' });
      return;
    }

    const nextStatus: IssueStatus =
      req.body.status !== undefined ? req.body.status : existing.status;

    if (!VALID_ISSUE_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: `Estado de edición inválido: ${nextStatus}` });
      return;
    }

    const tx = db.transaction(() => {
      if (nextStatus === 'in_progress') {
        db.prepare(
          "UPDATE issues SET status = 'draft' WHERE publication_id = ? AND id != ? AND status = 'in_progress'"
        ).run(existing.publication_id, existing.id);
      }

      db.prepare(
        'UPDATE issues SET title = ?, issue_number = ?, status = ? WHERE id = ?'
      ).run(nextTitle, nextNumber, nextStatus, existing.id);
    });

    tx();
    res.json(hydrateIssueBundle(existing.id));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// PUT /api/issues/:id/articles/reorder -> Reordena transaccionalmente el índice de artículos
router.put('/:id/articles/reorder', (req, res) => {
  try {
    const db = getDb();
    const { orderedIds } = req.body as { orderedIds?: string[] };

    if (!Array.isArray(orderedIds)) {
      res.status(400).json({ error: 'Se requiere un arreglo "orderedIds" con los IDs de artículos.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM issues WHERE id = ?').get(req.params.id);
    if (!exists) {
      res.status(404).json({ error: 'Edición no encontrada.' });
      return;
    }

    normalizeAndReorder(db, 'articles', req.params.id, orderedIds);
    res.json(hydrateIssueBundle(req.params.id));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

export default router;
