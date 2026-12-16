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

const ISSUE_STATUS_LABEL: Record<IssueStatus, string> = {
  draft: 'Borrador',
  in_progress: 'En curso',
  published: 'Publicada',
};

export const IssueMetadataHeader: React.FC<IssueMetadataHeaderProps> = ({
  issue,
  publication,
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
      {/* Módulo Principal (8x2): Titular sereno con aire amplio */}
      <section
        style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
        className="module module-lg gap-8"
      >
        {!isEditing ? (
          <>
            <div className="space-y-4 my-auto">
              <span className="mos-meta text-mos-ink/50 block">
                {publication.title} · Edición Nº {issue.issue_number} ·{' '}
                {ISSUE_STATUS_LABEL[issue.status]}
              </span>

              <EditorialHeadline
                as="h1"
                text={issue.title}
                className="type-display text-mos-ink"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14.5px] leading-[24px] text-mos-ink/65">
                Sumario activo del número.
              </p>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="btn-tertiary"
              >
                Editar edición
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col justify-between h-full gap-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-auto">
              <div className="md:col-span-2 space-y-2">
                <label
                  htmlFor="issue-title-field"
                  className="block text-[13px] font-medium text-mos-ink/70"
                >
                  Título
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
                  className="block text-[13px] font-medium text-mos-ink/70"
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
                  className="block text-[13px] font-medium text-mos-ink/70"
                >
                  Estado
                </label>
                <select
                  id="issue-status-field"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as IssueStatus)}
                  className="mos-field"
                >
                  <option value="draft">Borrador</option>
                  <option value="in_progress">En curso</option>
                  <option value="published">Publicada</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap justify-end items-center gap-6">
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
                {saving ? 'Guardando...' : 'Guardar'}
              </MagneticPillButton>
            </div>
          </form>
        )}
      </section>

      {/* Contadores serenos (4x2) */}
      <aside
        style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
        aria-label="Resumen de piezas"
        className="module gap-4"
      >
        <span className="mos-meta text-mos-ink/50">ESTADO DEL SUMARIO</span>

        <div className="divide-y divide-mos-line/70 my-auto">
          <div className="py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="state-tessera state-tessera-idea" aria-hidden="true" />
              <span className="text-[14px] text-mos-ink/75">Ideas</span>
            </div>
            <span className="type-counter text-mos-ink">{articleCounts.idea}</span>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="state-tessera state-tessera-draft" aria-hidden="true" />
              <span className="text-[14px] text-mos-ink/75">En borrador</span>
            </div>
            <span className="type-counter text-mos-ink">{articleCounts.draft}</span>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="state-tessera state-tessera-ready" aria-hidden="true" />
              <span className="text-[14px] text-mos-ink/75">Listas</span>
            </div>
            <span className="type-counter text-mos-ink">{articleCounts.ready}</span>
          </div>
        </div>
      </aside>
    </>
  );
};
