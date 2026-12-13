import { Theme, ThemeTokens } from '../types';

/**
 * Tokens por defecto del sistema visual "Normativo" (client/design.md)
 */
export const DEFAULT_THEME_TOKENS: ThemeTokens = {
  surfaces: {
    background: '#FAF6EC',
    surface_subtle: '#EFE9D8',
    surface_callout: '#E6DFCC',
    border: '#111827',
  },
  ink: {
    primary: '#111827',
    secondary: '#262F3F',
    muted: '#424B5A',
    inverse: '#FAF6EC',
  },
  accent: {
    brand: '#C2562E',
    highlight: '#111827',
  },
  typography: {
    font_family_serif: '"Fraunces", Georgia, serif',
    font_family_sans: '"Inter", system-ui, sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, monospace',
    scale_ratio: 1.25,
    base_font_size: '16px',
    line_height_reading: 1.62,
    line_height_heading: 1.02,
  },
  spacing: {
    unit: '8px',
    content_max_width: '720px',
    block_gap: '24px',
    page_margin: '48px',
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
  };
}

/**
 * Inyecta tokens_json como CSS Custom Properties en un nodo DOM (por defecto :root)
 */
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

/**
 * Serializa los tokens como un bloque CSS válido (:root { ... }) para exportación HTML5 autónoma
 */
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
