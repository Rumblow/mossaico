import React, { useEffect, useMemo, useState } from 'react';
import { mossaicoApi } from '../api/mossaicoApi';
import { EditionMosaicCover } from '../components/export/EditionMosaicCover';
import { EditorialAuditPanel } from '../components/export/EditorialAuditPanel';
import { AppShell } from '../components/layout/AppShell';
import { MossaicoMonogram } from '../components/layout/MossaicoBrand';
import { downloadSelfContainedHtml } from '../exporter/htmlExporter';
import { downloadIssueJson } from '../exporter/jsonExporter';
import { BlockRenderer } from '../renderer/blockRenderer';
import { injectThemeTokens, mapTokensToCssVariables } from '../renderer/themeTokens';
import { IssueExportTree } from '../types';

export const ExportPage: React.FC = () => {
  const [tree, setTree] = useState<IssueExportTree | null>(null);
  const [onlyReady, setOnlyReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await mossaicoApi.getExportTree();
        if (!active) return;
        setTree(data);
        injectThemeTokens(data.theme);
      } catch (err) {
        if (!active) return;
        setError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const visibleArticles = useMemo(() => {
    if (!tree) return [];
    const list = onlyReady
      ? tree.articles.filter((a) => a.status === 'ready')
      : tree.articles;
    return list.slice().sort((a, b) => a.sort_order - b.sort_order);
  }, [tree, onlyReady]);

  const cssVars = useMemo(
    () => (tree ? (mapTokensToCssVariables(tree.theme) as React.CSSProperties) : undefined),
    [tree]
  );

  const dateLabel = useMemo(
    () =>
      new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  return (
    <AppShell
      publicationTitle={tree?.publication.title}
      issueNumber={tree?.issue.issue_number}
      defaultArticleId={tree?.articles[0]?.id}
      themeMode="light"
    >
      <div className="bento print:!block print:!p-0 print:!max-w-none">
        {loading ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 2' }}
            className="no-print module-empty items-center justify-center text-center"
          >
            <p className="mos-meta text-mos-ink/50">Compilando edición...</p>
          </div>
        ) : error || !tree ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
            className="no-print module flex-row items-center gap-4"
          >
            <span className="state-tessera state-tessera-key" aria-hidden="true" />
            <p className="text-[14px] leading-[24px]">
              {error || 'Árbol de edición no disponible.'}
            </p>
          </div>
        ) : (
          <>
            {/* Fila 1–2: Resumen de auditoría (8x2 N2) + Exportar (4x2 N2) */}
            <EditorialAuditPanel
              tree={tree}
              onlyReady={onlyReady}
              onToggleOnlyReady={setOnlyReady}
              onDownloadHtml={() =>
                downloadSelfContainedHtml(tree, { onlyReadyArticles: onlyReady })
              }
              onDownloadJson={() => downloadIssueJson(tree)}
              onPrintPdf={() => window.print()}
            />

            {/* Fila 3–5: Portada de la edición (12 x 3) · Único módulo N1 de la vista */}
            <EditionMosaicCover
              publication={tree.publication}
              issue={tree.issue}
              allArticles={tree.articles}
              compiledCount={visibleArticles.length}
              dateLabel={dateLabel}
              style={{ gridColumn: 'span 12', gridRow: 'span 3' }}
            />

            {/* Pliego de lectura continua (12 columnas, N2) listo para impresión nativa a PDF */}
            <section
              style={{ gridColumn: 'span 12', ...cssVars }}
              className="mossaico-editorial-sheet !bg-mos-surface"
            >
              <div className="mossaico-editorial-container">
                {visibleArticles.length === 0 ? (
                  <div className="text-center py-8 space-y-2">
                    <span className="mos-meta block">EDICIÓN SIN PIEZAS COMPILADAS</span>
                    <p className="text-[14px] leading-[24px] text-mos-ink/80">
                      Aprueba al menos una pieza como <strong>ready</strong> en la Pauta o desactiva el filtro superior para revisar borradores.
                    </p>
                  </div>
                ) : (
                  <>
                    <nav className="mossaico-toc" aria-label="Sumario de la edición">
                      <h2 className="mossaico-toc-heading">SUMARIO DE LA EDICIÓN</h2>
                      <ol className="mossaico-toc-list">
                        {visibleArticles.map((art, index) => (
                          <li key={art.id} className="mossaico-toc-item">
                            <span className="mossaico-toc-index">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <a
                              href={`#article-${art.id}`}
                              className="mossaico-toc-link"
                            >
                              {art.title}
                            </a>
                          </li>
                        ))}
                      </ol>
                    </nav>

                    {visibleArticles.map((article, index) => (
                      <article
                        key={article.id}
                        id={`article-${article.id}`}
                        className="mossaico-article"
                      >
                        <header className="mossaico-article-header">
                          <p className="mossaico-article-index-label">
                            PIEZA {String(index + 1).padStart(2, '0')} · {tree.publication.title}
                          </p>
                          <h2 className="mossaico-article-title">{article.title}</h2>
                          {article.thesis && article.thesis.trim() && (
                            <p className="mossaico-article-thesis">
                              {article.thesis.trim()}
                            </p>
                          )}
                        </header>

                        <div className="mossaico-article-body">
                          {article.blocks
                            .slice()
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((block) => (
                              <BlockRenderer key={block.id} block={block} />
                            ))}
                        </div>
                      </article>
                    ))}
                  </>
                )}

                <footer className="mossaico-colophon">
                  <div className="mossaico-colophon-brand">
                    <MossaicoMonogram size={24} />
                    <span>Compuesto con Mossaico</span>
                  </div>
                  <span className="mossaico-colophon-tagline">
                    Del fragmento a la edición.
                  </span>
                </footer>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};
