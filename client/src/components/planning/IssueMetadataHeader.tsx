import React, { useEffect, useState } from 'react';
import { Article, Issue, IssueStatus, Publication, Theme } from '../../types';
import { EditorialHeadline } from '../layout/MossaicoBrand';

export interface IssueMetadataHeaderProps {
  issue: Issue;
  publication: Publication;
  theme: Theme;
  articles: Article[];
  articleCounts: {
    total: number;
    idea: number;
    draft: number;
    ready: number;
  };
  onUpdateIssue: (payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>>) => Promise<void>;
}

const ISSUE_STATUS_TEXT: Record<IssueStatus, string> = {
  draft: 'PAUTA EN BORRADOR · DRAFT',
  in_progress: 'EDICIÓN EN CURSO · IN_PROGRESS',
  published: 'EDICIÓN CERRADA · PUBLISHED',
};

export const IssueMetadataHeader: React.FC<IssueMetadataHeaderProps> = ({
  issue,
  publication,
  theme,
  articles,
  articleCounts,
  onUpdateIssue,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(issue.title);
  const [issueNumber, setIssueNumber] = useState(String(issue.issue_number));
  const [status, setStatus] = useState<IssueStatus>(issue.status);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(issue.title);
    setIssueNumber(String(issue.issue_number));
    setStatus(issue.status);
  }, [issue]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onUpdateIssue({
        title: title.trim(),
        issue_number: Math.max(1, parseInt(issueNumber, 10) || issue.issue_number),
        status,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const progressSlots = Math.max(articles.length, 6);

  return (
    <section className="space-y-8">
      {/* Cabecera editorial de Pauta */}
      <div className="border-b-2 border-mos-ink pb-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="mos-meta text-mos-ink">
            PAUTA · {publication.title} · Nº {String(issue.issue_number).padStart(2, '0')} ·{' '}
            {ISSUE_STATUS_TEXT[issue.status]}
          </p>
          <span className="mos-meta px-3 py-1.5 rounded-tile-sm border border-mos-ink">
            SISTEMA: {theme.name}
          </span>
        </div>

        <EditorialHeadline
          as="h1"
          text={issue.title}
          className="font-display font-black text-[clamp(44px,7vw,88px)] leading-[0.93] tracking-[-0.03em] text-mos-ink max-w-4xl"
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-2">
          <p className="font-display italic font-medium text-[19px] leading-[1.35] text-mos-ink/85 max-w-xl">
            Del fragmento a la edición.{' '}
            <span className="not-italic font-ui font-normal text-[15px] text-mos-ink/80">
              Cada pieza es una tesela gobernada por su estado; cuando todas pasan a{' '}
              <code className="font-mono text-[13px]">ready</code>, el mosaico está listo para salir.
            </span>
          </p>

          {/* Fila de teselas de progreso de edición */}
          <div className="min-w-[260px] space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="mos-meta">PROGRESO DE EDICIÓN</span>
              <span className="mos-meta">
                {articleCounts.ready} / {articleCounts.total} LISTAS (READY)
              </span>
            </div>
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: progressSlots }).map((_, idx) => {
                const art = articles[idx];
                if (!art) {
                  return (
                    <span
                      key={idx}
                      className="h-4 flex-1 rounded-tile-sm border border-dashed border-mos-ink/60 bg-mos-paper"
                    />
                  );
                }
                const bgClass =
                  art.status === 'ready'
                    ? 'bg-mos-verde'
                    : art.status === 'draft'
                      ? 'bg-mos-ambar'
                      : 'bg-mos-piedra';
                return <span key={art.id} className={`h-4 flex-1 rounded-tile-sm ${bgClass}`} />;
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Contadores de estado en retícula de 4 columnas (Fraunces 900 de 56 px + rótulo mono) */}
      <div className="mos-pauta-grid">
        <div className="mos-tile mos-tile-idea">
          <span className="mos-meta">ESTADO · IDEA</span>
          <span className="font-display font-black text-[56px] leading-none tracking-[-0.03em]">
            {String(articleCounts.idea).padStart(2, '0')}
          </span>
        </div>

        <div className="mos-tile mos-tile-draft">
          <span className="mos-meta">BORRADOR · DRAFT</span>
          <span className="font-display font-black text-[56px] leading-none tracking-[-0.03em]">
            {String(articleCounts.draft).padStart(2, '0')}
          </span>
        </div>

        <div className="mos-tile mos-tile-ready">
          <span className="mos-meta">LISTO · READY</span>
          <span className="font-display font-black text-[56px] leading-none tracking-[-0.03em]">
            {String(articleCounts.ready).padStart(2, '0')}
          </span>
        </div>

        <div className="mos-tile border-2 border-mos-ink bg-mos-paper text-mos-ink">
          <div className="space-y-1">
            <span className="mos-meta">CONTROL DE NÚMERO</span>
            <p className="text-[14px] text-mos-ink/80 leading-snug">
              Total en sumario: <strong>{articleCounts.total}</strong>{' '}
              {articleCounts.total === 1 ? 'pieza' : 'piezas'}.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className="mos-pill-btn mos-pill-paper w-full"
            >
              {isEditing ? 'Cerrar ajustes de pauta' : 'Editar datos de edición'}
            </button>
          </div>
        </div>
      </div>

      {/* Formulario de edición de metadatos del número sobre papel */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="rounded-tile border-2 border-mos-ink bg-mos-paper p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-mos-ink/30 pb-3">
            <h2 className="mos-meta">METADATOS DE LA EDICIÓN ACTIVA</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="issue-title-field" className="block text-[13px] font-semibold">
                Título de la edición
              </label>
              <input
                id="issue-title-field"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="mos-input-on-paper"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="issue-number-field" className="block text-[13px] font-semibold">
                Número de entrega
              </label>
              <input
                id="issue-number-field"
                type="number"
                min={1}
                value={issueNumber}
                onChange={(e) => setIssueNumber(e.target.value)}
                required
                className="mos-input-on-paper font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="issue-status-field" className="block text-[13px] font-semibold">
                Estado de la edición
              </label>
              <select
                id="issue-status-field"
                value={status}
                onChange={(e) => setStatus(e.target.value as IssueStatus)}
                className="mos-input-on-paper"
              >
                <option value="draft">Borrador (draft)</option>
                <option value="in_progress">En curso (in_progress)</option>
                <option value="published">Cerrada (published)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="mos-pill-btn mos-pill-paper"
            >
              Descartar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="mos-pill-btn mos-pill-primary"
            >
              {saving ? 'Guardando pauta...' : 'Guardar pauta'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
