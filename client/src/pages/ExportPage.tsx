import React, { useEffect, useMemo, useState } from 'react';
import { mossaicoApi } from '../api/mossaicoApi';
import { EditionMosaicCover } from '../components/export/EditionMosaicCover';
import { EditorialAuditPanel } from '../components/export/EditorialAuditPanel';
import { AppShell } from '../components/layout/AppShell';
import { EditorialHeadline, MossaicoMonogram } from '../components/layout/MossaicoBrand';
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
      themeMode="dark"
    >
      <div className="mos-container py-10 space-y-10 print:p-0 print:max-w-none print:space-y-0">
        {loading ? (
          <div className="no-print rounded-tile border-2 border-mos-paper/50 p-12 text-center">
            <p className="mos-meta text-mos-paper">COMPILANDO MOSAICO DE EDICIÓN...</p>
          </div>
        ) : error || !tree ? (
          <div className="no-print rounded-tile bg-mos-ambar text-mos-ink p-5">
            <span className="mos-meta block mb-1">AVISO</span>
            <p className="font-semibold">{error || 'Árbol de edición no disponible.'}</p>
          </div>
        ) : (
          <>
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

            {/* Pliego compilado sobre papel (listo para lectura integral o impresión directa a PDF) */}
            <section style={cssVars} className="mossaico-editorial-sheet">
              <div className="mossaico-editorial-container">
                {/* Portada generativa de 6 columnas */}
                <EditionMosaicCover
                  publication={tree.publication}
                  issue={tree.issue}
                  allArticles={tree.articles}
                  compiledCount={visibleArticles.length}
                  dateLabel={dateLabel}
                />

                {visibleArticles.length === 0 ? (
                  <div className="mos-tile-empty text-center p-10 space-y-2">
                    <span className="mos-meta block">EDICIÓN SIN PIEZAS SELECCIONADAS</span>
                    <p className="text-[15px] text-mos-ink/80">
                      Aprueba al menos una pieza como <strong>ready</strong> en la Pauta o desactiva el filtro superior para inspeccionar borradores.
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
                          <EditorialHeadline
                            as="h2"
                            text={article.title}
                            className="mossaico-article-title"
                          />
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

                {/* Pie de exportación normativo: monograma + "Compuesto con Mossaico" */}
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
