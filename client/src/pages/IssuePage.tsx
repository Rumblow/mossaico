import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookImage, Layers, Palette, Plus } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { resolveIssueCoverConfig } from '../components/export/EditionMosaicCover';
import { AppShell } from '../components/layout/AppShell';
import { MagneticPillButton } from '../components/layout/MossaicoBrand';
import { ArticleIndexList } from '../components/planning/ArticleIndexList';
import { IssueCoverStudio } from '../components/planning/IssueCoverStudio';
import { IssueMetadataHeader } from '../components/planning/IssueMetadataHeader';
import { ThemeTypographyStudio } from '../components/planning/ThemeTypographyStudio';
import { useI18n } from '../i18n/I18nContext';
import {
  FONT_PAIRING_PRESETS,
  injectThemeTokens,
  READING_SCALE_PRESETS,
} from '../renderer/themeTokens';
import {
  ArticleStatus,
  Issue,
  IssueBundleResponse,
  IssueCoverConfig,
  ReadingScaleId,
  TypographyPairingId,
} from '../types';

type IssueTab = 'sumario' | 'portada' | 'tema';

export const IssuePage: React.FC = () => {
  const { t, localizeText } = useI18n();
  const [bundle, setBundle] = useState<IssueBundleResponse | null>(null);
  const [activeTab, setActiveTab] = useState<IssueTab>('sumario');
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

  const resolvedCover = useMemo(
    () =>
      bundle
        ? resolveIssueCoverConfig(bundle.issue, bundle.articles)
        : null,
    [bundle]
  );

  const handleUpdateIssue = async (
    payload: Partial<Pick<Issue, 'title' | 'issue_number' | 'status'>>
  ) => {
    if (!bundle) return;
    const updated = await mossaicoApi.updateIssue(bundle.issue.id, payload);
    setBundle(updated);
  };

  const handleSaveCover = async (nextCover: IssueCoverConfig) => {
    if (!bundle) return;
    const updated = await mossaicoApi.updateIssueCover(bundle.issue.id, nextCover);
    setBundle(updated);
  };

  const handleToggleFeaturedInCover = async (articleId: string) => {
    if (!bundle || !resolvedCover) return;
    const exists = resolvedCover.featured_article_ids.includes(articleId);
    const nextIds = exists
      ? resolvedCover.featured_article_ids.filter((id) => id !== articleId)
      : [...resolvedCover.featured_article_ids, articleId];
    const updated = await mossaicoApi.updateIssueCover(bundle.issue.id, {
      ...resolvedCover,
      featured_article_ids: nextIds,
    });
    setBundle(updated);
  };

  const handleSelectTheme = async (themeId: string) => {
    if (!bundle) return;
    await mossaicoApi.setActiveTheme(themeId, bundle.publication.id);
    await loadActiveIssue();
  };

  const handleUpdateTypography = async (
    themeId: string,
    pairingId: TypographyPairingId,
    scaleId: ReadingScaleId
  ) => {
    const pairing =
      FONT_PAIRING_PRESETS.find((p) => p.id === pairingId) ||
      FONT_PAIRING_PRESETS[2];
    const scale =
      READING_SCALE_PRESETS.find((s) => s.id === scaleId) ||
      READING_SCALE_PRESETS[1];

    await mossaicoApi.updateThemeTokens(themeId, {
      typography: {
        pairing_id: pairing.id,
        reading_scale: scale.id,
        font_family_serif: pairing.font_family_serif,
        font_family_sans: pairing.font_family_sans,
        font_family_mono: pairing.font_family_mono,
        base_font_size: scale.base_font_size,
        line_height_reading: scale.line_height_reading,
        scale_ratio: scale.scale_ratio,
      },
      spacing: {
        block_gap: scale.block_gap,
      },
    });

    await loadActiveIssue();
  };

  const handleCloneTheme = async (sourceThemeId: string, customName: string) => {
    await mossaicoApi.cloneTheme(sourceThemeId, customName, true);
    await loadActiveIssue();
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
          {t.planning.newPieceTitle}
        </h2>
      </div>

      <form onSubmit={handleCreateArticle} className="space-y-4 my-auto">
        <div>
          <label htmlFor="new-piece-title" className="sr-only">
            {t.planning.newPiecePlaceholder}
          </label>
          <input
            id="new-piece-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t.planning.newPiecePlaceholder}
            required
            className="mos-field"
          />
        </div>

        <div>
          <label htmlFor="new-piece-thesis" className="sr-only">
            {t.planning.newThesisPlaceholder}
          </label>
          <input
            id="new-piece-thesis"
            type="text"
            value={newThesis}
            onChange={(e) => setNewThesis(e.target.value)}
            placeholder={t.planning.newThesisPlaceholder}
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
            <span>
              {creating ? t.planning.creatingPiece : t.planning.createPiece}
            </span>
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
            <p className="mos-meta text-mos-ink/50">{t.planning.loading}</p>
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
              {t.planning.retry}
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

              <div
                style={{ gridColumn: 'span 12' }}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="mos-stage-mosaic" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'sumario'}
                    onClick={() => setActiveTab('sumario')}
                    className={`mos-stage-cell cursor-pointer ${
                      activeTab === 'sumario'
                        ? 'mos-stage-cell-light-active'
                        : 'mos-stage-cell-light'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {t.planning.tabContents} ({bundle.articles.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'portada'}
                    onClick={() => setActiveTab('portada')}
                    className={`mos-stage-cell cursor-pointer ${
                      activeTab === 'portada'
                        ? 'mos-stage-cell-light-active'
                        : 'mos-stage-cell-light'
                    }`}
                  >
                    <BookImage className="w-3.5 h-3.5" />
                    <span>{t.planning.tabCover}</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'tema'}
                    onClick={() => setActiveTab('tema')}
                    className={`mos-stage-cell cursor-pointer ${
                      activeTab === 'tema'
                        ? 'mos-stage-cell-light-active'
                        : 'mos-stage-cell-light'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>{t.planning.tabTheme}</span>
                  </button>
                </div>

                <span className="mos-meta text-mos-ink/45">
                  {t.planning.activeThemePrefix} {localizeText(bundle.theme.name)}
                </span>
              </div>

              {activeTab === 'sumario' && (
                <>
                  <ArticleIndexList
                    articles={bundle.articles}
                    featuredIds={resolvedCover?.featured_article_ids || []}
                    onToggleFeatured={handleToggleFeaturedInCover}
                    onChangeStatus={handleChangeArticleStatus}
                    onReorder={handleReorderArticles}
                    onDelete={handleDeleteArticle}
                    newPieceModule={newPieceModule}
                  />

                  <footer
                    style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
                    className="module gap-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="text-[14px] text-mos-ink/70">
                        <strong className="font-semibold text-mos-ink">
                          {counts.ready} {t.planning.readyProgressOf} {counts.total}
                        </strong>{' '}
                        {counts.total === 1
                          ? t.planning.pieceReadySingular
                          : t.planning.pieceReadyPlural}
                      </span>

                      <Link to="/issue/export" className="btn-tertiary">
                        <span>{t.planning.goToAudit}</span>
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
              )}

              {activeTab === 'portada' && (
                <IssueCoverStudio
                  issue={bundle.issue}
                  publication={bundle.publication}
                  theme={bundle.theme}
                  articles={bundle.articles}
                  onSaveCover={handleSaveCover}
                />
              )}

              {activeTab === 'tema' && (
                <ThemeTypographyStudio
                  activeTheme={bundle.theme}
                  availableThemes={bundle.available_themes || [bundle.theme]}
                  onSelectTheme={handleSelectTheme}
                  onUpdateTypography={handleUpdateTypography}
                  onCloneTheme={handleCloneTheme}
                />
              )}
            </>
          )
        )}
      </div>
    </AppShell>
  );
};
