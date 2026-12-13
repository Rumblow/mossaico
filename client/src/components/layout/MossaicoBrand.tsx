import React from 'react';

export interface MossaicoMonogramProps {
  /** Tamaño en px (mínimo normativo: 18 px; barra superior: 34 px) */
  size?: number;
  /** En fondo oscuro, el contenedor pasa a papel (#FAF6EC) y las teselas exteriores a tinta (#111827). La tesela central siempre es terracota (#C2562E). */
  inverted?: boolean;
  className?: string;
}

/**
 * Monograma oficial de Mossaico (Sección 4 de design.md):
 * M construida con 13 teselas sobre retícula centrada 5x5 (paso 5.2, margen simétrico 2.5 en lienzo 30x30, rx=6 = 20%).
 * La tesela clave central (col 2, fila 2) es invariablemente terracota (#C2562E).
 */
export const MossaicoMonogram: React.FC<MossaicoMonogramProps> = ({
  size = 34,
  inverted = false,
  className,
}) => {
  const safeSize = Math.max(18, size);
  const bgFill = inverted ? '#FAF6EC' : '#111827';
  const tileFill = inverted ? '#111827' : '#FAF6EC';

  return (
    <svg
      width={safeSize}
      height={safeSize}
      viewBox="0 0 30 30"
      role="img"
      aria-label="Mossaico"
      className={className}
    >
      <rect width="30" height="30" rx="6" fill={bgFill} />
      <g fill={tileFill}>
        {/* Columna lateral izquierda (5 teselas) */}
        <rect x="2.5" y="2.5" width="4.2" height="4.2" rx="0.7" />
        <rect x="2.5" y="7.7" width="4.2" height="4.2" rx="0.7" />
        <rect x="2.5" y="12.9" width="4.2" height="4.2" rx="0.7" />
        <rect x="2.5" y="18.1" width="4.2" height="4.2" rx="0.7" />
        <rect x="2.5" y="23.3" width="4.2" height="4.2" rx="0.7" />
        {/* Columna lateral derecha (5 teselas) */}
        <rect x="23.3" y="2.5" width="4.2" height="4.2" rx="0.7" />
        <rect x="23.3" y="7.7" width="4.2" height="4.2" rx="0.7" />
        <rect x="23.3" y="12.9" width="4.2" height="4.2" rx="0.7" />
        <rect x="23.3" y="18.1" width="4.2" height="4.2" rx="0.7" />
        <rect x="23.3" y="23.3" width="4.2" height="4.2" rx="0.7" />
        {/* Diagonales superiores (2 teselas) */}
        <rect x="7.7" y="7.7" width="4.2" height="4.2" rx="0.7" />
        <rect x="18.1" y="7.7" width="4.2" height="4.2" rx="0.7" />
      </g>
      {/* Tesela clave central: siempre terracota */}
      <rect x="12.9" y="12.9" width="4.2" height="4.2" rx="0.7" fill="#C2562E" />
    </svg>
  );
};

/**
 * Devuelve el SVG crudo del monograma centrado para incrustarlo offline en htmlExporter.ts
 */
export function buildMonogramSvgMarkup(size = 24, inverted = false): string {
  const safeSize = Math.max(18, size);
  const bgFill = inverted ? '#FAF6EC' : '#111827';
  const tileFill = inverted ? '#111827' : '#FAF6EC';

  return `<svg width="${safeSize}" height="${safeSize}" viewBox="0 0 30 30" role="img" aria-label="Mossaico">
  <rect width="30" height="30" rx="6" fill="${bgFill}"/>
  <g fill="${tileFill}">
    <rect x="2.5" y="2.5" width="4.2" height="4.2" rx="0.7"/>
    <rect x="2.5" y="7.7" width="4.2" height="4.2" rx="0.7"/>
    <rect x="2.5" y="12.9" width="4.2" height="4.2" rx="0.7"/>
    <rect x="2.5" y="18.1" width="4.2" height="4.2" rx="0.7"/>
    <rect x="2.5" y="23.3" width="4.2" height="4.2" rx="0.7"/>
    <rect x="23.3" y="2.5" width="4.2" height="4.2" rx="0.7"/>
    <rect x="23.3" y="7.7" width="4.2" height="4.2" rx="0.7"/>
    <rect x="23.3" y="12.9" width="4.2" height="4.2" rx="0.7"/>
    <rect x="23.3" y="18.1" width="4.2" height="4.2" rx="0.7"/>
    <rect x="23.3" y="23.3" width="4.2" height="4.2" rx="0.7"/>
    <rect x="7.7" y="7.7" width="4.2" height="4.2" rx="0.7"/>
    <rect x="18.1" y="7.7" width="4.2" height="4.2" rx="0.7"/>
  </g>
  <rect x="12.9" y="12.9" width="4.2" height="4.2" rx="0.7" fill="#C2562E"/>
</svg>`;
}

const STOPWORDS_ES = new Set([
  'de',
  'la',
  'el',
  'los',
  'las',
  'un',
  'una',
  'unos',
  'unas',
  'del',
  'al',
  'y',
  'o',
  'en',
  'con',
  'por',
  'para',
  'sin',
  'sobre',
  'hacia',
  'entre',
  'que',
  'se',
  'es',
]);

/**
 * Selecciona el índice de una única palabra significativa del titular para aplicar
 * la firma tipográfica de Mossaico (Fraunces 500 cursiva en terracota).
 */
export function pickSignatureWordIndex(words: string[], preferredWord?: string): number {
  if (words.length === 0) return -1;

  if (preferredWord) {
    const cleanTarget = preferredWord.toLowerCase().replace(/[.,;:!?«»"”'()]/g, '');
    const found = words.findIndex(
      (w) => w.toLowerCase().replace(/[.,;:!?«»"”'()]/g, '') === cleanTarget
    );
    if (found !== -1) return found;
  }

  for (let i = words.length - 1; i >= 0; i--) {
    const bare = words[i].toLowerCase().replace(/[.,;:!?«»"”'()]/g, '');
    if (bare.length >= 4 && !STOPWORDS_ES.has(bare)) {
      return i;
    }
  }

  return words.length - 1;
}

export interface EditorialHeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  highlightWord?: string;
  className?: string;
}

/**
 * Titular editorial normativo (Sección 3 de design.md):
 * Fraunces 900 con exactamente una palabra clave en Fraunces 500 cursiva y terracota.
 */
export const EditorialHeadline: React.FC<EditorialHeadlineProps> = ({
  text,
  as: Tag = 'h1',
  highlightWord,
  className = '',
}) => {
  const trimmed = text.trim();
  if (!trimmed) {
    return <Tag className={className}>Pieza sin título</Tag>;
  }

  const words = trimmed.split(/\s+/);
  const sigIndex = pickSignatureWordIndex(words, highlightWord);

  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={idx}>
          {idx === sigIndex ? (
            <em className="font-display italic font-medium text-mos-terracota">{word}</em>
          ) : (
            word
          )}
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};
