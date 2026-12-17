import {
  ReadingScaleId,
  Theme,
  ThemeTokens,
  TypographyPairingId,
} from '../types';

export interface FontPairingPreset {
  id: TypographyPairingId;
  name: string;
  description: string;
  font_family_serif: string;
  font_family_sans: string;
  font_family_mono: string;
}

export const FONT_PAIRING_PRESETS: FontPairingPreset[] = [
  {
    id: 'classic_serif',
    name: 'Serif clásica + Sans neutra',
    description: 'Lectura reposada de revista literaria (Newsreader + Inter).',
    font_family_serif: '"Newsreader", Georgia, serif',
    font_family_sans: '"Inter", system-ui, sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
  },
  {
    id: 'high_contrast_mono',
    name: 'Editorial de alto contraste + Monoespaciada',
    description: 'Titulares escultóricos con acentos técnicos en mono (Playfair Display + JetBrains Mono).',
    font_family_serif: '"Playfair Display", Didot, Georgia, serif',
    font_family_sans: '"Inter", system-ui, sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
  },
  {
    id: 'expressive_display',
    name: 'Display expresiva + Sans limpia',
    description: 'Carácter contemporáneo cálido propio de Mossaico (Fraunces + Inter).',
    font_family_serif: '"Fraunces", Georgia, serif',
    font_family_sans: '"Inter", system-ui, sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
  },
];

export interface ReadingScalePreset {
  id: ReadingScaleId;
  name: string;
  description: string;
  base_font_size: string;
  line_height_reading: number;
  scale_ratio: number;
  block_gap: string;
}

export const READING_SCALE_PRESETS: ReadingScalePreset[] = [
  {
    id: 'compact',
    name: 'Compacta',
    description: 'Mayor densidad de información por página (15 px · interlineado 1.55).',
    base_font_size: '15px',
    line_height_reading: 1.55,
    scale_ratio: 1.2,
    block_gap: '18px',
  },
  {
    id: 'standard',
    name: 'Estándar',
    description: 'Equilibrio clásico de lectura continua (16 px · interlineado 1.65).',
    base_font_size: '16px',
    line_height_reading: 1.65,
    scale_ratio: 1.25,
    block_gap: '24px',
  },
  {
    id: 'spacious',
    name: 'Holgada',
    description: 'Respiración amplia para ensayo largo (18 px · interlineado 1.78).',
    base_font_size: '18px',
    line_height_reading: 1.78,
    scale_ratio: 1.28,
    block_gap: '30px',
  },
];

export const DEFAULT_THEME_TOKENS: ThemeTokens = {
  surfaces: {
    background: '#FAF6EC',
    surface_subtle: '#EFE9D8',
    surface_callout: '#FFFFFF',
    border: '#E6DFCC',
  },
  ink: {
    primary: '#111827',
    secondary: '#262F3F',
    muted: '#525B6B',
    inverse: '#FAF6EC',
  },
  accent: {
    brand: '#C2562E',
    highlight: '#111827',
  },
  typography: {
    pairing_id: 'expressive_display',
    reading_scale: 'standard',
    font_family_serif: '"Fraunces", Georgia, serif',
    font_family_sans: '"Inter", system-ui, sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
    scale_ratio: 1.25,
    base_font_size: '16px',
    line_height_reading: 1.65,
    line_height_heading: 1.05,
  },
  spacing: {
    unit: '8px',
    content_max_width: '760px',
    block_gap: '24px',
    page_margin: '48px',
  },
  graphic_style: {
    border_radius: '14px',
    divider_width: '1px',
    divider_style: 'solid',
    callout_style: 'soft_box',
  },
};

export function resolveThemeTokens(input?: Theme | ThemeTokens | string | null): ThemeTokens {
  if (!input) {
    return DEFAULT_THEME_TOKENS;
  }

  let parsed: ThemeTokens | null = null;

  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input) as ThemeTokens;
    } catch {
      return DEFAULT_THEME_TOKENS;
    }
  } else if ('tokens_json' in input) {
    if (input.tokens) {
      parsed = input.tokens;
    } else {
      try {
        parsed = JSON.parse(input.tokens_json) as ThemeTokens;
      } catch {
        return DEFAULT_THEME_TOKENS;
      }
    }
  } else {
    parsed = input;
  }

  return parsed ?? DEFAULT_THEME_TOKENS;
}

export function mapTokensToCssVariables(
  input?: Theme | ThemeTokens | string | null
): Record<string, string> {
  const tokens = resolveThemeTokens(input);
  const gStyle = tokens.graphic_style ?? DEFAULT_THEME_TOKENS.graphic_style!;

  return {
    '--surface-bg': tokens.surfaces.background,
    '--surface-subtle': tokens.surfaces.surface_subtle,
    '--surface-callout': tokens.surfaces.surface_callout,
    '--surface-border': tokens.surfaces.border,
    '--ink-primary': tokens.ink.primary,
    '--ink-secondary': tokens.ink.secondary,
    '--ink-muted': tokens.ink.muted,
    '--ink-inverse': tokens.ink.inverse,
    '--accent-brand': tokens.accent.brand,
    '--accent-highlight': tokens.accent.highlight,
    '--font-serif': tokens.typography.font_family_serif,
    '--font-sans': tokens.typography.font_family_sans,
    '--font-mono': tokens.typography.font_family_mono,
    '--type-scale-ratio': String(tokens.typography.scale_ratio),
    '--font-size-base': tokens.typography.base_font_size,
    '--line-height-reading': String(tokens.typography.line_height_reading),
    '--line-height-heading': String(tokens.typography.line_height_heading),
    '--spacing-unit': tokens.spacing.unit,
    '--content-max-width': tokens.spacing.content_max_width,
    '--block-gap': tokens.spacing.block_gap,
    '--page-margin': tokens.spacing.page_margin,
    '--editorial-radius': gStyle.border_radius,
    '--editorial-divider-width': gStyle.divider_width,
    '--editorial-divider-style': gStyle.divider_style,
  };
}

export function injectThemeTokens(
  input?: Theme | ThemeTokens | string | null,
  target?: HTMLElement | null
): Record<string, string> {
  const vars = mapTokensToCssVariables(input);
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);

  if (el) {
    for (const [prop, value] of Object.entries(vars)) {
      el.style.setProperty(prop, value);
    }
  }

  return vars;
}

export function serializeTokensToCssBlock(
  input?: Theme | ThemeTokens | string | null,
  selector = ':root'
): string {
  const vars = mapTokensToCssVariables(input);
  const declarations = Object.entries(vars)
    .map(([prop, value]) => `  ${prop}: ${value};`)
    .join('\n');

  return `${selector} {\n${declarations}\n}`;
}
