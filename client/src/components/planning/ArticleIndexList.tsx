import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUp, Trash2 } from 'lucide-react';
import { Article, ArticleStatus } from '../../types';

export interface ArticleIndexListProps {
  articles: Article[];
  onChangeStatus: (articleId: string, nextStatus: ArticleStatus) => Promise<void>;
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (articleId: string) => Promise<void>;
  newPieceTile: React.ReactNode;
}

const STATE_CONFIG: Record<
  ArticleStatus,
  {
    tileClass: string;
    label: string;
    selectClass: string;
    actionPillClass: string;
    iconBtnClass: string;
  }
> = {
  idea: {
    tileClass: 'mos-tile-idea',
    label: 'IDEA',
    selectClass: 'bg-mos-paper text-mos-ink border-2 border-mos-ink',
    actionPillClass: 'mos-pill-ink',
    iconBtnClass: 'border border-mos-ink/40 text-mos-ink hover:bg-mos-ink hover:text-mos-paper',
  },
  draft: {
    tileClass: 'mos-tile-draft',
    label: 'BORRADOR · DRAFT',
    selectClass: 'bg-mos-paper text-mos-ink border-2 border-mos-ink',
    actionPillClass: 'mos-pill-ink',
    iconBtnClass: 'border border-mos-ink/50 text-mos-ink hover:bg-mos-ink hover:text-mos-paper',
  },
  ready: {
    tileClass: 'mos-tile-ready',
    label: 'LISTO · READY',
    selectClass: 'bg-mos-ink text-mos-paper border-2 border-white',
    actionPillClass: 'mos-pill-paper',
    iconBtnClass: 'border border-white/60 text-white hover:bg-white hover:text-mos-ink',
  },
};

export const ArticleIndexList: React.FC<ArticleIndexListProps> = ({
  articles,
  onChangeStatus,
  onReorder,
  onDelete,
  newPieceTile,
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

  // Total de módulos de 2 columnas (piezas + tesela terracota de alta): si es impar, cerramos el mosaico con una tesela vacía discontinua
  const totalTwoColModules = articles.length + 1;
  const needsBalancingEmptyTile = totalTwoColModules % 2 !== 0;

  return (
    <div className="mos-pauta-grid">
      {articles.map((article, index) => {
        const cfg = STATE_CONFIG[article.status];
        const isReady = article.status === 'ready';

        return (
          <article
            key={article.id}
            draggable
            onDragStart={() => setDraggedId(article.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDropOn(article.id)}
            style={{ gridColumn: 'span 2', gridRow: 'span 2' }}
            className={`mos-tile ${cfg.tileClass} gap-6 ${
              draggedId === article.id ? 'opacity-65' : ''
            }`}
          >
            {/* 1. Cabecera: rótulo mono con número y estado + controles de secuencia */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="mos-meta">
                {String(index + 1).padStart(2, '0')} · {cfg.label}
              </span>

              <div className="flex items-center gap-1.5">
                <label htmlFor={`status-${article.id}`} className="sr-only">
                  Cambiar estado de {article.title}
                </label>
                <select
                  id={`status-${article.id}`}
                  value={article.status}
                  onChange={(e) =>
                    onChangeStatus(article.id, e.target.value as ArticleStatus)
                  }
                  className={`min-h-[44px] px-3 rounded-full font-mono text-[12px] uppercase tracking-wider font-medium cursor-pointer ${cfg.selectClass}`}
                >
                  <option value="idea">IDEA</option>
                  <option value="draft">DRAFT</option>
                  <option value="ready">READY</option>
                </select>

                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveByOffset(index, -1)}
                  title="Subir pieza en la pauta"
                  aria-label={`Subir pieza ${article.title}`}
                  className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors disabled:opacity-30 ${cfg.iconBtnClass}`}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={index === articles.length - 1}
                  onClick={() => moveByOffset(index, 1)}
                  title="Bajar pieza en la pauta"
                  aria-label={`Bajar pieza ${article.title}`}
                  className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors disabled:opacity-30 ${cfg.iconBtnClass}`}
                >
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `¿Retirar la pieza «${article.title}» y sus bloques de esta pauta?`
                      )
                    ) {
                      onDelete(article.id);
                    }
                  }}
                  title="Retirar pieza"
                  aria-label={`Retirar pieza ${article.title}`}
                  className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors ${cfg.iconBtnClass}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2. Cuerpo: Titular Fraunces 900 (34–42 px) + cita de tesis en cursiva 17 px */}
            <div className="space-y-3 my-auto">
              <h3 className="font-display font-black text-[clamp(30px,3.2vw,42px)] leading-[1.02] tracking-[-0.02em]">
                <Link
                  to={`/articles/${article.id}/edit`}
                  className="hover:underline decoration-2 underline-offset-4"
                >
                  {article.title}
                </Link>
              </h3>

              {article.thesis && article.thesis.trim() ? (
                <p
                  className={`font-display italic font-medium text-[17px] leading-[1.4] line-clamp-3 ${
                    isReady ? 'text-white/95' : 'text-mos-ink/85'
                  }`}
                >
                  «{article.thesis.trim()}»
                </p>
              ) : (
                <p
                  className={`font-display italic font-medium text-[17px] leading-[1.4] ${
                    isReady ? 'text-white/85' : 'text-mos-ink/75'
                  }`}
                >
                  Tesis rectora pendiente de consignar en el taller.
                </p>
              )}
            </div>

            {/* 3. Pie: metadatos mono (bloques · notas) y botón píldora de contraste */}
            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                isReady ? 'border-white/30' : 'border-mos-ink/20'
              }`}
            >
              <span className="mos-meta">
                {article.block_count ?? 0}{' '}
                {(article.block_count ?? 0) === 1 ? 'BLOQUE' : 'BLOQUES'} ·{' '}
                {article.note_count ?? 0}{' '}
                {(article.note_count ?? 0) === 1 ? 'NOTA' : 'NOTAS'}
              </span>

              <Link
                to={`/articles/${article.id}/edit`}
                className={`mos-pill-btn ${cfg.actionPillClass}`}
              >
                <span>Abrir taller</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        );
      })}

      {/* Tesela de acción / nueva pieza en terracota */}
      {newPieceTile}

      {/* Si no hay piezas o queda hueco par en la retícula de 4 columnas, tesela vacía normativa (borde discontinuo 2 px tinta) */}
      {articles.length === 0 ? (
        <div
          style={{ gridColumn: 'span 2', gridRow: 'span 2' }}
          className="mos-tile-empty flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="mos-meta">PAUTA SIN PIEZAS</span>
            <span
              className="w-5 h-5 rounded-tile-sm bg-mos-terracota inline-block"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-2">
            <p className="font-display font-black text-[28px] leading-[1.05] text-mos-ink">
              El mosaico aguarda su primera pieza.
            </p>
            <p className="text-[14px] text-mos-ink/80">
              Registra una pieza en la tesela terracota contigua para abrir el taller de síntesis y bloques.
            </p>
          </div>
          <span className="mos-meta text-mos-ink/70">00 · HUECO DE RETÍCULA</span>
        </div>
      ) : (
        needsBalancingEmptyTile && (
          <div
            aria-hidden="true"
            style={{ gridColumn: 'span 2', gridRow: 'span 2' }}
            className="mos-tile-empty hidden md:flex flex-col justify-between"
          >
            <span className="mos-meta text-mos-ink/70">RESERVA DE SUMARIO</span>
            <p className="font-display italic font-medium text-[17px] text-mos-ink/75 max-w-xs">
              Hueco abierto en la retícula de la edición para futuras piezas del número.
            </p>
            <span className="mos-meta text-mos-ink/70">TESELA DISPONIBLE</span>
          </div>
        )
      )}
    </div>
  );
};
