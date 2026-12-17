import React, { useMemo } from 'react';
import {
  formatPublicationIssueLabel,
  useI18n,
} from '../../i18n/I18nContext';
import { BlockRenderer } from '../../renderer/blockRenderer';
import { mapTokensToCssVariables } from '../../renderer/themeTokens';
import { Block, Theme } from '../../types';

export interface LiveEditorialPreviewProps {
  publicationTitle: string;
  issueNumber: number;
  articleTitle: string;
  articleThesis: string;
  blocks: Block[];
  theme: Theme;
}

export const LiveEditorialPreview: React.FC<LiveEditorialPreviewProps> = ({
  publicationTitle,
  issueNumber,
  articleTitle,
  articleThesis,
  blocks,
  theme,
}) => {
  const { locale, t, localizeText } = useI18n();
  const cssVars = useMemo(
    () => mapTokensToCssVariables(theme) as React.CSSProperties,
    [theme]
  );

  return (
    <section className="module !justify-start gap-6 h-full">
      <div className="flex items-baseline justify-between">
        <h2 className="type-module text-mos-ink">
          {t.workshop.livePreviewHeading}
        </h2>
        <span className="mos-meta text-mos-ink/45">{localizeText(theme.name)}</span>
      </div>

      <div style={cssVars} className="mossaico-editorial-sheet flex-1">
        <div className="mossaico-editorial-container">
          <article className="mossaico-article">
            <header className="mossaico-article-header">
              <p className="mossaico-article-index-label">
                {formatPublicationIssueLabel(publicationTitle, issueNumber, locale, true)}
              </p>
              <h3 className="mossaico-article-title">
                {articleTitle.trim() || t.workshop.untitledPiece}
              </h3>
              {articleThesis.trim() && (
                <p className="mossaico-article-thesis">{articleThesis.trim()}</p>
              )}
            </header>

            <div className="mossaico-article-body">
              {blocks.map((block) => (
                <BlockRenderer key={block.id} block={block} />
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
