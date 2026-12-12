import React, { useEffect, useState } from 'react';
import { Check, Edit3, X } from 'lucide-react';
import { Issue, IssueStatus, Publication, Theme } from '../../types';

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
  onUpdateIssue: (payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>>) => Promise<void>;
}

const ISSUE_STATUS_LABELS: Record<IssueStatus, { label: string; badgeClass: string }> = {
  draft: {
    label: 'Borrador de Pauta',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  in_progress: {
    label: 'Edición en Curso',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
  },
  published: {
    label: 'Edición Cerrada / Publicada',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  },
};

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

  const statusConfig = ISSUE_STATUS_LABELS[issue.status];

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      {!isEditing ? (
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                {publication.title} • Número {issue.issue_number}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig.badgeClass}`}
              >
                {statusConfig.label}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-slate-50 text-slate-500 border border-slate-200">
                Tema: {theme.name}
              </span>
            </div>

            <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
              {issue.title}
            </h1>

            <p className="text-sm text-slate-500">
              Pauta editorial activa. Organiza la secuencia del sumario, valida las tesis de trabajo y aprueba las piezas en estado <strong className="text-slate-700">Listo (ready)</strong> para su publicación final.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar metadatos</span>
            </button>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Ideas</div>
                <div className="font-mono font-semibold text-sm text-slate-700">{articleCounts.idea}</div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-amber-50/70 border border-amber-200">
                <div className="text-xs text-amber-700">Borrador</div>
                <div className="font-mono font-semibold text-sm text-amber-900">{articleCounts.draft}</div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-emerald-50/80 border border-emerald-200">
                <div className="text-xs text-emerald-700">Listos</div>
                <div className="font-mono font-semibold text-sm text-emerald-900">{articleCounts.ready}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Título de la edición
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Número
              </label>
              <input
                type="number"
                min={1}
                value={issueNumber}
                onChange={(e) => setIssueNumber(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Estado global
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as IssueStatus)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="draft">Borrador de Pauta (draft)</option>
                <option value="in_progress">Edición en Curso (in_progress)</option>
                <option value="published">Publicada (published)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancelar</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
