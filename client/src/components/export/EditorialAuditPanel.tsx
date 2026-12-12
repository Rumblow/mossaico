import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  FileJson,
  Info,
  Printer,
} from 'lucide-react';
import { parseImageBlockContent } from '../../renderer/blockRenderer';
import { EditorialAuditFinding, IssueExportTree } from '../../types';

export function runEditorialAudit(tree: IssueExportTree): EditorialAuditFinding[] {
  const findings: EditorialAuditFinding[] = [];
  const readyArticles = tree.articles.filter((a) => a.status === 'ready');

  if (readyArticles.length === 0) {
    findings.push({
      severity: 'error',
      message:
        'No hay ninguna pieza marcada en estado "ready". La edición compilada oficial requiere al menos un artículo aprobado.',
    });
  }

  for (const article of tree.articles) {
    if (article.status !== 'ready') {
      findings.push({
        severity: 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: `Estado actual "${article.status}" — queda excluida de la exportación oficial de piezas listas.`,
      });
    }

    if (!article.thesis || !article.thesis.trim()) {
      findings.push({
        severity: article.status === 'ready' ? 'warning' : 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: 'La pieza no cuenta con una tesis central registrada.',
      });
    }

    const nonEmptyBlocks = article.blocks.filter((b) => b.content.trim().length > 0);
    if (nonEmptyBlocks.length === 0) {
      findings.push({
        severity: article.status === 'ready' ? 'error' : 'warning',
        articleId: article.id,
        articleTitle: article.title,
        message: 'El cuerpo del artículo no contiene bloques con contenido.',
      });
    }

    for (const block of article.blocks) {
      if (block.block_type === 'image') {
        const img = parseImageBlockContent(block.content);
        if (!img.src.trim()) {
          findings.push({
            severity: 'error',
            articleId: article.id,
            articleTitle: article.title,
            message: 'Existe un bloque de imagen sin URL/fuente (src).',
          });
        }
        if (!img.alt.trim() || !img.credit.trim()) {
          findings.push({
            severity: 'warning',
            articleId: article.id,
            articleTitle: article.title,
            message:
              'Un bloque de imagen carece de texto alternativo (alt) o crédito editorial obligatorio (RF-09).',
          });
        }
      }
    }
  }

  return findings;
}

export interface EditorialAuditPanelProps {
  tree: IssueExportTree;
  onlyReady: boolean;
  onToggleOnlyReady: (next: boolean) => void;
  onDownloadHtml: () => void;
  onDownloadJson: () => void;
  onPrintPdf: () => void;
}

export const EditorialAuditPanel: React.FC<EditorialAuditPanelProps> = ({
  tree,
  onlyReady,
  onToggleOnlyReady,
  onDownloadHtml,
  onDownloadJson,
  onPrintPdf,
}) => {
  const findings = runEditorialAudit(tree);
  const errorCount = findings.filter((f) => f.severity === 'error').length;
  const warningCount = findings.filter((f) => f.severity === 'warning').length;
  const readyCount = tree.articles.filter((a) => a.status === 'ready').length;

  return (
    <aside className="no-print bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">
            Auditoría Editorial y Salida de Publicación
          </h1>
          <p className="text-sm text-slate-500">
            {tree.publication.title} • Edición Nº {tree.issue.issue_number} ({readyCount} de{' '}
            {tree.articles.length} piezas en estado <code className="font-mono">ready</code>)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyReady}
              onChange={(e) => onToggleOnlyReady(e.target.checked)}
              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>Incluir solo piezas listas (ready)</span>
          </label>

          <button
            type="button"
            onClick={onDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            <FileCode2 className="w-4 h-4" />
            <span>Descargar HTML5 Autocontenido</span>
            <Download className="w-3.5 h-3.5 ml-0.5 opacity-75" />
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Guardar PDF</span>
          </button>

          <button
            type="button"
            onClick={onDownloadJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 transition-colors"
          >
            <FileJson className="w-4 h-4" />
            <span>Exportar JSON Estructurado</span>
          </button>
        </div>
      </div>

      {/* Diagnóstico de calidad editorial */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Resultado de Auditoría Pre-Publicación
          </h2>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className={errorCount > 0 ? 'text-rose-600 font-semibold' : 'text-slate-400'}>
              {errorCount} errores
            </span>
            <span className={warningCount > 0 ? 'text-amber-600 font-semibold' : 'text-slate-400'}>
              {warningCount} advertencias
            </span>
          </div>
        </div>

        {findings.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Todas las piezas cumplen con la tesis rectora, bloques semánticos completos y metadatos visuales requeridos. Edición lista para distribución.
            </span>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {findings.map((finding, idx) => (
              <li
                key={idx}
                className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                  finding.severity === 'error'
                    ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                    : finding.severity === 'warning'
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-start gap-2">
                  {finding.severity === 'info' ? (
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  )}
                  <div>
                    {finding.articleTitle && (
                      <strong className="font-semibold">{finding.articleTitle}: </strong>
                    )}
                    <span>{finding.message}</span>
                  </div>
                </div>

                {finding.articleId && (
                  <Link
                    to={`/articles/${finding.articleId}/edit`}
                    className="shrink-0 underline font-medium hover:opacity-80"
                  >
                    Corregir
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};
