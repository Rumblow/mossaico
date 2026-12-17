import React from 'react';
import { useI18n } from '../../i18n/I18nContext';
import { isSafeEditorialUrl } from '../../renderer/blockRenderer';
import { mapTokensToCssVariables } from '../../renderer/themeTokens';
import {
  Article,
  Issue,
  IssueCoverConfig,
  Publication,
  Theme,
} from '../../types';
import { EditorialHeadline, MossaicoMonogram } from '../layout/MossaicoBrand';

export function resolveIssueCoverConfig(
  issue: Issue,
  articles: Pick<Article, 'id' | 'title'>[]
): IssueCoverConfig {
  const raw = issue.cover;
  return {
    layout:
      raw?.layout === 'bleed_image' || raw?.layout === 'minimal_typographic'
        ? raw.layout
        : 'classic_vertical',
    title: raw?.title?.trim() || issue.title,
    subtitle: raw?.subtitle ?? '',
    issue_label:
      raw?.issue_label?.trim() ||
      `Edición N.º ${String(issue.issue_number).padStart(2, '0')}`,
    cover_image: {
      src: raw?.cover_image?.src ?? '',
      alt: raw?.cover_image?.alt ?? '',
      credit: raw?.cover_image?.credit ?? '',
    },
    featured_article_ids: Array.isArray(raw?.featured_article_ids)
      ? raw!.featured_article_ids
      : articles.slice(0, 2).map((a) => a.id),
  };
}

export interface EditionMosaicCoverProps {
  publication: Publication;
  issue: Issue;
  articles: Pick<Article, 'id' | 'title' | 'thesis' | 'status'>[];
  coverOverride?: IssueCoverConfig;
  theme?: Theme;
  dateLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renderiza la Portada Estructurada de Edición (`issues.cover_json`) en cualquiera
 * de sus 3 composiciones cerradas (Clásica vertical, Imagen a sangre, Tipográfica minimalista),
 * lista para previsualización en vivo y salto de página automático en @media print.
 */
export const EditionMosaicCover: React.FC<EditionMosaicCoverProps> = ({
  publication,
  issue,
  articles,
  coverOverride,
  theme,
  dateLabel,
  className = '',
  style,
}) => {
  const { t, localizeText } = useI18n();
  const cover = coverOverride ?? resolveIssueCoverConfig(issue, articles);
  const pubTitle = localizeText(publication.title);
  const issueLabel = localizeText(cover.issue_label);
  const coverCredit = localizeText(cover.cover_image.credit);
  const featuredArticles = cover.featured_article_ids
    .map((id) => articles.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const hasValidImage = isSafeEditorialUrl(cover.cover_image.src);
  const themeVars = theme
    ? (mapTokensToCssVariables(theme) as React.CSSProperties)
    : undefined;

  const mergedStyle: React.CSSProperties = {
    ...themeVars,
    ...style,
  };

  /* 2. Imagen a sangre con texto superpuesto */
  if (cover.layout === 'bleed_image') {
    return (
      <header
        style={mergedStyle}
        className={`mossaico-structured-cover mossaico-cover-bleed ${className}`.trim()}
      >
        {hasValidImage && (
          <img
            src={cover.cover_image.src}
            alt={cover.cover_image.alt || cover.title}
            className="mossaico-cover-bleed-bg"
          />
        )}
        <div className="mossaico-cover-bleed-scrim" aria-hidden="true" />

        <div className="mossaico-cover-bleed-layer mossaico-cover-topline">
          <span>{pubTitle}</span>
          <span>
            {issueLabel}
            {dateLabel ? ` · ${dateLabel}` : ''}
          </span>
        </div>

        <div className="mossaico-cover-bleed-layer space-y-6 my-auto py-10">
          <div>
            <EditorialHeadline
              as="h1"
              text={cover.title}
              className="mossaico-cover-display-title"
            />
            {cover.subtitle.trim() && (
              <p className="mossaico-cover-subtitle">{cover.subtitle.trim()}</p>
            )}
          </div>
        </div>

        <div className="mossaico-cover-bleed-layer space-y-4">
          {featuredArticles.length > 0 && (
            <div className="mossaico-cover-featured">
              <p className="mossaico-cover-featured-label">
                {t.coverStudio.inThisIssue}
              </p>
              <ul className="mossaico-cover-featured-list">
                {featuredArticles.map((art) => (
                  <li key={art.id} className="mossaico-cover-featured-item">
                    {art.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider opacity-80 pt-2">
            <span className="inline-flex items-center gap-2">
              <MossaicoMonogram size={24} inverted />
              <span>Mossaico</span>
            </span>
            {coverCredit && (
              <span>
                {t.coverStudio.coverCreditPrefix} {coverCredit}
              </span>
            )}
          </div>
        </div>
      </header>
    );
  }

  /* 3. Tipográfica minimalista */
  if (cover.layout === 'minimal_typographic') {
    return (
      <header
        style={mergedStyle}
        className={`mossaico-structured-cover mossaico-cover-minimal ${className}`.trim()}
      >
        <div className="mossaico-cover-topline">
          <span>{pubTitle}</span>
          <span>
            {issueLabel}
            {dateLabel ? ` · ${dateLabel}` : ''}
          </span>
        </div>

        <div className="my-auto py-6">
          <EditorialHeadline
            as="h1"
            text={cover.title}
            className="mossaico-cover-display-title !text-[clamp(40px,5.5vw,68px)]"
          />
          <div className="mossaico-cover-minimal-rule" aria-hidden="true" />
          {cover.subtitle.trim() && (
            <p className="mossaico-cover-subtitle">{cover.subtitle.trim()}</p>
          )}
        </div>

        <div className="space-y-6">
          {featuredArticles.length > 0 && (
            <div className="mossaico-cover-featured">
              <p className="mossaico-cover-featured-label">
                {t.coverStudio.featuredOfIssue}
              </p>
              <ul className="mossaico-cover-featured-list">
                {featuredArticles.map((art, idx) => (
                  <li key={art.id} className="mossaico-cover-featured-item">
                    <span className="font-mono text-[12px] opacity-60 mr-2">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {art.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-wider opacity-70">
              <MossaicoMonogram size={24} />
              <span>{pubTitle}</span>
            </span>
          </div>
        </div>
      </header>
    );
  }

  /* 1. Clásica vertical (por defecto) */
  return (
    <header
      style={mergedStyle}
      className={`mossaico-structured-cover mossaico-cover-classic ${className}`.trim()}
    >
      <div className="mossaico-cover-topline">
        <span>{publication.title}</span>
        <span>
          {cover.issue_label}
          {dateLabel ? ` · ${dateLabel}` : ''}
        </span>
      </div>

      <div>
        <EditorialHeadline
          as="h1"
          text={cover.title}
          className="mossaico-cover-display-title"
        />
        {cover.subtitle.trim() && (
          <p className="mossaico-cover-subtitle">{cover.subtitle.trim()}</p>
        )}
      </div>

      {hasValidImage && (
        <figure className="mossaico-cover-media-frame">
          <img
            src={cover.cover_image.src}
            alt={cover.cover_image.alt || cover.title}
            className="mossaico-cover-media-img"
          />
          {coverCredit && (
            <figcaption className="mossaico-cover-media-credit">
              {t.coverStudio.coverCreditPrefix} {coverCredit}
            </figcaption>
          )}
        </figure>
      )}

      {featuredArticles.length > 0 && (
        <div className="mossaico-cover-featured">
          <p className="mossaico-cover-featured-label">
            {t.coverStudio.featuredOnCover}
          </p>
          <ul className="mossaico-cover-featured-list">
            {featuredArticles.map((art) => (
              <li key={art.id} className="mossaico-cover-featured-item">
                {art.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};
