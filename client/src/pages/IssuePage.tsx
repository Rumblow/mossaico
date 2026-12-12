import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileOutput, Plus } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { AppShell } from '../components/layout/AppShell';
import { ArticleIndexList } from '../components/planning/ArticleIndexList';
import { IssueMetadataHeader } from '../components/planning/IssueMetadataHeader';
import { injectThemeTokens } from '../renderer/themeTokens';
import { ArticleStatus, Issue, IssueBundleResponse } from '../types';

export const IssuePage: React.FC = () => {
  const navigate = useNavigate();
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

  const handleCreateArticle = async (e: React.FormEvent, openImmediately = false) => {
    e.preventDefault();
    if (!bundle || !newTitle.trim()) return;
    setCreating(true);
    try {
      const created = await mossaicoApi.createArticle({
        issue_id: bundle.issue.id,
        title: newTitle.trim(),
        thesis: newThesis.trim(),
        status: 'idea',
      });
      setNewTitle('');
      setNewThesis('');
      if (openImmediately) {
        navigate(`/articles/${created.article.id}/edit`);
      } else {
        await loadActiveIssue();
      }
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

  return (
    <AppShell
      publicationTitle={bundle?.publication.title}
      issueBadge={bundle ? `Edición Nº ${bundle.issue.issue_number}` : undefined}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Cargando pauta editorial activa...
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
            {error}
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

              {/* Formulario ágil de alta de pieza en el sumario */}
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                  Incorporar Nueva Pieza a la Edición
                </h2>
                <form
                  onSubmit={(e) => handleCreateArticle(e, false)}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                  <div className="md:col-span-5">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Título preliminar del artículo..."
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <input
                      type="text"
                      value={newThesis}
                      onChange={(e) => setNewThesis(e.target.value)}
                      placeholder="Tesis o hipótesis inicial (opcional)..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <button
                      type="submit"
                      disabled={creating || !newTitle.trim()}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear pieza</span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Índice ordenado del número */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Sumario e Índice Ordenado ({bundle.articles.length} piezas)
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/issue/export')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
                  >
                    <FileOutput className="w-3.5 h-3.5" />
                    <span>Ir a previsualización integral y exportación</span>
                  </button>
                </div>

                <ArticleIndexList
                  articles={bundle.articles}
                  onChangeStatus={handleChangeArticleStatus}
                  onReorder={handleReorderArticles}
                  onDelete={handleDeleteArticle}
                />
              </section>
            </>
          )
        )}
      </div>
    </AppShell>
  );
};
