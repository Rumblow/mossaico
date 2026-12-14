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

  // Módulo N2 (4 x 2) de formulario: campos de 48 px, borde 1 px, radio 8 px. «Crear pieza» es la única acción primaria (terracota) de la vista.
  const newPieceModule = (
    <section
      style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
      aria-labelledby="new-piece-heading"
      className="module gap-4"
    >
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2">
          <span className="state-tessera state-tessera-key" aria-hidden="true" />
          <span className="mos-meta text-mos-ink/75">NUEVA PIEZA</span>
        </div>
        <h2 id="new-piece-heading" className="type-module text-mos-ink">
          Incorporar nueva pieza a la edición
        </h2>
      </div>

      <form onSubmit={handleCreateArticle} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="new-piece-title"
            className="block text-[14px] leading-[24px] font-semibold text-mos-ink"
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
            className="mos-field"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="new-piece-thesis"
            className="block text-[14px] leading-[24px] font-semibold text-mos-ink"
          >
            Tesis rectora (opcional)
          </label>
          <input
            id="new-piece-thesis"
            type="text"
            value={newThesis}
            onChange={(e) => setNewThesis(e.target.value)}
            placeholder="Premisa central de la pieza..."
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
            <span>{creating ? 'Incorporando...' : 'Crear pieza'}</span>
          </MagneticPillButton>
        </div>
      </form>
    </section>
  );

  const progressSlots = Math.max(bundle?.articles.length ?? 0, 8);

  return (
    <AppShell
      publicationTitle={bundle?.publication.title}
      issueNumber={bundle?.issue.issue_number}
      themeMode="light"
    >
      <div className="bento">
        {loading ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 2' }}
            className="module-empty items-center justify-center text-center"
          >
            <p className="mos-meta">CARGANDO PAUTA EDITORIAL...</p>
          </div>
        ) : error ? (
          <div
            style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
            className="module flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <span className="state-tessera state-tessera-draft" aria-hidden="true" />
              <div>
                <span className="mos-meta block">AVISO DE CONEXIÓN</span>
                <p className="text-[14px] leading-[24px]">{error}</p>
              </div>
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
              {/* Fila 1–2: Titular Display N1 (8x2) + Contadores N2 (4x2) */}
              <IssueMetadataHeader
                issue={bundle.issue}
                publication={bundle.publication}
                theme={bundle.theme}
                articleCounts={counts}
                onUpdateIssue={handleUpdateIssue}
              />

              {/* Fila 3–4+: Piezas (4x2 N2) + Nueva pieza (4x2 N2) + Teselas vacías de cierre */}
              <ArticleIndexList
                articles={bundle.articles}
                onChangeStatus={handleChangeArticleStatus}
                onReorder={handleReorderArticles}
                onDelete={handleDeleteArticle}
                newPieceModule={newPieceModule}
              />

              {/* Fila final (12 x 1) · Progreso de la edición (N3) + navegación terciaria a exportación */}
              <footer
                style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
                className="module gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="mos-meta text-mos-ink/75">
                      PROGRESO DE LA EDICIÓN
                    </span>
                    <p className="text-[14px] leading-[24px] text-mos-ink/80">
                      {counts.ready} de {counts.total}{' '}
                      {counts.total === 1 ? 'pieza aprobada' : 'piezas aprobadas'} en estado{' '}
                      <code className="font-mono text-[12px]">ready</code>.
                    </p>
                  </div>

                  <Link to="/issue/export" className="btn-tertiary">
                    <span>Ir a exportación</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Fila de teselas de 16 px separadas por junta fina de 8 px */}
                <div className="flex items-center gap-2" aria-hidden="true">
                  {Array.from({ length: progressSlots }).map((_, idx) => {
                    const art = bundle.articles[idx];
                    if (!art) {
                      return (
                        <span
                          key={idx}
                          className="h-4 flex-1 rounded-tile border-2 border-dashed border-mos-ink/25"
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
                        className={`h-4 flex-1 rounded-tile ${bgClass}`}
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
