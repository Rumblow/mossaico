import React, { useMemo } from 'react';
import { BlockRenderer } from '../../renderer/blockRenderer';
import { mapTokensToCssVariables } from '../../renderer/themeTokens';
import { Block, Theme } from '../../types';
import { EditorialHeadline } from '../layout/MossaicoBrand';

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
  const cssVars = useMemo(
    () => mapTokensToCssVariables(theme) as React.CSSProperties,
    [theme]
  );

  return (
    <section className="h-full overflow-y-auto bg-mos-piedra/65 p-5 lg:p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="mos-meta text-mos-ink">PRUEBA DE GALERADA EN VIVO</span>
        <span className="mos-meta text-mos-ink/80">SISTEMA: {theme.name}</span>
      </div>

      <div
        style={cssVars}
        className="mossaico-editorial-sheet min-h-[calc(100%-2rem)]"
      >
        <div className="mossaico-editorial-container">
          <article className="mossaico-article">
            <header className="mossaico-article-header">
              <p className="mossaico-article-index-label">
                {publicationTitle} · Nº {String(issueNumber).padStart(2, '0')}
              </p>
              <EditorialHeadline
                as="h1"
                text={articleTitle}
                className="mossaico-article-title"
              />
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
