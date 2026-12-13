import { computeGenerativeCoverTiles } from '../components/export/EditionMosaicCover';
import {
  buildMonogramSvgMarkup,
  pickSignatureWordIndex,
} from '../components/layout/MossaicoBrand';
import editorialCss from '../renderer/editorial.css?raw';
import { parseImageBlockContent } from '../renderer/blockRenderer';
import { serializeTokensToCssBlock } from '../renderer/themeTokens';
import { Block, ExportedArticleNode, IssueExportTree } from '../types';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeExportUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return true;
  if (/^data:image\/(svg\+xml|png|jpeg|jpg|webp|gif);/i.test(trimmed)) return true;
  return false;
}

function renderEditorialHeadlineHtml(rawTitle: string): string {
  const trimmed = rawTitle.trim() || 'Pieza sin título';
  const words = trimmed.split(/\s+/);
  const sigIndex = pickSignatureWordIndex(words);

  return words
    .map((word, idx) =>
      idx === sigIndex
        ? `<em class="mossaico-signature-word">${escapeHtml(word)}</em>`
        : escapeHtml(word)
    )
    .join(' ');
}

/**
 * Convierte Markdown inline ligero a HTML semántico tras escapar el 100% de entidades HTML (0% XSS).
 */
export function renderSafeInlineMarkdownToHtml(raw: string): string {
  const tokenRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(raw.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      result += `<strong>${escapeHtml(match[2])}</strong>`;
    } else if (match[3] !== undefined) {
      result += `<em>${escapeHtml(match[3])}</em>`;
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const href = match[5].trim();
      if (isSafeExportUrl(href)) {
        result += `<a href="${escapeHtml(href)}" class="mossaico-inline-link" rel="noopener noreferrer">${escapeHtml(match[4])}</a>`;
      } else {
        result += escapeHtml(match[4]);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    result += escapeHtml(raw.slice(lastIndex));
  }

  return result;
}

function renderTextOrListHtml(
  raw: string,
  wrapTag?: 'p' | 'blockquote' | 'aside',
  className?: string
): string {
  const lines = raw.split('\n');
  const nonEmpty = lines.filter((l) => l.trim().length > 0);

  if (nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*]\s+/.test(l))) {
    const items = nonEmpty
      .map((l) => `<li>${renderSafeInlineMarkdownToHtml(l.replace(/^\s*[-*]\s+/, ''))}</li>`)
      .join('');
    const listHtml = `<ul class="mossaico-block-list">${items}</ul>`;
    if (wrapTag && wrapTag !== 'p') {
      return `<${wrapTag} class="${className}">${listHtml}</${wrapTag}>`;
    }
    return listHtml;
  }

  const inner = lines.map((l) => renderSafeInlineMarkdownToHtml(l)).join('<br />');
  if (!wrapTag) return inner;
  return `<${wrapTag} class="${className}">${inner}</${wrapTag}>`;
}

function serializeBlockToHtml(block: Block): string {
  switch (block.block_type) {
    case 'subheading':
      if (!block.content.trim()) return '';
      return `<h3 class="mossaico-block-subheading">${renderSafeInlineMarkdownToHtml(block.content)}</h3>`;

    case 'paragraph':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'p', 'mossaico-block-paragraph');

    case 'quote':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'blockquote', 'mossaico-block-quote');

    case 'callout':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'aside', 'mossaico-block-callout');

    case 'image': {
      const img = parseImageBlockContent(block.content);
      if (!isSafeExportUrl(img.src)) return '';

      const captionParts: string[] = [];
      if (img.caption) {
        captionParts.push(`<span>${escapeHtml(img.caption)}</span>`);
      }
      if (img.credit) {
        captionParts.push(
          `<span class="mossaico-block-credit">CRÉDITO: ${escapeHtml(img.credit)}</span>`
        );
      }

      const figcaptionHtml =
        captionParts.length > 0
          ? `<figcaption class="mossaico-block-figcaption">${captionParts.join('')}</figcaption>`
          : '';

      return `<figure class="mossaico-block-figure">
        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || 'Ilustración editorial')}" class="mossaico-block-image" />
        ${figcaptionHtml}
      </figure>`;
    }

    default:
      return '';
  }
}

function serializeArticleToHtml(
  article: ExportedArticleNode,
  index: number,
  publicationTitle: string
): string {
  const blocksHtml = article.blocks
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(serializeBlockToHtml)
    .filter(Boolean)
    .join('\n          ');

  const thesisHtml =
    article.thesis && article.thesis.trim()
      ? `<p class="mossaico-article-thesis">${escapeHtml(article.thesis.trim())}</p>`
      : '';

  return `<article id="article-${escapeHtml(article.id)}" class="mossaico-article">
        <header class="mossaico-article-header">
          <p class="mossaico-article-index-label">PIEZA ${String(index + 1).padStart(2, '0')} · ${escapeHtml(publicationTitle)}</p>
          <h2 class="mossaico-article-title">${renderEditorialHeadlineHtml(article.title)}</h2>
          ${thesisHtml}
        </header>
        <div class="mossaico-article-body">
          ${blocksHtml}
        </div>
      </article>`;
}

export interface HtmlExportOptions {
  onlyReadyArticles?: boolean;
}

/**
 * Genera un documento HTML5 100% autocontenido (sin llamadas de red ni CDNs externos)
 * bajo el sistema de diseño "Normativo" (client/design.md):
 * - Portada generativa de 6 columnas con teselas coloreadas por estado
 * - Firma tipográfica (una palabra clave en cursiva terracota)
 * - Pie de exportación con monograma SVG inline + «Compuesto con Mossaico»
 */
export function buildSelfContainedIssueHtml(
  tree: IssueExportTree,
  options: HtmlExportOptions = { onlyReadyArticles: true }
): string {
  const selectedArticles = (
    options.onlyReadyArticles
      ? tree.articles.filter((a) => a.status === 'ready')
      : tree.articles
  )
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  const tokensCssBlock = serializeTokensToCssBlock(tree.theme);
  const formattedDate = new Date(tree.exported_at || Date.now()).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const coverTilesHtml = computeGenerativeCoverTiles(tree.articles)
    .map(
      (variant) =>
        `<div aria-hidden="true" class="mossaico-cover-tile mossaico-cover-tile-${variant}"></div>`
    )
    .join('\n          ');

  const tocItemsHtml = selectedArticles
    .map(
      (art, idx) => `<li class="mossaico-toc-item">
            <span class="mossaico-toc-index">${String(idx + 1).padStart(2, '0')}</span>
            <a class="mossaico-toc-link" href="#article-${escapeHtml(art.id)}">${escapeHtml(art.title)}</a>
          </li>`
    )
    .join('\n          ');

  const articlesHtml = selectedArticles
    .map((art, idx) => serializeArticleToHtml(art, idx, tree.publication.title))
    .join('\n\n      ');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="generator" content="Mossaico Editorial Engine v${escapeHtml(tree.schema_version)} (Normativo)" />
  <title>${escapeHtml(tree.publication.title)} — Nº ${tree.issue.issue_number}: ${escapeHtml(tree.issue.title)}</title>
  <style>
${tokensCssBlock}

${editorialCss}

body {
  margin: 0;
  padding: 24px;
  background-color: var(--surface-bg);
  color: var(--ink-primary);
}

@media print {
  body {
    padding: 0;
  }
}
  </style>
</head>
<body>
  <main class="mossaico-editorial-sheet">
    <div class="mossaico-editorial-container">
      <header class="mossaico-cover-mosaic">
        <div class="mossaico-cover-card">
          <p class="mossaico-publication-kicker">${escapeHtml(tree.publication.title)} · EDICIÓN Nº ${String(tree.issue.issue_number).padStart(2, '0')}</p>
          <h1 class="mossaico-issue-title">${renderEditorialHeadlineHtml(tree.issue.title)}</h1>
          <div class="mossaico-issue-meta">
            <span>${selectedArticles.length} ${selectedArticles.length === 1 ? 'PIEZA' : 'PIEZAS'} · ${escapeHtml(formattedDate)}</span>
            <span style="display:inline-flex;align-items:center;gap:8px;">
              ${buildMonogramSvgMarkup(22)}
              <span>MOSSAICO</span>
            </span>
          </div>
        </div>
        ${coverTilesHtml}
      </header>

      ${
        selectedArticles.length > 0
          ? `<nav class="mossaico-toc" aria-label="Sumario de la edición">
        <h2 class="mossaico-toc-heading">SUMARIO DE LA EDICIÓN</h2>
        <ol class="mossaico-toc-list">
          ${tocItemsHtml}
        </ol>
      </nav>`
          : ''
      }

      ${articlesHtml}

      <footer class="mossaico-colophon">
        <div class="mossaico-colophon-brand">
          ${buildMonogramSvgMarkup(24)}
          <span>Compuesto con Mossaico</span>
        </div>
        <span class="mossaico-colophon-tagline">Del fragmento a la edición.</span>
      </footer>
    </div>
  </main>
</body>
</html>`;
}

export function downloadSelfContainedHtml(
  tree: IssueExportTree,
  options?: HtmlExportOptions
): void {
  const html = buildSelfContainedIssueHtml(tree, options);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = `${tree.publication.slug}-edicion-${tree.issue.issue_number}.html`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = slug;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
