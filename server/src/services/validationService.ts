export const VALID_ISSUE_STATUSES = ['draft', 'in_progress', 'published'] as const;
export const VALID_ARTICLE_STATUSES = ['idea', 'draft', 'ready'] as const;
export const VALID_BLOCK_TYPES = ['subheading', 'paragraph', 'quote', 'callout', 'image'] as const;

export type IssueStatus = (typeof VALID_ISSUE_STATUSES)[number];
export type ArticleStatus = (typeof VALID_ARTICLE_STATUSES)[number];
export type BlockType = (typeof VALID_BLOCK_TYPES)[number];

export interface ImageBlockPayload {
  src: string;
  alt: string;
  caption?: string;
  credit: string;
}

const FORBIDDEN_MARKUP_REGEX = /<\s*\/?\s*(script|iframe|object|embed|style|link|meta)\b/i;
const INLINE_STYLE_OR_HANDLER_REGEX = /<\s*[a-z][^>]*\b(style|on[a-z]+)\s*=/i;
const HTML_BLOCK_TAG_REGEX = /<\s*\/?\s*(div|span|p|section|article|header|footer|table|font|center)\b[^>]*>/i;

/**
 * Sanitiza y valida texto semántico limpio (RNF-01 y RNF-10):
 * - Rechaza etiquetas <script>, manejadores de eventos inline y atributos style="..."
 * - Rechaza etiquetas HTML de maquetación para preservar neutralidad en BD
 */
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
      `El campo "${fieldName}" contiene código ejecutable o estilos inline prohibidos por la arquitectura editorial.`
    );
  }

  if (HTML_BLOCK_TAG_REGEX.test(cleaned)) {
    throw new Error(
      `El campo "${fieldName}" no admite etiquetas HTML de maquetación. Utiliza bloques semánticos y Markdown ligero.`
    );
  }

  return cleaned;
}

/**
 * Valida y serializa el contenido de un bloque según su block_type.
 * Para 'image', exige un JSON válido con src, alt y credit (RF-09) y protocolo seguro.
 */
export function validateAndSerializeBlockContent(blockType: BlockType, content: unknown): string {
  if (blockType === 'image') {
    let parsed: Record<string, unknown>;
    if (typeof content === 'string') {
      try {
        parsed = JSON.parse(content) as Record<string, unknown>;
      } catch {
        throw new Error('El contenido de un bloque "image" debe ser un objeto JSON válido.');
      }
    } else if (content && typeof content === 'object') {
      parsed = content as Record<string, unknown>;
    } else {
      throw new Error('El contenido de un bloque "image" es inválido.');
    }

    const src = sanitizeCleanText(parsed.src ?? '', 'image.src', true).trim();
    const alt = sanitizeCleanText(parsed.alt ?? '', 'image.alt', true).trim();
    const caption =
      parsed.caption !== undefined && parsed.caption !== null
        ? sanitizeCleanText(parsed.caption, 'image.caption', true).trim()
        : '';
    const credit = sanitizeCleanText(parsed.credit ?? '', 'image.credit', true).trim();

    if (src && /^\s*javascript:/i.test(src)) {
      throw new Error('La fuente de la imagen contiene un protocolo no permitido.');
    }

    const normalized: ImageBlockPayload = {
      src,
      alt,
      caption,
      credit,
    };

    return JSON.stringify(normalized);
  }

  return sanitizeCleanText(content, 'content', true);
}
