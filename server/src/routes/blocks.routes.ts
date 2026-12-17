import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db/connection';
import { moveAdjacentItem, normalizeAndReorder } from '../services/reorderService';
import {
  BlockType,
  getDefaultBlockPayload,
  VALID_BLOCK_TYPES,
  validateAndSerializeBlockContent,
} from '../services/validationService';

const router = Router();

interface BlockRow {
  id: string;
  article_id: string;
  block_type: BlockType;
  content: string;
  sort_order: number;
}

const PLAIN_TEXT_BLOCK_TYPES = new Set<BlockType>([
  'subheading',
  'paragraph',
  'dropcap_paragraph',
  'quote',
  'callout',
]);

function extractPlainTextFromStructuredBlock(blockType: BlockType, rawContent: string): string {
  if (PLAIN_TEXT_BLOCK_TYPES.has(blockType)) {
    return rawContent;
  }
  try {
    const parsed = JSON.parse(rawContent) as Record<string, unknown>;
    return (
      (typeof parsed.text === 'string' && parsed.text) ||
      (typeof parsed.body === 'string' && parsed.body) ||
      (typeof parsed.caption === 'string' && parsed.caption) ||
      (typeof parsed.question === 'string' && parsed.question) ||
      (typeof parsed.left === 'string' && parsed.left) ||
      ''
    );
  } catch {
    return '';
  }
}

router.get('/', (req, res) => {
  const db = getDb();
  const { articleId } = req.query;

  if (typeof articleId !== 'string' || !articleId.trim()) {
    res.status(400).json({ error: 'El parámetro "articleId" es obligatorio.' });
    return;
  }

  const blocks = db
    .prepare('SELECT * FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC')
    .all(articleId);

  res.json(blocks);
});

router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { article_id, block_type, content, after_block_id } = req.body;

    if (!article_id || typeof article_id !== 'string') {
      res.status(400).json({ error: 'El campo "article_id" es obligatorio.' });
      return;
    }

    if (!VALID_BLOCK_TYPES.includes(block_type)) {
      res.status(400).json({
        error: `Tipo de bloque no soportado: "${block_type}". Tipos válidos: ${VALID_BLOCK_TYPES.join(', ')}`,
      });
      return;
    }

    const articleExists = db.prepare('SELECT id FROM articles WHERE id = ?').get(article_id);
    if (!articleExists) {
      res.status(404).json({ error: 'Artículo asociado no encontrado.' });
      return;
    }

    const defaultContent = getDefaultBlockPayload(block_type);
    const serializedContent = validateAndSerializeBlockContent(
      block_type,
      content !== undefined ? content : defaultContent
    );

    const newId = `blk-${crypto.randomUUID().slice(0, 8)}`;

    const tx = db.transaction(() => {
      const currentRows = db
        .prepare('SELECT id FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC')
        .all(article_id) as { id: string }[];

      const currentIds = currentRows.map((r) => r.id);

      db.prepare(
        'INSERT INTO blocks (id, article_id, block_type, content, sort_order) VALUES (?, ?, ?, ?, ?)'
      ).run(newId, article_id, block_type, serializedContent, currentIds.length);

      if (after_block_id && typeof after_block_id === 'string') {
        const idx = currentIds.indexOf(after_block_id);
        if (idx !== -1) {
          currentIds.splice(idx + 1, 0, newId);
        } else {
          currentIds.push(newId);
        }
      } else {
        currentIds.push(newId);
      }

      normalizeAndReorder(db, 'blocks', article_id, currentIds);
    });

    tx();

    const created = db.prepare('SELECT * FROM blocks WHERE id = ?').get(newId);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM blocks WHERE id = ?')
      .get(req.params.id) as BlockRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Bloque no encontrado.' });
      return;
    }

    const nextType: BlockType =
      req.body.block_type !== undefined ? req.body.block_type : existing.block_type;

    if (!VALID_BLOCK_TYPES.includes(nextType)) {
      res.status(400).json({
        error: `Tipo de bloque no soportado: "${nextType}".`,
      });
      return;
    }

    let rawContent: unknown = req.body.content !== undefined ? req.body.content : existing.content;

    // Adaptación limpia al mutar entre tipos de bloque de texto y tipos estructurados JSON
    if (req.body.content === undefined && nextType !== existing.block_type) {
      const seedText = extractPlainTextFromStructuredBlock(existing.block_type, existing.content);
      if (PLAIN_TEXT_BLOCK_TYPES.has(nextType)) {
        rawContent = seedText;
      } else if (nextType === 'epigraph') {
        rawContent = { text: seedText, attribution: '' };
      } else if (nextType === 'marginalia') {
        rawContent = { label: 'Nota al margen', body: seedText };
      } else if (nextType === 'interview_qa') {
        rawContent = { question: seedText, answer: '', speaker: '' };
      } else if (nextType === 'two_column') {
        rawContent = { left: seedText, right: '' };
      } else if (nextType === 'image') {
        rawContent = { src: '', alt: seedText.slice(0, 140), caption: '', credit: '' };
      } else {
        rawContent = getDefaultBlockPayload(nextType);
      }
    }

    const serializedContent = validateAndSerializeBlockContent(nextType, rawContent);

    const tx = db.transaction(() => {
      db.prepare('UPDATE blocks SET block_type = ?, content = ? WHERE id = ?').run(
        nextType,
        serializedContent,
        existing.id
      );
      db.prepare('UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
        existing.article_id
      );
    });

    tx();

    const updated = db.prepare('SELECT * FROM blocks WHERE id = ?').get(existing.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post('/:id/move', (req, res) => {
  try {
    const db = getDb();
    const { direction } = req.body as { direction?: 'up' | 'down' };

    if (direction !== 'up' && direction !== 'down') {
      res.status(400).json({ error: 'La dirección debe ser "up" o "down".' });
      return;
    }

    const existing = db
      .prepare('SELECT id, article_id FROM blocks WHERE id = ?')
      .get(req.params.id) as { id: string; article_id: string } | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Bloque no encontrado.' });
      return;
    }

    moveAdjacentItem(db, 'blocks', existing.article_id, existing.id, direction);
    const blocks = db
      .prepare('SELECT * FROM blocks WHERE article_id = ? ORDER BY sort_order ASC, id ASC')
      .all(existing.article_id);

    res.json(blocks);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, article_id FROM blocks WHERE id = ?')
    .get(req.params.id) as { id: string; article_id: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Bloque no encontrado.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare('DELETE FROM blocks WHERE id = ?').run(existing.id);
    normalizeAndReorder(db, 'blocks', existing.article_id);
  });

  tx();
  res.status(204).send();
});

export default router;
