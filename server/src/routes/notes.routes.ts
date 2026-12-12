import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db/connection';
import { sanitizeCleanText } from '../services/validationService';

const router = Router();

interface NoteRow {
  id: string;
  article_id: string;
  body: string;
  created_at: string;
}

// GET /api/notes?articleId=... -> Lista las notas de síntesis asociadas a un artículo
router.get('/', (req, res) => {
  const db = getDb();
  const { articleId } = req.query;

  if (typeof articleId !== 'string' || !articleId.trim()) {
    res.status(400).json({ error: 'El parámetro "articleId" es obligatorio.' });
    return;
  }

  const notes = db
    .prepare('SELECT * FROM source_notes WHERE article_id = ? ORDER BY created_at ASC, id ASC')
    .all(articleId);

  res.json(notes);
});

// POST /api/notes -> Crea una nota de síntesis vinculada a un artículo
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { article_id, body } = req.body;

    if (!article_id || typeof article_id !== 'string') {
      res.status(400).json({ error: 'El campo "article_id" es obligatorio.' });
      return;
    }

    const articleExists = db.prepare('SELECT id FROM articles WHERE id = ?').get(article_id);
    if (!articleExists) {
      res.status(404).json({ error: 'Artículo asociado no encontrado.' });
      return;
    }

    const cleanBody = sanitizeCleanText(body, 'body').trim();
    const id = `note-${crypto.randomUUID().slice(0, 8)}`;

    const tx = db.transaction(() => {
      db.prepare('INSERT INTO source_notes (id, article_id, body) VALUES (?, ?, ?)').run(
        id,
        article_id,
        cleanBody
      );
      db.prepare('UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(article_id);
    });

    tx();

    const created = db.prepare('SELECT * FROM source_notes WHERE id = ?').get(id);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// PATCH /api/notes/:id -> Actualiza el cuerpo de una nota de síntesis
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM source_notes WHERE id = ?')
      .get(req.params.id) as NoteRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Nota de síntesis no encontrada.' });
      return;
    }

    const cleanBody = sanitizeCleanText(req.body.body, 'body').trim();

    const tx = db.transaction(() => {
      db.prepare('UPDATE source_notes SET body = ? WHERE id = ?').run(cleanBody, existing.id);
      db.prepare('UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
        existing.article_id
      );
    });

    tx();

    const updated = db.prepare('SELECT * FROM source_notes WHERE id = ?').get(existing.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// DELETE /api/notes/:id -> Elimina una nota de síntesis
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, article_id FROM source_notes WHERE id = ?')
    .get(req.params.id) as { id: string; article_id: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Nota de síntesis no encontrada.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare('DELETE FROM source_notes WHERE id = ?').run(existing.id);
    db.prepare('UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
      existing.article_id
    );
  });

  tx();
  res.status(204).send();
});

export default router;
