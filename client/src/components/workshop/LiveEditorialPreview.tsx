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

/**
 * Módulo de vista previa en vivo (N2):
 * Usa titulares de sección en Fraunces 600 (32px/40px) sin repetir la palabra cursiva terracota,
 * preservando al titular de cabecera del Taller como el único Display N1 de la pantalla (Sección 2 y 4).
 */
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
    <section className="module !justify-start gap-6 h-full">
      <div className="space-y-2 pb-4 border-b border-mos-line">
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/75">03 · GALERADA EN VIVO</span>
          <span className="mos-meta text-mos-ink/75">SISTEMA {theme.name}</span>
        </div>
        <h2 className="type-module text-mos-ink">Previsualización normativa</h2>
      </div>

      <div style={cssVars} className="mossaico-editorial-sheet flex-1">
        <div className="mossaico-editorial-container">
          <article className="mossaico-article">
            <header className="mossaico-article-header">
              <p className="mossaico-article-index-label">
                {publicationTitle} · Nº {String(issueNumber).padStart(2, '0')}
              </p>
              <h3 className="mossaico-article-title">
                {articleTitle.trim() || 'Pieza sin título'}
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
