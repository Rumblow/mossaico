import React, { useEffect, useMemo, useState } from 'react';
import { mossaicoApi } from '../api/mossaicoApi';
import { EditionMosaicCover } from '../components/export/EditionMosaicCover';
import { EditorialAuditPanel } from '../components/export/EditorialAuditPanel';
import { AppShell } from '../components/layout/AppShell';
import { MossaicoMonogram } from '../components/layout/MossaicoBrand';
import { downloadSelfContainedHtml } from '../exporter/htmlExporter';
import { downloadIssueJson } from '../exporter/jsonExporter';
import { useI18n } from '../i18n/I18nContext';
import { BlockRenderer } from '../renderer/blockRenderer';
import { injectThemeTokens, mapTokensToCssVariables } from '../renderer/themeTokens';
import { IssueExportTree } from '../types';

export const ExportPage: React.FC = () => {
  const { locale, t, localizeText } = useI18n();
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
      new Date().toLocaleDateString(locale === 'en' ? 'en-US' : 'es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    [locale]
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
            <p className="mos-meta text-mos-ink/50">{t.export.compiling}</p>
          </div>
        ) : error || !tree ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
            className="no-print module flex-row items-center gap-4"
          >
            <span className="state-tessera state-tessera-key" aria-hidden="true" />
            <p className="text-[14px] leading-[24px]">
              {error || t.export.unavailable}
            </p>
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

            <EditionMosaicCover
              publication={tree.publication}
              issue={tree.issue}
              articles={tree.articles}
              theme={tree.theme}
              dateLabel={dateLabel}
              className="!mb-0"
              style={{ gridColumn: 'span 12' }}
            />

            <section
              style={{ gridColumn: 'span 12', ...cssVars }}
              className="mossaico-editorial-sheet"
            >
              <div className="mossaico-editorial-container">
                {visibleArticles.length === 0 ? (
                  <div className="text-center py-8 space-y-2">
                    <span className="mos-meta block">
                      {t.export.emptyCompiledHeading}
                    </span>
                    <p className="text-[14px] leading-[24px] opacity-80">
                      {t.export.emptyCompiledHint}
                    </p>
                  </div>
                ) : (
                  <>
                    <nav className="mossaico-toc" aria-label={t.export.tocHeading}>
                      <h2 className="mossaico-toc-heading">{t.export.tocHeading}</h2>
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
                            {t.export.piecePrefix}{' '}
                            {String(index + 1).padStart(2, '0')} ·{' '}
                            {localizeText(tree.publication.title)}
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
                    <span>{t.export.colophonBrand}</span>
                  </div>
                  <span className="mossaico-colophon-tagline">
                    {t.export.colophonTagline}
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
