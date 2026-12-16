import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { AppShell } from '../components/layout/AppShell';
import { MagneticPillButton } from '../components/layout/MossaicoBrand';
import { ArticleIndexList } from '../components/planning/ArticleIndexList';
import { IssueMetadataHeader } from '../components/planning/IssueMetadataHeader';
import { injectThemeTokens } from '../renderer/themeTokens';
import { ArticleStatus, Issue, IssueBundleResponse } from '../types';

export const IssuePage: React.FC = () => {
  const [bundle, setBundle] = useState<IssueBundleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newThesis, setNewThesis] = useState('');
  const [creating, setCreating] = useState(false);

  const loadActiveIssue = useCallback(async () => {
    try {
      setError(null);
      const data = await mossaicoApi.getActiveIssue();
      setBundle(data);
      injectThemeTokens(data.theme);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActiveIssue();
  }, [loadActiveIssue]);

  const counts = useMemo(() => {
    const articles = bundle?.articles || [];
    return {
      total: articles.length,
      idea: articles.filter((a) => a.status === 'idea').length,
      draft: articles.filter((a) => a.status === 'draft').length,
      ready: articles.filter((a) => a.status === 'ready').length,
    };
  }, [bundle]);

  const handleUpdateIssue = async (
    payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>>
  ) => {
    if (!bundle) return;
    const updated = await mossaicoApi.updateIssue(bundle.issue.id, payload);
    setBundle(updated);
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundle || !newTitle.trim()) return;
    setCreating(true);
    try {
      await mossaicoApi.createArticle({
        issue_id: bundle.issue.id,
        title: newTitle.trim(),
        thesis: newThesis.trim(),
        status: 'idea',
      });
      setNewTitle('');
      setNewThesis('');
      await loadActiveIssue();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const handleChangeArticleStatus = async (
    articleId: string,
    nextStatus: ArticleStatus
  ) => {
    await mossaicoApi.updateArticle(articleId, { status: nextStatus });
    await loadActiveIssue();
  };

  const handleReorderArticles = async (orderedIds: string[]) => {
    if (!bundle) return;
    const updated = await mossaicoApi.reorderIssueArticles(bundle.issue.id, orderedIds);
    setBundle(updated);
  };

  const handleDeleteArticle = async (articleId: string) => {
    await mossaicoApi.deleteArticle(articleId);
    await loadActiveIssue();
  };

  const newPieceModule = (
    <section
      style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
      aria-labelledby="new-piece-heading"
      className="module gap-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="state-tessera state-tessera-key" aria-hidden="true" />
        <h2 id="new-piece-heading" className="type-module text-mos-ink">
          Nueva pieza
        </h2>
      </div>

      <form onSubmit={handleCreateArticle} className="space-y-4 my-auto">
        <div>
          <label htmlFor="new-piece-title" className="sr-only">
            Titular de la pieza
          </label>
          <input
            id="new-piece-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Título preliminar..."
            required
            className="mos-field"
          />
        </div>

        <div>
          <label htmlFor="new-piece-thesis" className="sr-only">
            Tesis rectora (opcional)
          </label>
          <input
            id="new-piece-thesis"
            type="text"
            value={newThesis}
            onChange={(e) => setNewThesis(e.target.value)}
            placeholder="Tesis o enfoque (opcional)..."
            className="mos-field"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <MagneticPillButton
            type="submit"
            variant="primary"
            disabled={creating || !newTitle.trim()}
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Creando...' : 'Crear pieza'}</span>
          </MagneticPillButton>
        </div>
      </form>
    </section>
  );

  const progressSlots = Math.max(bundle?.articles.length ?? 0, 6);

  return (
    <AppShell
      publicationTitle={bundle?.publication.title}
      issueNumber={bundle?.issue.issue_number}
      defaultArticleId={bundle?.articles[0]?.id}
      themeMode="light"
    >
      <div className="bento">
        {loading ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 2' }}
            className="module-empty items-center justify-center text-center"
          >
            <p className="mos-meta text-mos-ink/50">Cargando pauta...</p>
          </div>
        ) : error ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
            className="module flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <span className="state-tessera state-tessera-draft" aria-hidden="true" />
              <p className="text-[14px]">{error}</p>
            </div>
            <MagneticPillButton
              type="button"
              variant="secondary"
              onClick={loadActiveIssue}
            >
              Reintentar
            </MagneticPillButton>
          </div>
        ) : (
          bundle && (
            <>
              <IssueMetadataHeader
                issue={bundle.issue}
                publication={bundle.publication}
                theme={bundle.theme}
                articleCounts={counts}
                onUpdateIssue={handleUpdateIssue}
              />

              <ArticleIndexList
                articles={bundle.articles}
                onChangeStatus={handleChangeArticleStatus}
                onReorder={handleReorderArticles}
                onDelete={handleDeleteArticle}
                newPieceModule={newPieceModule}
              />

              {/* Barra inferior limpia de avance de edición */}
              <footer
                style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
                className="module gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[14px] text-mos-ink/70">
                    <strong className="font-semibold text-mos-ink">
                      {counts.ready} de {counts.total}
                    </strong>{' '}
                    {counts.total === 1 ? 'pieza lista' : 'piezas listas'} para exportar
                  </span>

                  <Link to="/issue/export" className="btn-tertiary">
                    <span>Ir a auditoría</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="flex items-center gap-2" aria-hidden="true">
                  {Array.from({ length: progressSlots }).map((_, idx) => {
                    const art = bundle.articles[idx];
                    if (!art) {
                      return (
                        <span
                          key={idx}
                          className="h-2.5 flex-1 rounded-full bg-mos-paper border border-mos-line"
                        />
                      );
                    }
                    const bgClass =
                      art.status === 'ready'
                        ? 'bg-mos-verde'
                        : art.status === 'draft'
                          ? 'bg-mos-ambar'
                          : 'bg-mos-piedra';
                    return (
                      <span
                        key={art.id}
                        className={`h-2.5 flex-1 rounded-full ${bgClass}`}
                      />
                    );
                  })}
                </div>
              </footer>
            </>
          )
        )}
      </div>
    </AppShell>
  );
};
