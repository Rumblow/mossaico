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
          className={`module gap-6 group ${draggedId === article.id ? 'opacity-60' : ''}`}
        >
          {/* Cabecera limpia en una sola línea: tesela + número a la izquierda, estado y acciones discretas a la derecha */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2.5">
              <span
                className={`state-tessera ${STATE_TESSERA_CLASS[article.status]}`}
                aria-hidden="true"
              />
              <span className="mos-meta text-mos-ink/50">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <label htmlFor={`status-${article.id}`} className="sr-only">
                Estado de {article.title}
              </label>
              <select
                id={`status-${article.id}`}
                value={article.status}
                onChange={(e) =>
                  onChangeStatus(article.id, e.target.value as ArticleStatus)
                }
                className="h-9 px-2.5 rounded-lg border border-transparent hover:border-mos-line bg-transparent text-[13px] font-medium text-mos-ink/75 cursor-pointer"
              >
                <option value="idea">Idea</option>
                <option value="draft">Borrador</option>
                <option value="ready">Listo</option>
              </select>

              <button
                type="button"
                disabled={index === 0}
                onClick={() => moveByOffset(index, -1)}
                title="Subir"
                aria-label={`Subir pieza ${article.title}`}
                className="mos-icon-btn !w-9 !h-9"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={index === articles.length - 1}
                onClick={() => moveByOffset(index, 1)}
                title="Bajar"
                aria-label={`Bajar pieza ${article.title}`}
                className="mos-icon-btn !w-9 !h-9"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`¿Eliminar «${article.title}»?`)) {
                    onDelete(article.id);
                  }
                }}
                title="Eliminar"
                aria-label={`Eliminar pieza ${article.title}`}
                className="mos-icon-btn !w-9 !h-9"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Cuerpo aireado: titular + tesis breve */}
          <div className="space-y-3 my-auto">
            <h2 className="type-module text-mos-ink">
              <Link
                to={`/articles/${article.id}/edit`}
                className="hover:text-mos-terracota transition-colors"
              >
                {article.title}
              </Link>
            </h2>

            {article.thesis && article.thesis.trim() && (
              <p className="type-quote text-mos-ink/65 line-clamp-2">
                {article.thesis.trim()}
              </p>
            )}
          </div>

          {/* Pie sereno sin bordes pesados */}
          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="text-[13px] text-mos-ink/55">
              {article.block_count ?? 0}{' '}
              {(article.block_count ?? 0) === 1 ? 'bloque' : 'bloques'}
              {(article.note_count ?? 0) > 0
                ? ` · ${article.note_count} ${
                    article.note_count === 1 ? 'nota' : 'notas'
                  }`
                : ''}
            </span>

            <MagneticPillLink
              to={`/articles/${article.id}/edit`}
              variant="secondary"
            >
              <span>Abrir</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticPillLink>
          </div>
        </article>
      ))}

      {newPieceModule}

      {/* Módulos vacíos silenciosos (sin texto de relleno) para mantener la proporción de la retícula */}
      {Array.from({ length: emptyModulesToFill }).map((_, idx) => (
        <div
          key={`empty-slot-${idx}`}
          aria-hidden="true"
          style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
          className="module-empty hidden md:flex"
        />
      ))}
    </>
  );
};
