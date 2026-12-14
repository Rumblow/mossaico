import React, { useEffect, useState } from 'react';
import { Issue, IssueStatus, Publication, Theme } from '../../types';
import { EditorialHeadline, MagneticPillButton } from '../layout/MossaicoBrand';

export interface IssueMetadataHeaderProps {
  issue: Issue;
  publication: Publication;
  theme: Theme;
  articleCounts: {
    total: number;
    idea: number;
    draft: number;
    ready: number;
  };
  onUpdateIssue: (
    payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>>
  ) => Promise<void>;
}

const ISSUE_STATUS_TEXT: Record<IssueStatus, string> = {
  draft: 'PAUTA EN BORRADOR · DRAFT',
  in_progress: 'EDICIÓN EN CURSO · IN_PROGRESS',
  published: 'EDICIÓN CERRADA · PUBLISHED',
};

/**
 * Fila 1–2 de la Bento Grid de Pauta (Sección 7 de design.md v2):
 * - Módulo izquierdo (8x2, N2): contiene el único Titular Display N1 de la vista + descriptor + ajuste de metadatos.
 * - Módulo derecho (4x2, N2): contadores de estado con tesela de 16 px y numeral Fraunces 600 de 32 px.
 */
export const IssueMetadataHeader: React.FC<IssueMetadataHeaderProps> = ({
  issue,
  publication,
  theme,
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

  return (
    <>
      {/* Módulo Mayor (8 x 2) · Superficie N2, Titular Display es el único N1 de la vista */}
      <section
        style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
        className="module module-lg gap-6"
      >
        {!isEditing ? (
          <>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="mos-meta text-mos-ink/75">
                  PAUTA · {publication.title} · Nº{' '}
                  {String(issue.issue_number).padStart(2, '0')} ·{' '}
                  {ISSUE_STATUS_TEXT[issue.status]}
                </p>
                <span className="mos-meta text-mos-ink/75">
                  SISTEMA {theme.name}
                </span>
              </div>

              <EditorialHeadline
                as="h1"
                text={issue.title}
                className="type-display text-mos-ink"
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-mos-line">
              <p className="text-[14px] leading-[24px] text-mos-ink/80 max-w-lg">
                <strong className="font-semibold text-mos-ink">
                  Del fragmento a la edición.
                </strong>{' '}
                Producción editorial digital, de la idea a la edición lista.
              </p>

              <MagneticPillButton
                type="button"
                variant="secondary"
                onClick={() => setIsEditing(true)}
              >
                Editar pauta
              </MagneticPillButton>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col justify-between h-full gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="mos-meta">METADATOS DE LA EDICIÓN ACTIVA</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 space-y-2">
                  <label
                    htmlFor="issue-title-field"
                    className="block text-[14px] leading-[24px] font-semibold"
                  >
                    Título de la edición
                  </label>
                  <input
                    id="issue-title-field"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="mos-field"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="issue-number-field"
                    className="block text-[14px] leading-[24px] font-semibold"
                  >
                    Número
                  </label>
                  <input
                    id="issue-number-field"
                    type="number"
                    min={1}
                    value={issueNumber}
                    onChange={(e) => setIssueNumber(e.target.value)}
                    required
                    className="mos-field font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="issue-status-field"
                    className="block text-[14px] leading-[24px] font-semibold"
                  >
                    Estado
                  </label>
                  <select
                    id="issue-status-field"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as IssueStatus)}
                    className="mos-field"
                  >
                    <option value="draft">Borrador (draft)</option>
                    <option value="in_progress">En curso (in_progress)</option>
                    <option value="published">Cerrada (published)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-mos-line">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-tertiary"
              >
                Cancelar
              </button>
              <MagneticPillButton
                type="submit"
                variant="secondary"
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </MagneticPillButton>
            </div>
          </form>
        )}
      </section>

      {/* Módulo Medio (4 x 2) · Contadores de estado N2 (superficie neutra, tesela de 16 px, numeral 32 px Fraunces 600) */}
      <aside
        style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
        aria-label="Contadores de estado del sumario"
        className="module gap-4"
      >
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/75">BALANCE DE PAUTA</span>
          <span className="mos-meta text-mos-ink/75">
            {String(articleCounts.total).padStart(2, '0')} PIEZAS
          </span>
        </div>

        <div className="divide-y divide-mos-line my-auto">
          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="state-tessera state-tessera-idea" aria-hidden="true" />
              <span className="mos-meta">IDEA</span>
            </div>
            <span className="type-counter text-mos-ink">
              {String(articleCounts.idea).padStart(2, '0')}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="state-tessera state-tessera-draft" aria-hidden="true" />
              <span className="mos-meta">BORRADOR · DRAFT</span>
            </div>
            <span className="type-counter text-mos-ink">
              {String(articleCounts.draft).padStart(2, '0')}
            </span>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="state-tessera state-tessera-ready" aria-hidden="true" />
              <span className="mos-meta">LISTO · READY</span>
            </div>
            <span className="type-counter text-mos-ink">
              {String(articleCounts.ready).padStart(2, '0')}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
