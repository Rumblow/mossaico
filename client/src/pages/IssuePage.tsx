import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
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

  // Tesela terracota para incorporar nueva pieza (Sección 7 de design.md: borde 2px blanco, fondo transparente, texto blanco)
  const newPieceTile = (
    <section
      style={{ gridColumn: 'span 2', gridRow: 'span 2' }}
      aria-labelledby="new-piece-heading"
      className="mos-tile mos-tile-terracota gap-5"
    >
      <div className="space-y-2">
        <span className="mos-meta text-white">ACCIÓN · NUEVA TESELA</span>
        <h3
          id="new-piece-heading"
          className="font-display font-black text-[clamp(28px,3vw,38px)] leading-[1.02] tracking-[-0.02em] text-white"
        >
          Incorporar nueva pieza a la edición
        </h3>
      </div>

      <form onSubmit={handleCreateArticle} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="new-piece-title"
            className="block text-[14px] font-semibold text-white"
          >
            Titular de trabajo
          </label>
          <input
            id="new-piece-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Ej. La retícula como gramática del pensamiento"
            required
            className="mos-input-on-terracota"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="new-piece-thesis"
            className="block text-[14px] font-semibold text-white"
          >
            Tesis rectora (opcional)
          </label>
          <input
            id="new-piece-thesis"
            type="text"
            value={newThesis}
            onChange={(e) => setNewThesis(e.target.value)}
            placeholder="Premisa central que sostendrá la pieza..."
            className="mos-input-on-terracota"
          />
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={creating || !newTitle.trim()}
            className="mos-pill-btn mos-pill-ink"
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Incorporando...' : 'Crear pieza'}</span>
          </button>
        </div>
      </form>
    </section>
  );

  return (
    <AppShell
      publicationTitle={bundle?.publication.title}
      issueNumber={bundle?.issue.issue_number}
      themeMode="light"
    >
      <div className="mos-container py-10 space-y-10">
        {loading ? (
          <div className="mos-tile-empty p-12 text-center">
            <p className="mos-meta">CARGANDO PAUTA EDITORIAL...</p>
          </div>
        ) : error ? (
          <div className="rounded-tile bg-mos-ambar text-mos-ink border-2 border-mos-ink p-5 flex items-center justify-between gap-4">
            <div>
              <span className="mos-meta block mb-1">AVISO DE CONEXIÓN</span>
              <p className="font-semibold text-[14px]">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadActiveIssue}
              className="mos-pill-btn mos-pill-ink"
            >
              Reintentar
            </button>
          </div>
        ) : (
          bundle && (
            <>
              <IssueMetadataHeader
                issue={bundle.issue}
                publication={bundle.publication}
                theme={bundle.theme}
                articles={bundle.articles}
                articleCounts={counts}
                onUpdateIssue={handleUpdateIssue}
              />

              {/* Sumario en mosaico de teselas */}
              <section className="space-y-4" aria-labelledby="sumario-mosaic-heading">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 id="sumario-mosaic-heading" className="mos-meta">
                      MOSAICO DE PIEZAS · SECUENCIA DEL SUMARIO ({bundle.articles.length})
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/issue/export')}
                    className="mos-pill-btn mos-pill-paper"
                  >
                    <span>Pasar a auditoría y exportación</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <ArticleIndexList
                  articles={bundle.articles}
                  onChangeStatus={handleChangeArticleStatus}
                  onReorder={handleReorderArticles}
                  onDelete={handleDeleteArticle}
                  newPieceTile={newPieceTile}
                />
              </section>
            </>
          )
        )}
      </div>
    </AppShell>
  );
};
