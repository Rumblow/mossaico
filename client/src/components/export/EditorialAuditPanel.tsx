import React from 'react';
import { Link } from 'react-router-dom';
import { Download, FileJson, Printer } from 'lucide-react';
import { parseImageBlockContent } from '../../renderer/blockRenderer';
import { EditorialAuditFinding, IssueExportTree } from '../../types';
import { MagneticPillButton } from '../layout/MossaicoBrand';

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

/**
 * Fila 1–2 de la Bento Grid de Auditoría y Exportación (Sección 7 y 9 de design.md v2):
 * - Módulo izquierdo (8x2, N2): Resumen de auditoría con filas neutras, tesela ámbar de 16 px, texto tinta y acción terciaria «Corregir».
 * - Módulo derecho (4x2, N2): Exportar con única acción primaria terracota «Descargar HTML5» y acciones secundarias sin relleno.
 */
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
    <>
      {/* Módulo (8 x 2) · Resumen de auditoría (N2) */}
      <section
        style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
        className="no-print module module-lg gap-4"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="mos-meta text-mos-ink/75">
              AUDITORÍA · CONTROL PREVIO A LA SALIDA
            </span>
            <span className="mos-meta text-mos-ink/75">
              {readyCount} / {tree.articles.length} EN READY
            </span>
          </div>

          <h2 className="type-section text-mos-ink">
            Todo lo que sale, sale listo.
          </h2>
        </div>

        {/* Avisos de auditoría: filas neutras dentro del módulo de resumen con tesela ámbar de 16 px y enlace terciario «Corregir» */}
        <div className="divide-y divide-mos-line border-t border-mos-line pt-2 my-auto">
          {findings.length === 0 ? (
            <div className="py-4 flex items-center gap-4">
              <span className="state-tessera state-tessera-ready" aria-hidden="true" />
              <p className="text-[14px] leading-[24px] text-mos-ink">
                Control editorial superado: todas las piezas aprobadas cuentan con tesis rectora, bloques completos y créditos verificados.
              </p>
            </div>
          ) : (
            findings.map((finding, idx) => (
              <div
                key={idx}
                className="py-2 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`state-tessera ${
                      finding.severity === 'error'
                        ? 'state-tessera-key'
                        : 'state-tessera-draft'
                    }`}
                    aria-hidden="true"
                  />
                  <p className="text-[14px] leading-[24px] text-mos-ink">
                    {finding.articleTitle && (
                      <strong className="font-semibold">
                        {finding.articleTitle} —{' '}
                      </strong>
                    )}
                    <span>{finding.message}</span>
                  </p>
                </div>

                {finding.articleId && (
                  <Link
                    to={`/articles/${finding.articleId}/edit`}
                    className="btn-tertiary shrink-0"
                  >
                    Corregir
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Módulo (4 x 2) · Exportar (N2): «Descargar HTML5» es la única acción primaria terracota; Imprimir y JSON son secundarias sin relleno */}
      <aside
        style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
        className="no-print module gap-4"
      >
        <div className="space-y-2">
          <span className="mos-meta text-mos-ink/75">SALIDA DE EDICIÓN</span>
          <h2 className="type-module text-mos-ink">Exportar mosaico</h2>
        </div>

        <div className="space-y-2">
          <MagneticPillButton
            type="button"
            variant="primary"
            onClick={onDownloadHtml}
            className="w-full"
          >
            <Download className="w-4 h-4" />
            <span>Descargar HTML5</span>
          </MagneticPillButton>

          <MagneticPillButton
            type="button"
            variant="secondary"
            onClick={onPrintPdf}
            className="w-full"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </MagneticPillButton>

          <MagneticPillButton
            type="button"
            variant="secondary"
            onClick={onDownloadJson}
            className="w-full"
          >
            <FileJson className="w-4 h-4" />
            <span>Exportar JSON</span>
          </MagneticPillButton>
        </div>

        <label className="pt-2 border-t border-mos-line flex items-center gap-2 min-h-[48px] text-[14px] leading-[24px] text-mos-ink cursor-pointer">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(e) => onToggleOnlyReady(e.target.checked)}
            className="w-4 h-4 accent-[#C2562E]"
          />
          <span>Compilar solo piezas en ready</span>
        </label>
      </aside>
    </>
  );
};
