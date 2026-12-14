import React from 'react';
import { ArticleStatus, ExportedArticleNode, Issue, Publication } from '../../types';
import { EditorialHeadline, MossaicoMonogram } from '../layout/MossaicoBrand';

export type CoverTileVariant = 'ready' | 'draft' | 'idea' | 'key' | 'empty';

/**
 * Construye las 10 teselas perimetrales que rodean la tarjeta central (4x2)
 * en la portada generativa de 6 columnas x 3 filas (18 celdas totales: 8 de tarjeta + 10 de mosaico).
 */
export function computeGenerativeCoverTiles(
  articles: ExportedArticleNode[]
): CoverTileVariant[] {
  const PERIMETER_SLOTS = 10;
  const blockStates: ArticleStatus[] = [];

  for (const art of articles) {
    const count = Math.max(1, art.blocks.length);
    for (let i = 0; i < count; i++) {
      blockStates.push(art.status);
    }
  }

  const tiles: CoverTileVariant[] = [];
  for (let i = 0; i < PERIMETER_SLOTS; i++) {
    if (i === 4) {
      tiles.push('key');
    } else if (i < blockStates.length) {
      tiles.push(blockStates[i]);
    } else if (blockStates.length > 0 && i % 2 === 0) {
      tiles.push(blockStates[i % blockStates.length]);
    } else {
      tiles.push('empty');
    }
  }

  return tiles;
}

export interface EditionMosaicCoverProps {
  publication: Publication;
  issue: Issue;
  allArticles: ExportedArticleNode[];
  compiledCount: number;
  dateLabel: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Portada de edición (Módulo N1 de 12 x 3 en Bento Grid, Sección 7 y 9 de design.md v2):
 * Único módulo N1 de la vista Auditoría/Exportación. Contiene el único titular Display con firma en cursiva terracota.
 */
export const EditionMosaicCover: React.FC<EditionMosaicCoverProps> = ({
  publication,
  issue,
  allArticles,
  compiledCount,
  dateLabel,
  className = '',
  style,
}) => {
  const tiles = computeGenerativeCoverTiles(allArticles);

  return (
    <header style={style} className={`mossaico-cover-mosaic ${className}`.trim()}>
      <div className="mossaico-cover-card">
        <p className="mossaico-publication-kicker">
          {publication.title} · EDICIÓN Nº {String(issue.issue_number).padStart(2, '0')}
        </p>

        <EditorialHeadline
          as="h1"
          text={issue.title}
          className="mossaico-issue-title"
        />

        <div className="mossaico-issue-meta">
          <span>
            {compiledCount} {compiledCount === 1 ? 'PIEZA' : 'PIEZAS'} · {dateLabel}
          </span>
          <span className="inline-flex items-center gap-2">
            <MossaicoMonogram size={24} />
            <span>MOSSAICO</span>
          </span>
        </div>
      </div>

      {tiles.map((variant, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={`mossaico-cover-tile mossaico-cover-tile-${variant}`}
        />
      ))}
    </header>
  );
};
