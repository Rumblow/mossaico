import React, { useEffect, useMemo, useState } from 'react';
import { mossaicoApi } from '../api/mossaicoApi';
import { EditorialAuditPanel } from '../components/export/EditorialAuditPanel';
import { AppShell } from '../components/layout/AppShell';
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

  return (
    <AppShell
      publicationTitle={tree?.publication.title}
      issueBadge={tree ? `Edición Nº ${tree.issue.issue_number}` : undefined}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 print:p-0 print:max-w-none print:space-y-0">
        {loading ? (
          <div className="no-print bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Compilando edición y ejecutando auditoría editorial...
          </div>
        ) : error || !tree ? (
          <div className="no-print bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
            {error || 'No fue posible cargar el árbol de exportación.'}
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

            {/* Maqueta continua de la edición lista para lectura integral e impresión nativa a PDF */}
            <section
              style={cssVars}
              className="mossaico-editorial-sheet rounded-xl shadow-md border border-slate-200"
            >
              <div className="mossaico-editorial-container">
                <header className="mossaico-issue-cover">
                  <p className="mossaico-publication-kicker">{tree.publication.title}</p>
                  <h1 className="mossaico-issue-title">{tree.issue.title}</h1>
                  <div className="mossaico-issue-meta">
                    <span>Edición Nº {tree.issue.issue_number}</span>
                    <span>•</span>
                    <span>
                      {visibleArticles.length}{' '}
                      {visibleArticles.length === 1 ? 'pieza compilada' : 'piezas compiladas'}
                    </span>
                    <span>•</span>
                    <span>
                      {new Date().toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </header>

                {visibleArticles.length === 0 ? (
                  <p className="mossaico-block-paragraph">
                    No hay piezas seleccionadas para compilar en esta vista. Marca al menos un artículo como{' '}
                    <strong>ready</strong> en la Pauta o desactiva el filtro superior para revisar borradores.
                  </p>
                ) : (
                  <>
                    <nav className="mossaico-toc" aria-label="Sumario de la edición">
                      <h2 className="mossaico-toc-heading">Sumario</h2>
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
                            Pieza {String(index + 1).padStart(2, '0')}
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
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};
