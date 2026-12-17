import React, { useEffect, useState } from 'react';
import { Check, Star } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import {
  Article,
  Issue,
  IssueCoverConfig,
  IssueCoverLayout,
  Publication,
  Theme,
} from '../../types';
import { EditorialImageInput } from '../common/EditorialImageInput';
import {
  EditionMosaicCover,
  resolveIssueCoverConfig,
} from '../export/EditionMosaicCover';
import { MagneticPillButton } from '../layout/MossaicoBrand';

export interface IssueCoverStudioProps {
  issue: Issue;
  publication: Publication;
  theme: Theme;
  articles: Article[];
  onSaveCover: (nextCover: IssueCoverConfig) => Promise<void>;
}

const LAYOUT_IDS: IssueCoverLayout[] = [
  'classic_vertical',
  'bleed_image',
  'minimal_typographic',
];

export const IssueCoverStudio: React.FC<IssueCoverStudioProps> = ({
  issue,
  publication,
  theme,
  articles,
  onSaveCover,
}) => {
  const { t, localizeText } = useI18n();
  const [draft, setDraft] = useState<IssueCoverConfig>(() =>
    resolveIssueCoverConfig(issue, articles)
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraft(resolveIssueCoverConfig(issue, articles));
  }, [issue, articles]);

  const toggleFeaturedArticle = (articleId: string) => {
    setDraft((prev) => {
      const exists = prev.featured_article_ids.includes(articleId);
      const nextIds = exists
        ? prev.featured_article_ids.filter((id) => id !== articleId)
        : [...prev.featured_article_ids, articleId];
      return { ...prev, featured_article_ids: nextIds };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await onSaveCover(draft);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        style={{ gridColumn: 'span 5' }}
        className="module !justify-start gap-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="mos-meta text-mos-ink/50 block">
              {t.coverStudio.kicker}
            </span>
            <h2 className="type-module text-mos-ink">{t.coverStudio.heading}</h2>
          </div>

          {savedToast && (
            <span className="mos-meta text-mos-verde">{t.coverStudio.saved}</span>
          )}
        </div>

        <div className="space-y-2">
          <span className="mos-meta text-mos-ink/55 block">
            {t.coverStudio.composition}
          </span>
          <div className="grid grid-cols-1 gap-2">
            {LAYOUT_IDS.map((layoutId) => {
              const active = draft.layout === layoutId;
              const meta = t.coverStudio.layouts[layoutId];
              return (
                <button
                  key={layoutId}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, layout: layoutId }))}
                  className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-mos-ink text-mos-paper border-mos-ink'
                      : 'bg-mos-paper/60 text-mos-ink border-mos-line hover:border-mos-ink/40'
                  }`}
                >
                  <div className="font-semibold text-[14px]">{meta.title}</div>
                  <div
                    className={`text-[12.5px] leading-[18px] mt-0.5 ${
                      active ? 'text-mos-paper/75' : 'text-mos-ink/65'
                    }`}
                  >
                    {meta.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label
              htmlFor="cover-issue-label"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              {t.coverStudio.issueLabelField}
            </label>
            <input
              id="cover-issue-label"
              type="text"
              value={draft.issue_label}
              onChange={(e) =>
                setDraft((p) => ({ ...p, issue_label: e.target.value }))
              }
              placeholder={t.coverStudio.issueLabelPlaceholder}
              className="mos-field font-mono !text-[13px]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="cover-title"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              {t.coverStudio.titleField}
            </label>
            <input
              id="cover-title"
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              required
              className="mos-field"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="cover-subtitle"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              {t.coverStudio.subtitleField}
            </label>
            <textarea
              id="cover-subtitle"
              rows={2}
              value={draft.subtitle}
              onChange={(e) =>
                setDraft((p) => ({ ...p, subtitle: e.target.value }))
              }
              placeholder={t.coverStudio.subtitlePlaceholder}
              className="mos-field resize-y"
            />
          </div>
        </div>

        {draft.layout !== 'minimal_typographic' && (
          <div className="space-y-2.5 pt-2 border-t border-mos-line/70">
            <span className="mos-meta text-mos-ink/55 block">
              {t.coverStudio.coverImageHeading}
            </span>
            <EditorialImageInput
              src={draft.cover_image.src}
              urlPlaceholder={t.coverStudio.imageUrlPlaceholder}
              onChangeSrc={(nextSrc) => {
                const nextDraft: IssueCoverConfig = {
                  ...draft,
                  cover_image: { ...draft.cover_image, src: nextSrc },
                };
                setDraft(nextDraft);
                // Persistir automáticamente al subir o quitar una imagen desde el dispositivo
                if (nextSrc.startsWith('data:image/') || nextSrc === '') {
                  setSaving(true);
                  void onSaveCover(nextDraft)
                    .then(() => {
                      setSavedToast(true);
                      window.setTimeout(() => setSavedToast(false), 2500);
                    })
                    .finally(() => setSaving(false));
                }
              }}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={draft.cover_image.alt}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    cover_image: { ...p.cover_image, alt: e.target.value },
                  }))
                }
                placeholder={t.coverStudio.imageAltPlaceholder}
                className="mos-field"
              />
              <input
                type="text"
                value={draft.cover_image.credit}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    cover_image: { ...p.cover_image, credit: e.target.value },
                  }))
                }
                placeholder={t.coverStudio.imageCreditPlaceholder}
                className="mos-field"
              />
            </div>
          </div>
        )}

        <div className="space-y-2 pt-2 border-t border-mos-line/70">
          <span className="mos-meta text-mos-ink/55 block">
            {t.coverStudio.featuredHeading} ({draft.featured_article_ids.length})
          </span>
          {articles.length === 0 ? (
            <p className="text-[13px] text-mos-ink/55">
              {t.coverStudio.noArticlesHint}
            </p>
          ) : (
            <div className="space-y-1.5">
              {articles.map((art) => {
                const isFeatured = draft.featured_article_ids.includes(art.id);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => toggleFeaturedArticle(art.id)}
                    className={`w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 text-[13.5px] cursor-pointer transition-colors ${
                      isFeatured
                        ? 'bg-mos-paper border-mos-terracota/60 text-mos-ink font-medium'
                        : 'bg-mos-surface border-mos-line text-mos-ink/70 hover:border-mos-ink/30'
                    }`}
                  >
                    <span className="truncate">{art.title}</span>
                    <Star
                      className={`w-4 h-4 shrink-0 ${
                        isFeatured
                          ? 'fill-mos-terracota text-mos-terracota'
                          : 'text-mos-ink/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <MagneticPillButton type="submit" variant="primary" disabled={saving}>
            <Check className="w-4 h-4" />
            <span>
              {saving ? t.coverStudio.savingCover : t.coverStudio.saveCover}
            </span>
          </MagneticPillButton>
        </div>
      </form>

      <section
        style={{ gridColumn: 'span 7' }}
        className="module !justify-start gap-4"
      >
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/50">
            {t.coverStudio.previewHeader}
          </span>
          <span className="mos-meta text-mos-ink/45">{localizeText(theme.name)}</span>
        </div>

        <EditionMosaicCover
          publication={publication}
          issue={issue}
          articles={articles}
          coverOverride={draft}
          theme={theme}
          className="!mb-0"
        />
      </section>
    </>
  );
};
