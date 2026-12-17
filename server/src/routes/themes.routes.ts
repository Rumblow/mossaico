import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db/connection';
import { sanitizeCleanText } from '../services/validationService';

const router = Router();

interface ThemeRow {
  id: string;
  name: string;
  tokens_json: string;
  is_default: number | boolean;
}

function hydrateTheme(row: ThemeRow) {
  return {
    id: row.id,
    name: row.name,
    tokens_json: row.tokens_json,
    tokens: JSON.parse(row.tokens_json),
    is_default: Boolean(row.is_default),
  };
}

// GET /api/themes -> Lista todas las temáticas disponibles y el active_theme_id de la publicación activa
router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM themes ORDER BY is_default DESC, name ASC')
    .all() as ThemeRow[];

  const pub = db
    .prepare('SELECT id, active_theme_id FROM publications ORDER BY created_at ASC LIMIT 1')
    .get() as { id: string; active_theme_id: string } | undefined;

  res.json({
    active_theme_id: pub?.active_theme_id ?? null,
    publication_id: pub?.id ?? null,
    themes: rows.map(hydrateTheme),
  });
});

// PUT /api/themes/active -> Asigna la temática visual activa de la publicación
router.put('/active', (req, res) => {
  const db = getDb();
  const { theme_id, publication_id } = req.body as {
    theme_id?: string;
    publication_id?: string;
  };

  if (!theme_id || typeof theme_id !== 'string') {
    res.status(400).json({ error: 'El campo "theme_id" es obligatorio.' });
    return;
  }

  const themeRow = db
    .prepare('SELECT * FROM themes WHERE id = ?')
    .get(theme_id) as ThemeRow | undefined;

  if (!themeRow) {
    res.status(404).json({ error: 'La temática seleccionada no existe.' });
    return;
  }

  const pub = (
    publication_id
      ? db.prepare('SELECT id FROM publications WHERE id = ?').get(publication_id)
      : db.prepare('SELECT id FROM publications ORDER BY created_at ASC LIMIT 1').get()
  ) as { id: string } | undefined;

  if (!pub) {
    res.status(404).json({ error: 'Publicación no encontrada.' });
    return;
  }

  db.prepare('UPDATE publications SET active_theme_id = ? WHERE id = ?').run(
    themeRow.id,
    pub.id
  );

  res.json({
    publication_id: pub.id,
    active_theme: hydrateTheme(themeRow),
  });
});

// PATCH /api/themes/:id -> Actualiza pares tipográficos, escala de lectura o tokens de diseño en tokens_json sin tocar artículos
router.patch('/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM themes WHERE id = ?')
      .get(req.params.id) as ThemeRow | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Temática no encontrada.' });
      return;
    }

    const currentTokens = JSON.parse(existing.tokens_json) as Record<string, Record<string, unknown>>;
    const { name, typography, spacing, surfaces, ink, accent, graphic_style } = req.body;

    const nextName =
      name !== undefined ? sanitizeCleanText(name, 'name').trim() : existing.name;

    const mergedTokens = {
      ...currentTokens,
      ...(surfaces && typeof surfaces === 'object'
        ? { surfaces: { ...currentTokens.surfaces, ...surfaces } }
        : {}),
      ...(ink && typeof ink === 'object'
        ? { ink: { ...currentTokens.ink, ...ink } }
        : {}),
      ...(accent && typeof accent === 'object'
        ? { accent: { ...currentTokens.accent, ...accent } }
        : {}),
      ...(typography && typeof typography === 'object'
        ? { typography: { ...currentTokens.typography, ...typography } }
        : {}),
      ...(spacing && typeof spacing === 'object'
        ? { spacing: { ...currentTokens.spacing, ...spacing } }
        : {}),
      ...(graphic_style && typeof graphic_style === 'object'
        ? { graphic_style: { ...(currentTokens.graphic_style || {}), ...graphic_style } }
        : {}),
    };

    const nextTokensJson = JSON.stringify(mergedTokens);

    db.prepare('UPDATE themes SET name = ?, tokens_json = ? WHERE id = ?').run(
      nextName,
      nextTokensJson,
      existing.id
    );

    const updated = db
      .prepare('SELECT * FROM themes WHERE id = ?')
      .get(existing.id) as ThemeRow;

    res.json(hydrateTheme(updated));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// POST /api/themes/clone -> Clona una temática existente para personalizar una publicación o número
router.post('/clone', (req, res) => {
  try {
    const db = getDb();
    const { source_theme_id, name, activate = true } = req.body as {
      source_theme_id?: string;
      name?: string;
      activate?: boolean;
    };

    if (!source_theme_id) {
      res.status(400).json({ error: 'El campo "source_theme_id" es obligatorio.' });
      return;
    }

    const source = db
      .prepare('SELECT * FROM themes WHERE id = ?')
      .get(source_theme_id) as ThemeRow | undefined;

    if (!source) {
      res.status(404).json({ error: 'Temática de origen no encontrada.' });
      return;
    }

    const cloneName = name
      ? sanitizeCleanText(name, 'name').trim()
      : `${source.name} (Copia)`;
    const newId = `theme-${crypto.randomUUID().slice(0, 8)}`;

    const tx = db.transaction(() => {
      db.prepare(
        'INSERT INTO themes (id, name, tokens_json, is_default) VALUES (?, ?, ?, 0)'
      ).run(newId, cloneName, source.tokens_json);

      if (activate) {
        const pub = db
          .prepare('SELECT id FROM publications ORDER BY created_at ASC LIMIT 1')
          .get() as { id: string } | undefined;
        if (pub) {
          db.prepare('UPDATE publications SET active_theme_id = ? WHERE id = ?').run(
            newId,
            pub.id
          );
        }
      }
    });

    tx();

    const created = db
      .prepare('SELECT * FROM themes WHERE id = ?')
      .get(newId) as ThemeRow;

    res.status(201).json(hydrateTheme(created));
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

export default router;
