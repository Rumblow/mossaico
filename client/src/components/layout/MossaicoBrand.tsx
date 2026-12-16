import React, { useEffect } from 'react';
import { Link, LinkProps } from 'react-router-dom';

export interface MossaicoMonogramProps {
  /** Tamaño en px (mínimo normativo v2: 24 px; barra superior: 32 px) */
  size?: number;
  /** En fondo oscuro, el contenedor pasa a papel (#FAF6EC) y las teselas exteriores a tinta (#111827). La tesela central siempre es terracota (#C2562E). */
  inverted?: boolean;
  className?: string;
}

/**
 * Monograma oficial de Mossaico (Sección 5 de design.md v2):
 * M construida con 13 teselas sobre retícula centrada 5x5 (teselas de 4.8 a 25.2 en lienzo 30x30, margen simétrico 4.8, rx=6).
 * La tesela clave central (13.2, 13.2) es invariablemente terracota (#C2562E).
 */
export const MossaicoMonogram: React.FC<MossaicoMonogramProps> = ({
  size = 32,
  inverted = false,
  className,
}) => {
  const safeSize = Math.max(24, size);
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
        {/* Columna izquierda */}
        <rect x="4.8" y="4.8" width="3.6" height="3.6" rx="0.5" />
        <rect x="4.8" y="9.0" width="3.6" height="3.6" rx="0.5" />
        <rect x="4.8" y="13.2" width="3.6" height="3.6" rx="0.5" />
        <rect x="4.8" y="17.4" width="3.6" height="3.6" rx="0.5" />
        <rect x="4.8" y="21.6" width="3.6" height="3.6" rx="0.5" />
        {/* Columna derecha */}
        <rect x="21.6" y="4.8" width="3.6" height="3.6" rx="0.5" />
        <rect x="21.6" y="9.0" width="3.6" height="3.6" rx="0.5" />
        <rect x="21.6" y="13.2" width="3.6" height="3.6" rx="0.5" />
        <rect x="21.6" y="17.4" width="3.6" height="3.6" rx="0.5" />
        <rect x="21.6" y="21.6" width="3.6" height="3.6" rx="0.5" />
        {/* Diagonales */}
        <rect x="9.0" y="9.0" width="3.6" height="3.6" rx="0.5" />
        <rect x="17.4" y="9.0" width="3.6" height="3.6" rx="0.5" />
      </g>
      {/* Tesela clave */}
      <rect x="13.2" y="13.2" width="3.6" height="3.6" rx="0.5" fill="#C2562E" />
    </svg>
  );
};

/**
 * Devuelve el SVG crudo del monograma centrado v2 para incrustarlo offline en htmlExporter.ts
 */
export function buildMonogramSvgMarkup(size = 24, inverted = false): string {
  const safeSize = Math.max(24, size);
  const bgFill = inverted ? '#FAF6EC' : '#111827';
  const tileFill = inverted ? '#111827' : '#FAF6EC';

  return `<svg width="${safeSize}" height="${safeSize}" viewBox="0 0 30 30" role="img" aria-label="Mossaico">
  <rect width="30" height="30" rx="6" fill="${bgFill}"/>
  <g fill="${tileFill}">
    <rect x="4.8" y="4.8" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="9.0" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="13.2" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="17.4" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="21.6" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="4.8" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="9.0" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="13.2" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="17.4" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="21.6" width="3.6" height="3.6" rx="0.5"/>
    <rect x="9.0" y="9.0" width="3.6" height="3.6" rx="0.5"/>
    <rect x="17.4" y="9.0" width="3.6" height="3.6" rx="0.5"/>
  </g>
  <rect x="13.2" y="13.2" width="3.6" height="3.6" rx="0.5" fill="#C2562E"/>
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
 * Titular Display N1 (Sección 2 y 4 de design.md v2):
 * Único por vista. Fraunces 900 con exactamente una palabra clave en Fraunces 500 cursiva y terracota.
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

/* ==========================================================================
   Motor delegado de Botones Magnéticos (Sección 10 de design.md v2)
   - Solo actúa sobre `main .btn-pill` (nunca en header, enlaces terciarios o disabled)
   - Radio: 48 px | Fuerza: 0.3 | Máx: 8 px | Texto interno: +50% | Salida: 320ms cubic-bezier(.22,1,.36,1)
   ========================================================================== */

export function useMagneticButtons(mainRef: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    const RADIUS = 48;
    const STRENGTH = 0.3;
    const MAX = 8;
    const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

    let rafId: number | null = null;
    const activeSet = new Set<HTMLElement>();

    function resetButton(btn: HTMLElement) {
      if (!activeSet.has(btn) && !btn.classList.contains('is-magnet')) return;
      activeSet.delete(btn);
      btn.classList.remove('is-magnet');
      btn.style.transform = '';
      const label = btn.querySelector<HTMLElement>('.btn-label');
      if (label) {
        label.style.transform = '';
      }
    }

    function handleMouseMove(e: MouseEvent) {
      const container = mainRef.current;
      if (!container) return;

      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        // Efecto magnético reservado exclusivamente a botones de alta jerarquía (.btn-primary, terracota)
        const pills = container.querySelectorAll<HTMLElement>('.btn-pill.btn-primary');
        pills.forEach((btn) => {
          const isDisabled =
            (btn as HTMLButtonElement).disabled ||
            btn.getAttribute('aria-disabled') === 'true' ||
            document.activeElement === btn; // El foco por teclado permanece estático (Sección 10)

          if (isDisabled) {
            resetButton(btn);
            return;
          }

          const r = btn.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;

          const nearX = e.clientX > r.left - RADIUS && e.clientX < r.right + RADIUS;
          const nearY = e.clientY > r.top - RADIUS && e.clientY < r.bottom + RADIUS;

          if (!nearX || !nearY) {
            resetButton(btn);
            return;
          }

          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = clamp((e.clientX - cx) * STRENGTH);
          const dy = clamp((e.clientY - cy) * STRENGTH);

          activeSet.add(btn);
          btn.classList.add('is-magnet');
          btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;

          const label = btn.querySelector<HTMLElement>('.btn-label');
          if (label) {
            label.style.transform = `translate3d(${clamp(dx * 0.5)}px, ${clamp(dy * 0.5)}px, 0)`;
          }
        });
      });
    }

    function handleWindowBlur() {
      Array.from(activeSet).forEach(resetButton);
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      Array.from(activeSet).forEach(resetButton);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [mainRef]);
}

export type PillVariant = 'primary' | 'secondary' | 'on-tile-ink' | 'on-tile-paper';

const VARIANT_CLASS: Record<PillVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  'on-tile-ink': 'btn-on-tile-ink',
  'on-tile-paper': 'btn-on-tile-paper',
};

export interface MagneticPillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillVariant;
}

export const MagneticPillButton: React.FC<MagneticPillButtonProps> = ({
  variant = 'secondary',
  className = '',
  children,
  ...rest
}) => {
  const isMagnetic = variant === 'primary';
  return (
    <button
      className={`btn-pill ${VARIANT_CLASS[variant]} ${className}`.trim()}
      {...rest}
    >
      {isMagnetic ? (
        <span className="btn-label">{children}</span>
      ) : (
        children
      )}
    </button>
  );
};

export interface MagneticPillLinkProps extends LinkProps {
  variant?: PillVariant;
}

export const MagneticPillLink: React.FC<MagneticPillLinkProps> = ({
  variant = 'secondary',
  className = '',
  children,
  ...rest
}) => {
  const isMagnetic = variant === 'primary';
  return (
    <Link
      className={`btn-pill ${VARIANT_CLASS[variant]} ${className}`.trim()}
      {...rest}
    >
      {isMagnetic ? (
        <span className="btn-label">{children}</span>
      ) : (
        children
      )}
    </Link>
  );
};
