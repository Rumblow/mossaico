import Database from 'better-sqlite3';

export type OrderableEntity = 'articles' | 'blocks';

interface OrderedRow {
  id: string;
  sort_order: number;
}

const ENTITY_CONFIG: Record<
  OrderableEntity,
  { table: string; parentColumn: string; touchArticleTimestamp: boolean }
> = {
  articles: {
    table: 'articles',
    parentColumn: 'issue_id',
    touchArticleTimestamp: false,
  },
  blocks: {
    table: 'blocks',
    parentColumn: 'article_id',
    touchArticleTimestamp: true,
  },
};

/**
 * Reordena y compacta de forma transaccional el campo sort_order (0..N-1)
 * garantizando que no existan huecos ni duplicados en articles o blocks.
 *
 * - Si se provee `orderedIds`, coloca esos elementos primero en el orden exacto recibido
 *   y preserva al final cualquier elemento hermano restante en su orden relativo previo.
 * - Si no se provee `orderedIds`, compacta secuencialmente los elementos existentes (útil tras DELETE).
 */
export function normalizeAndReorder(
  db: Database.Database,
  entity: OrderableEntity,
  parentId: string,
  orderedIds?: string[]
): OrderedRow[] {
  const config = ENTITY_CONFIG[entity];

  const selectStmt = db.prepare(
    `SELECT id, sort_order FROM ${config.table} WHERE ${config.parentColumn} = ? ORDER BY sort_order ASC, id ASC`
  );
  const updateStmt = db.prepare(
    `UPDATE ${config.table} SET sort_order = ? WHERE id = ? AND ${config.parentColumn} = ?`
  );

  const tx = db.transaction((): OrderedRow[] => {
    const existingRows = selectStmt.all(parentId) as OrderedRow[];
    const existingIds = new Set(existingRows.map((r) => r.id));

    const finalSequence: string[] = [];
    const seen = new Set<string>();

    if (orderedIds && orderedIds.length > 0) {
      for (const id of orderedIds) {
        if (!existingIds.has(id)) {
          throw new Error(
            `El identificador "${id}" no pertenece a ${config.table} bajo ${config.parentColumn}="${parentId}".`
          );
        }
        if (!seen.has(id)) {
          finalSequence.push(id);
          seen.add(id);
        }
      }
    }

    for (const row of existingRows) {
      if (!seen.has(row.id)) {
        finalSequence.push(row.id);
        seen.add(row.id);
      }
    }

    finalSequence.forEach((id, index) => {
      updateStmt.run(index, id, parentId);
    });

    if (config.touchArticleTimestamp) {
      db.prepare('UPDATE articles SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(parentId);
    }

    return finalSequence.map((id, index) => ({ id, sort_order: index }));
  });

  return tx();
}

/**
 * Desplaza un único elemento una posición hacia arriba ('up') o hacia abajo ('down')
 * dentro de su contenedor padre y normaliza la secuencia completa en una sola transacción.
 */
export function moveAdjacentItem(
  db: Database.Database,
  entity: OrderableEntity,
  parentId: string,
  itemId: string,
  direction: 'up' | 'down'
): OrderedRow[] {
  const config = ENTITY_CONFIG[entity];
  const rows = db
    .prepare(
      `SELECT id, sort_order FROM ${config.table} WHERE ${config.parentColumn} = ? ORDER BY sort_order ASC, id ASC`
    )
    .all(parentId) as OrderedRow[];

  const ids = rows.map((r) => r.id);
  const currentIndex = ids.indexOf(itemId);
  if (currentIndex === -1) {
    throw new Error(`Elemento "${itemId}" no encontrado en ${config.table}.`);
  }

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex >= 0 && targetIndex < ids.length) {
    const temp = ids[targetIndex];
    ids[targetIndex] = ids[currentIndex];
    ids[currentIndex] = temp;
  }

  return normalizeAndReorder(db, entity, parentId, ids);
}
