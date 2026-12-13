import React from 'react';
import { Link } from 'react-router-dom';
import { Download, FileJson, Printer } from 'lucide-react';
import { parseImageBlockContent } from '../../renderer/blockRenderer';
import { EditorialAuditFinding, IssueExportTree } from '../../types';
import { EditorialHeadline } from '../layout/MossaicoBrand';

/**
 * Ejecuta el control previo a la salida con voz de editor de mesa (Sección 7 y 8 de design.md)
 */
export function runEditorialAudit(tree: IssueExportTree): EditorialAuditFinding[] {
  const findings: EditorialAuditFinding[] = [];
  const readyArticles = tree.articles.filter((a) => a.status === 'ready');

  if (readyArticles.length === 0) {
    findings.push({
      severity: 'error',
      message:
        'Edición sin piezas aprobadas: marca al menos una pieza en estado ready antes de cerrar el número.',
    });
  }

  for (const article of tree.articles) {
    if (article.status !== 'ready') {
      findings.push({
        severity: 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: `Pieza excluida: estado ${article.status}`,
      });
    }

    if (!article.thesis || !article.thesis.trim()) {
      findings.push({
        severity: article.status === 'ready' ? 'warning' : 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: 'Tesis rectora no consignada en la cabecera del taller.',
      });
    }

    const nonEmptyBlocks = article.blocks.filter((b) => b.content.trim().length > 0);
    if (nonEmptyBlocks.length === 0) {
      findings.push({
        severity: article.status === 'ready' ? 'error' : 'warning',
        articleId: article.id,
        articleTitle: article.title,
        message: 'Pieza sin bloques semánticos con contenido.',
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
            message: 'Bloque de imagen sin fuente válida (src).',
          });
        }
        if (!img.alt.trim() || !img.credit.trim()) {
          findings.push({
            severity: 'warning',
            articleId: article.id,
            articleTitle: article.title,
            message: 'Bloque de imagen sin texto descriptivo (alt) o crédito editorial.',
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
  const readyCount = tree.articles.filter((a) => a.status === 'ready').length;

  return (
    <section className="no-print space-y-8 border-b-2 border-mos-paper/30 pb-8">
      {/* Cabecera de Auditoría en modo oscuro: titular de sección 64px "Todo lo que sale, sale listo." */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="mos-meta text-mos-paper/80">
            AUDITORÍA Y SALIDA · {tree.publication.title} · Nº{' '}
            {String(tree.issue.issue_number).padStart(2, '0')} · {readyCount}/
            {tree.articles.length} EN READY
          </p>

          <EditorialHeadline
            as="h1"
            text="Todo lo que sale, sale listo."
            highlightWord="listo."
            className="font-display font-black text-[clamp(40px,6vw,64px)] leading-[0.95] tracking-[-0.02em] text-mos-paper"
          />
        </div>

        {/* Acciones de exportación en píldoras (>= 44px) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onDownloadHtml}
            className="mos-pill-btn mos-pill-primary"
          >
            <Download className="w-4 h-4" />
            <span>Exportar edición HTML5</span>
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="mos-pill-btn mos-pill-paper-on-dark"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={onDownloadJson}
            className="mos-pill-btn mos-pill-paper-on-dark"
          >
            <FileJson className="w-4 h-4" />
            <span>Respaldo JSON</span>
          </button>
        </div>
      </div>

      {/* Control de filtro de edición */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="mos-meta text-mos-paper/85">
          {findings.length === 0
            ? '0 AVISOS · CONTROL EDITORIAL SUPERADO'
            : `${findings.length} ${findings.length === 1 ? 'AVISO DE MESA' : 'AVISOS DE MESA'}`}
        </span>

        <label className="inline-flex items-center gap-3 min-h-[44px] px-4 rounded-full border border-mos-paper/60 text-[13px] font-semibold text-mos-paper cursor-pointer">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(e) => onToggleOnlyReady(e.target.checked)}
            className="w-4 h-4 accent-[#C2562E]"
          />
          <span>Compilar únicamente piezas aprobadas (ready)</span>
        </label>
      </div>

      {/* Franjas de aviso de auditoría (Sección 7: franja ámbar con texto tinta, etiqueta mono y acción «Corregir» en píldora tinta) */}
      {findings.length === 0 ? (
        <div className="rounded-tile bg-mos-verde text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="mos-meta px-2.5 py-1 rounded-tile-sm bg-mos-ink text-mos-paper">
              LISTO · READY
            </span>
            <p className="text-[15px] font-semibold">
              Todas las piezas del número cuentan con tesis rectora, bloques completos y créditos verificados.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {findings.map((finding, idx) => (
            <div
              key={idx}
              className="rounded-tile bg-mos-ambar text-mos-ink px-5 py-3.5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <span className="mos-meta px-2.5 py-1 rounded-tile-sm border-2 border-mos-ink shrink-0">
                  {String(idx + 1).padStart(2, '0')} · AVISO
                </span>
                <p className="text-[14px] font-medium text-mos-ink">
                  {finding.articleTitle && (
                    <strong className="font-bold">{finding.articleTitle} — </strong>
                  )}
                  <span>{finding.message}</span>
                </p>
              </div>

              {finding.articleId && (
                <Link
                  to={`/articles/${finding.articleId}/edit`}
                  className="mos-pill-btn mos-pill-ink shrink-0"
                >
                  Corregir
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
