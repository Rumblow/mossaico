import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUp, Trash2 } from 'lucide-react';
import { Article, ArticleStatus } from '../../types';
import { MagneticPillLink } from '../layout/MossaicoBrand';

export interface ArticleIndexListProps {
  articles: Article[];
  onChangeStatus: (articleId: string, nextStatus: ArticleStatus) => Promise<void>;
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (articleId: string) => Promise<void>;
  newPieceModule: React.ReactNode;
}

const STATE_TESSERA_CLASS: Record<ArticleStatus, string> = {
  idea: 'state-tessera-idea',
  draft: 'state-tessera-draft',
  ready: 'state-tessera-ready',
};

/**
 * Módulos de Pieza (4 x 2, N2) en la Bento Grid de 12 columnas (Sección 7 y 9 de design.md v2):
 * Superficie blanca, borde 1 px, radio 16 px, relleno 24 px.
 * Tesela de estado de 16 px + etiqueta mono -> título Fraunces 600 de 24 px -> cita cursiva de 16 px -> pie mono + botón secundario magnético.
 * Rellena la fila de 12 columnas sin huecos mediante teselas vacías de borde discontinuo si sobran columnas.
 */
export const ArticleIndexList: React.FC<ArticleIndexListProps> = ({
  articles,
  onChangeStatus,
  onReorder,
  onDelete,
  newPieceModule,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const moveByOffset = async (index: number, offset: -1 | 1) => {
    const target = index + offset;
    if (target < 0 || target >= articles.length) return;
    const ids = articles.map((a) => a.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    await onReorder(ids);
  };

  const handleDropOn = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }
    const ids = articles.map((a) => a.id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedId(null);
      return;
    }
    ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, draggedId);
    setDraggedId(null);
    await onReorder(ids);
  };

  // Cada módulo 4x2 ocupa 4 de las 12 columnas (3 módulos por fila). La grilla se llena sin huecos.
  const totalFourColModules = articles.length + 1;
  const remainder = totalFourColModules % 3;
  const emptyModulesToFill = remainder === 0 ? 0 : 3 - remainder;

  return (
    <>
      {articles.map((article, index) => (
        <article
          key={article.id}
          draggable
          onDragStart={() => setDraggedId(article.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDropOn(article.id)}
          style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
          className={`module gap-4 ${draggedId === article.id ? 'opacity-60' : ''}`}
        >
          {/* 1. Tesela de estado de 16 px + etiqueta mono + controles táctiles de 48 px */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <span
                  className={`state-tessera ${STATE_TESSERA_CLASS[article.status]}`}
                  aria-hidden="true"
                />
                <span className="mos-meta text-mos-ink">
                  PIEZA {String(index + 1).padStart(2, '0')} · {article.status}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor={`status-${article.id}`} className="sr-only">
                Estado de {article.title}
              </label>
              <select
                id={`status-${article.id}`}
                value={article.status}
                onChange={(e) =>
                  onChangeStatus(article.id, e.target.value as ArticleStatus)
                }
                className="mos-field !w-auto !py-0 font-mono !text-[12px] uppercase tracking-wider"
              >
                <option value="idea">IDEA</option>
                <option value="draft">DRAFT</option>
                <option value="ready">READY</option>
              </select>

              <button
                type="button"
                disabled={index === 0}
                onClick={() => moveByOffset(index, -1)}
                title="Subir en la pauta"
                aria-label={`Subir pieza ${article.title}`}
                className="mos-icon-btn"
              >
                <ArrowUp className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={index === articles.length - 1}
                onClick={() => moveByOffset(index, 1)}
                title="Bajar en la pauta"
                aria-label={`Bajar pieza ${article.title}`}
                className="mos-icon-btn"
              >
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `¿Retirar la pieza «${article.title}» y todos sus bloques de la edición?`
                    )
                  ) {
                    onDelete(article.id);
                  }
                }}
                title="Retirar pieza"
                aria-label={`Retirar pieza ${article.title}`}
                className="mos-icon-btn"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Título Fraunces 600 de 24px/32px + cita de tesis en cursiva 16px/24px */}
          <div className="space-y-2 my-auto">
            <h2 className="type-module text-mos-ink">
              <Link
                to={`/articles/${article.id}/edit`}
                className="hover:underline decoration-1 underline-offset-4"
              >
                {article.title}
              </Link>
            </h2>

            {article.thesis && article.thesis.trim() ? (
              <p className="type-quote text-mos-ink/75 line-clamp-3">
                «{article.thesis.trim()}»
              </p>
            ) : (
              <p className="type-quote text-mos-ink/70">
                Tesis rectora pendiente de consignar en el taller.
              </p>
            )}
          </div>

          {/* 3. Pie con metadatos mono y botón secundario magnético «Abrir taller» */}
          <div className="pt-4 border-t border-mos-line flex flex-wrap items-center justify-between gap-2">
            <span className="mos-meta text-mos-ink/75">
              {article.block_count ?? 0}{' '}
              {(article.block_count ?? 0) === 1 ? 'bloque' : 'bloques'} ·{' '}
              {article.note_count ?? 0}{' '}
              {(article.note_count ?? 0) === 1 ? 'nota' : 'notas'}
            </span>

            <MagneticPillLink
              to={`/articles/${article.id}/edit`}
              variant="secondary"
            >
              <span>Abrir taller</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticPillLink>
          </div>
        </article>
      ))}

      {/* Módulo N2 (4 x 2) de formulario para incorporar nueva pieza */}
      {newPieceModule}

      {/* Teselas vacías (borde discontinuo 2 px) para cerrar la fila de 12 columnas sin huecos */}
      {Array.from({ length: emptyModulesToFill }).map((_, idx) => (
        <div
          key={`empty-slot-${idx}`}
          aria-hidden={articles.length > 0}
          style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
          className="module-empty"
        >
          <div className="flex items-center justify-between">
            <span className="mos-meta text-mos-ink/70">
              {articles.length === 0 && idx === 0
                ? 'PAUTA INICIAL'
                : 'RESERVA DE RETÍCULA'}
            </span>
            {articles.length === 0 && idx === 0 && (
              <span className="state-tessera state-tessera-key" aria-hidden="true" />
            )}
          </div>
          <p className="type-quote text-mos-ink/70 max-w-xs">
            {articles.length === 0 && idx === 0
              ? 'Incorpora la primera pieza en el módulo contiguo para iniciar el mosaico editorial.'
              : 'Espacio de pauta reservado para la siguiente pieza del número.'}
          </p>
          <span className="mos-meta text-mos-ink/70">TESELA DISPONIBLE</span>
        </div>
      ))}
    </>
  );
};
