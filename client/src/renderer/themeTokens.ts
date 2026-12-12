import { Theme, ThemeTokens } from '../types';

export const DEFAULT_THEME_TOKENS: ThemeTokens = {
  surfaces: {
    background: '#FFFFFF',
    surface_subtle: '#F8FAFC',
    surface_callout: '#F1F5F9',
    border: '#E2E8F0',
  },
  ink: {
    primary: '#0F172A',
    secondary: '#334155',
    muted: '#64748B',
    inverse: '#FFFFFF',
  },
  accent: {
    brand: '#1E293B',
    highlight: '#475569',
  },
  typography: {
    font_family_serif: 'Newsreader, Georgia, Cambria, "Times New Roman", Times, serif',
    font_family_sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    font_family_mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
    scale_ratio: 1.25,
    base_font_size: '16px',
    line_height_reading: 1.65,
    line_height_heading: 1.15,
  },
  spacing: {
    unit: '4px',
    content_max_width: '720px',
    block_gap: '20px',
    page_margin: '48px',
  },
};

export function resolveThemeTokens(input?: Theme | ThemeTokens | string | null): ThemeTokens {
  if (!input) {
    return DEFAULT_THEME_TOKENS;
  }

  if (typeof input === 'string') {
    try {
      return JSON.parse(input) as ThemeTokens;
    } catch {
      return DEFAULT_THEME_TOKENS;
    }
  }

  if ('tokens_json' in input) {
    if (input.tokens) {
      return input.tokens;
    }
    try {
      return JSON.parse(input.tokens_json) as ThemeTokens;
    } catch {
      return DEFAULT_THEME_TOKENS;
    }
  }

  return input;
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
