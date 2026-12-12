import React, { useMemo } from 'react';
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
  const cssVars = useMemo(
    () => mapTokensToCssVariables(theme) as React.CSSProperties,
    [theme]
  );

  return (
    <section className="h-full overflow-y-auto bg-slate-200/70 p-4 lg:p-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Previsualización Editorial en Vivo
        </span>
        <span className="text-[11px] font-mono text-slate-500">
          Tema activo: {theme.name}
        </span>
      </div>

      <div
        style={cssVars}
        className="mossaico-editorial-sheet rounded-lg shadow-md border border-slate-300/80 min-h-[calc(100%-2.25rem)]"
      >
        <div className="mossaico-editorial-container">
          <article className="mossaico-article">
            <header className="mossaico-article-header">
              <p className="mossaico-article-index-label">
                {publicationTitle} • Edición Nº {issueNumber}
              </p>
              <h1 className="mossaico-article-title">
                {articleTitle.trim() || 'Pieza sin título'}
              </h1>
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
