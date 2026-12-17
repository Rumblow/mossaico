export const VALID_ISSUE_STATUSES = ['draft', 'in_progress', 'published'] as const;
export const VALID_ARTICLE_STATUSES = ['idea', 'draft', 'ready'] as const;
export const VALID_BLOCK_TYPES = [
  'subheading',
  'paragraph',
  'quote',
  'callout',
  'image',
  'epigraph',
  'dropcap_paragraph',
  'interview_qa',
  'marginalia',
  'divider',
  'gallery',
  'spec_sheet',
  'two_column',
] as const;

export const VALID_COVER_LAYOUTS = [
  'classic_vertical',
  'bleed_image',
  'minimal_typographic',
] as const;

export const VALID_DIVIDER_VARIANTS = ['line', 'ornament', 'space'] as const;

export type IssueStatus = (typeof VALID_ISSUE_STATUSES)[number];
export type ArticleStatus = (typeof VALID_ARTICLE_STATUSES)[number];
export type BlockType = (typeof VALID_BLOCK_TYPES)[number];
export type CoverLayout = (typeof VALID_COVER_LAYOUTS)[number];
export type DividerVariant = (typeof VALID_DIVIDER_VARIANTS)[number];

export interface ImageBlockPayload {
  src: string;
  alt: string;
  caption?: string;
  credit: string;
}

const FORBIDDEN_MARKUP_REGEX = /<\s*\/?\s*(script|iframe|object|embed|style|link|meta)\b/i;
const INLINE_STYLE_OR_HANDLER_REGEX = /<\s*[a-z][^>]*\b(style|on[a-z]+)\s*=/i;
const HTML_BLOCK_TAG_REGEX =
  /<\s*\/?\s*(div|span|p|section|article|header|footer|table|font|center)\b[^>]*>/i;

export function sanitizeCleanText(raw: unknown, fieldName: string, allowEmpty = false): string {
  if (typeof raw !== 'string') {
    throw new Error(`El campo "${fieldName}" debe ser una cadena de texto.`);
  }

  const cleaned = raw.replace(/\r\n/g, '\n').replace(/\u0000/g, '');
  if (!allowEmpty && cleaned.trim().length === 0) {
    throw new Error(`El campo "${fieldName}" no puede estar vacío.`);
  }

  if (FORBIDDEN_MARKUP_REGEX.test(cleaned) || INLINE_STYLE_OR_HANDLER_REGEX.test(cleaned)) {
    throw new Error(
      `El campo "${fieldName}" contiene código ejecutable o estilos inline prohibidos.`
    );
  }

  if (HTML_BLOCK_TAG_REGEX.test(cleaned)) {
    throw new Error(
      `El campo "${fieldName}" no admite etiquetas HTML de maquetación. Utiliza bloques semánticos y Markdown ligero.`
    );
  }

  return cleaned;
}

function parseJsonObject(content: unknown, label: string): Record<string, unknown> {
  if (typeof content === 'string') {
    if (!content.trim()) return {};
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      throw new Error();
    } catch {
      throw new Error(`El contenido de "${label}" debe ser un objeto JSON válido.`);
    }
  }
  if (content && typeof content === 'object' && !Array.isArray(content)) {
    return content as Record<string, unknown>;
  }
  throw new Error(`El contenido de "${label}" es inválido.`);
}

function assertSafeMediaSrc(src: string, fieldName: string): void {
  if (src && /^\s*(javascript|vbscript):/i.test(src)) {
    throw new Error(`El campo "${fieldName}" contiene un protocolo no permitido.`);
  }
}

export function getDefaultBlockPayload(blockType: BlockType): unknown {
  switch (blockType) {
    case 'image':
      return { src: '', alt: '', caption: '', credit: '' };
    case 'epigraph':
      return { text: '', attribution: '' };
    case 'interview_qa':
      return { question: '', answer: '', speaker: '' };
    case 'marginalia':
      return { label: 'Nota al margen', body: '' };
    case 'divider':
      return { variant: 'ornament' };
    case 'gallery':
      return {
        columns: 2,
        items: [
          { src: '', alt: '' },
          { src: '', alt: '' },
        ],
        caption: '',
        credit: '',
      };
    case 'spec_sheet':
      return {
        title: 'Ficha técnica',
        rows: [
          { label: 'Autoría', value: '' },
          { label: 'Año / Edición', value: '' },
        ],
      };
    case 'two_column':
      return { left: '', right: '' };
    default:
      return '';
  }
}

/**
 * Valida y serializa el contenido de cualquiera de los 13 tipos de bloque semántico sin permitir HTML sucio ni XSS.
 */
export function validateAndSerializeBlockContent(blockType: BlockType, content: unknown): string {
  switch (blockType) {
    case 'subheading':
    case 'paragraph':
    case 'dropcap_paragraph':
    case 'quote':
    case 'callout':
      return sanitizeCleanText(content ?? '', 'content', true);

    case 'image': {
      const parsed = parseJsonObject(content, 'image');
      const src = sanitizeCleanText(parsed.src ?? '', 'image.src', true).trim();
      const alt = sanitizeCleanText(parsed.alt ?? '', 'image.alt', true).trim();
      const caption =
        parsed.caption !== undefined && parsed.caption !== null
          ? sanitizeCleanText(parsed.caption, 'image.caption', true).trim()
          : '';
      const credit = sanitizeCleanText(parsed.credit ?? '', 'image.credit', true).trim();
      assertSafeMediaSrc(src, 'image.src');

      const normalized: ImageBlockPayload = { src, alt, caption, credit };
      return JSON.stringify(normalized);
    }

    case 'epigraph': {
      const parsed = parseJsonObject(content, 'epigraph');
      const text = sanitizeCleanText(parsed.text ?? '', 'epigraph.text', true);
      const attribution = sanitizeCleanText(
        parsed.attribution ?? '',
        'epigraph.attribution',
        true
      ).trim();
      return JSON.stringify({ text, attribution });
    }

    case 'interview_qa': {
      const parsed = parseJsonObject(content, 'interview_qa');
      const question = sanitizeCleanText(parsed.question ?? '', 'interview_qa.question', true);
      const answer = sanitizeCleanText(parsed.answer ?? '', 'interview_qa.answer', true);
      const speaker = sanitizeCleanText(
        parsed.speaker ?? '',
        'interview_qa.speaker',
        true
      ).trim();
      return JSON.stringify({ question, answer, speaker });
    }

    case 'marginalia': {
      const parsed = parseJsonObject(content, 'marginalia');
      const label = sanitizeCleanText(parsed.label ?? '', 'marginalia.label', true).trim();
      const body = sanitizeCleanText(parsed.body ?? '', 'marginalia.body', true);
      return JSON.stringify({ label, body });
    }

    case 'divider': {
      const parsed = parseJsonObject(content, 'divider');
      const rawVariant = String(parsed.variant ?? 'line') as DividerVariant;
      const variant: DividerVariant = VALID_DIVIDER_VARIANTS.includes(rawVariant)
        ? rawVariant
        : 'line';
      return JSON.stringify({ variant });
    }

    case 'gallery': {
      const parsed = parseJsonObject(content, 'gallery');
      const columns = parsed.columns === 3 ? 3 : 2;
      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      const items = rawItems.slice(0, 6).map((item, idx) => {
        const obj =
          item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        const src = sanitizeCleanText(obj.src ?? '', `gallery.items[${idx}].src`, true).trim();
        const alt = sanitizeCleanText(obj.alt ?? '', `gallery.items[${idx}].alt`, true).trim();
        assertSafeMediaSrc(src, `gallery.items[${idx}].src`);
        return { src, alt };
      });
      const caption = sanitizeCleanText(parsed.caption ?? '', 'gallery.caption', true).trim();
      const credit = sanitizeCleanText(parsed.credit ?? '', 'gallery.credit', true).trim();
      return JSON.stringify({ columns, items, caption, credit });
    }

    case 'spec_sheet': {
      const parsed = parseJsonObject(content, 'spec_sheet');
      const title = sanitizeCleanText(parsed.title ?? '', 'spec_sheet.title', true).trim();
      const rawRows = Array.isArray(parsed.rows) ? parsed.rows : [];
      const rows = rawRows.slice(0, 30).map((row, idx) => {
        const obj = row && typeof row === 'object' ? (row as Record<string, unknown>) : {};
        const label = sanitizeCleanText(
          obj.label ?? '',
          `spec_sheet.rows[${idx}].label`,
          true
        ).trim();
        const value = sanitizeCleanText(
          obj.value ?? '',
          `spec_sheet.rows[${idx}].value`,
          true
        ).trim();
        return { label, value };
      });
      return JSON.stringify({ title, rows });
    }

    case 'two_column': {
      const parsed = parseJsonObject(content, 'two_column');
      const left = sanitizeCleanText(parsed.left ?? '', 'two_column.left', true);
      const right = sanitizeCleanText(parsed.right ?? '', 'two_column.right', true);
      return JSON.stringify({ left, right });
    }
  }
}

/**
 * Valida y serializa issues.cover_json según la especificación de Portada Estructurada.
 */
export function validateAndSerializeCoverJson(rawCover: unknown): string {
  const parsed = parseJsonObject(rawCover, 'cover_json');

  const rawLayout = String(parsed.layout ?? 'classic_vertical') as CoverLayout;
  const layout: CoverLayout = VALID_COVER_LAYOUTS.includes(rawLayout)
    ? rawLayout
    : 'classic_vertical';

  const title = sanitizeCleanText(parsed.title ?? '', 'cover.title', true).trim();
  const subtitle = sanitizeCleanText(parsed.subtitle ?? '', 'cover.subtitle', true).trim();
  const issue_label = sanitizeCleanText(
    parsed.issue_label ?? '',
    'cover.issue_label',
    true
  ).trim();

  const imgObj =
    parsed.cover_image && typeof parsed.cover_image === 'object'
      ? (parsed.cover_image as Record<string, unknown>)
      : {};

  const src = sanitizeCleanText(imgObj.src ?? '', 'cover_image.src', true).trim();
  const alt = sanitizeCleanText(imgObj.alt ?? '', 'cover_image.alt', true).trim();
  const credit = sanitizeCleanText(imgObj.credit ?? '', 'cover_image.credit', true).trim();
  assertSafeMediaSrc(src, 'cover_image.src');

  const featured_article_ids = Array.isArray(parsed.featured_article_ids)
    ? parsed.featured_article_ids
        .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        .slice(0, 12)
    : [];

  return JSON.stringify({
    layout,
    title,
    subtitle,
    issue_label,
    cover_image: { src, alt, credit },
    featured_article_ids,
  });
}
