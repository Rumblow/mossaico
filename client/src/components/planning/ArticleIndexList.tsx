import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  FileText,
  GripVertical,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { Article, ArticleStatus } from '../../types';

export interface ArticleIndexListProps {
  articles: Article[];
  onChangeStatus: (articleId: string, nextStatus: ArticleStatus) => Promise<void>;
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (articleId: string) => Promise<void>;
}

const STATUS_STYLES: Record<ArticleStatus, string> = {
  idea: 'bg-slate-100 text-slate-700 border-slate-300',
  draft: 'bg-amber-50 text-amber-800 border-amber-300',
  ready: 'bg-emerald-50 text-emerald-800 border-emerald-300',
};

export const ArticleIndexList: React.FC<ArticleIndexListProps> = ({
  articles,
  onChangeStatus,
  onReorder,
  onDelete,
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

  if (articles.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
        <p className="font-serif text-lg text-slate-700 mb-1">
          La pauta de esta edición aún no tiene piezas registradas.
        </p>
        <p className="text-sm text-slate-500">
          Crea la primera pieza editorial desde el formulario superior para iniciar la síntesis y composición modular.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-200">
      {articles.map((article, index) => (
        <div
          key={article.id}
          draggable
          onDragStart={() => setDraggedId(article.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDropOn(article.id)}
          className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
            draggedId === article.id ? 'bg-slate-100/80 opacity-70' : 'hover:bg-slate-50/70'
          }`}
        >
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="flex flex-col items-center gap-1 pt-0.5 text-slate-400">
              <span
                className="cursor-grab active:cursor-grabbing hover:text-slate-600"
                title="Arrastrar para reordenar en el sumario"
              >
                <GripVertical className="w-4 h-4" />
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/articles/${article.id}/edit`}
                  className="font-serif text-lg font-bold text-slate-900 hover:text-slate-700 hover:underline decoration-slate-400 underline-offset-2"
                >
                  {article.title}
                </Link>
              </div>

              {article.thesis ? (
                <p className="text-sm text-slate-600 line-clamp-2 italic font-serif">
                  “{article.thesis}”
                </p>
              ) : (
                <p className="text-xs text-amber-700">
                  Sin tesis central definida — se recomienda establecerla en el Taller.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500 font-mono">
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  {article.block_count ?? 0} bloques
                </span>
                <span className="inline-flex items-center gap-1">
                  <StickyNote className="w-3.5 h-3.5" />
                  {article.note_count ?? 0} notas
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
            <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => moveByOffset(index, -1)}
                title="Subir en el sumario"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === articles.length - 1}
                onClick={() => moveByOffset(index, 1)}
                title="Bajar en el sumario"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 border-l border-slate-200"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <select
              aria-label={`Estado de ${article.title}`}
              value={article.status}
              onChange={(e) => onChangeStatus(article.id, e.target.value as ArticleStatus)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                STATUS_STYLES[article.status]
              }`}
            >
              <option value="idea">Idea (idea)</option>
              <option value="draft">Borrador (draft)</option>
              <option value="ready">Listo (ready)</option>
            </select>

            <Link
              to={`/articles/${article.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
            >
              <span>Abrir taller</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => {
                if (window.confirm(`¿Eliminar la pieza "${article.title}" y todos sus bloques?`)) {
                  onDelete(article.id);
                }
              }}
              title="Eliminar pieza"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
