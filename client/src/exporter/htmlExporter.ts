import { resolveIssueCoverConfig } from '../components/export/EditionMosaicCover';
import {
  buildMonogramSvgMarkup,
  pickSignatureWordIndex,
} from '../components/layout/MossaicoBrand';
import {
  getStoredLocale,
  Locale,
  localizeSeedText,
  TRANSLATIONS,
} from '../i18n/I18nContext';
import editorialCss from '../renderer/editorial.css?raw';
import {
  isSafeEditorialUrl,
  parseDividerContent,
  parseEpigraphContent,
  parseGalleryContent,
  parseImageBlockContent,
  parseInterviewQaContent,
  parseMarginaliaContent,
  parseSpecSheetContent,
  parseTwoColumnContent,
} from '../renderer/blockRenderer';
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

function renderEditorialHeadlineHtml(rawTitle: string, fallback = 'Pieza sin título'): string {
  const trimmed = rawTitle.trim() || fallback;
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
      if (isSafeEditorialUrl(href)) {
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
  wrapTag?: 'p' | 'blockquote' | 'aside' | 'div',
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

function serializeBlockToHtml(block: Block, locale: Locale): string {
  const dict = TRANSLATIONS[locale];
  switch (block.block_type) {
    case 'subheading':
      if (!block.content.trim()) return '';
      return `<h3 class="mossaico-block-subheading">${renderSafeInlineMarkdownToHtml(block.content)}</h3>`;

    case 'paragraph':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'p', 'mossaico-block-paragraph');

    case 'dropcap_paragraph':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'p', 'mossaico-block-dropcap');

    case 'epigraph': {
      const ep = parseEpigraphContent(block.content);
      if (!ep.text.trim()) return '';
      const attrHtml = ep.attribution
        ? `<div class="mossaico-block-epigraph-attr">— ${escapeHtml(ep.attribution)}</div>`
        : '';
      return `<div class="mossaico-block-epigraph">
        <p class="mossaico-block-epigraph-text">«${renderSafeInlineMarkdownToHtml(ep.text.trim())}»</p>
        ${attrHtml}
      </div>`;
    }

    case 'quote':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'blockquote', 'mossaico-block-quote');

    case 'callout':
      if (!block.content.trim()) return '';
      return renderTextOrListHtml(block.content, 'aside', 'mossaico-block-callout');

    case 'interview_qa': {
      const qa = parseInterviewQaContent(block.content);
      if (!qa.question.trim() && !qa.answer.trim()) return '';
      const qHtml = qa.question.trim()
        ? `<p class="mossaico-block-interview-q"><span class="mossaico-block-interview-tag">${escapeHtml(dict.workshop.renderer.questionTag)}</span>${renderSafeInlineMarkdownToHtml(qa.question)}</p>`
        : '';
      const aHtml = qa.answer.trim()
        ? `<p class="mossaico-block-interview-a"><span class="mossaico-block-interview-tag">${escapeHtml(qa.speaker?.trim() || dict.workshop.renderer.answerTag)}</span>${renderTextOrListHtml(qa.answer)}</p>`
        : '';
      return `<div class="mossaico-block-interview">${qHtml}${aHtml}</div>`;
    }

    case 'marginalia': {
      const mg = parseMarginaliaContent(block.content);
      if (!mg.body.trim()) return '';
      const labelHtml = mg.label
        ? `<span class="mossaico-block-marginalia-label">${escapeHtml(mg.label)}</span>`
        : '';
      return `<aside class="mossaico-block-marginalia">${labelHtml}<p class="mossaico-block-marginalia-body">${renderTextOrListHtml(mg.body)}</p></aside>`;
    }

    case 'divider': {
      const dv = parseDividerContent(block.content);
      if (dv.variant === 'ornament') {
        return `<div class="mossaico-block-divider-ornament" role="separator"><span class="mossaico-block-divider-tessera"></span><span class="mossaico-block-divider-tessera"></span><span class="mossaico-block-divider-tessera"></span></div>`;
      }
      if (dv.variant === 'space') {
        return `<div class="mossaico-block-divider-space" role="separator"></div>`;
      }
      return `<hr class="mossaico-block-divider-line" />`;
    }

    case 'image': {
      const img = parseImageBlockContent(block.content);
      if (!isSafeEditorialUrl(img.src)) return '';

      const captionParts: string[] = [];
      if (img.caption) captionParts.push(`<span>${escapeHtml(img.caption)}</span>`);
      if (img.credit) {
        captionParts.push(
          `<span class="mossaico-block-credit">${escapeHtml(dict.workshop.renderer.creditPrefix)} ${escapeHtml(localizeSeedText(img.credit, locale))}</span>`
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

    case 'gallery': {
      const gal = parseGalleryContent(block.content);
      const validItems = gal.items.filter((it) => isSafeEditorialUrl(it.src));
      if (validItems.length === 0) return '';

      const imgsHtml = validItems
        .map(
          (it, idx) =>
            `<img src="${escapeHtml(it.src)}" alt="${escapeHtml(it.alt || `Imagen ${idx + 1}`)}" class="mossaico-block-gallery-img" />`
        )
        .join('');

      const captionParts: string[] = [];
      if (gal.caption) captionParts.push(`<span>${escapeHtml(gal.caption)}</span>`);
      if (gal.credit) {
        captionParts.push(
          `<span class="mossaico-block-credit">${escapeHtml(dict.workshop.renderer.creditPrefix)} ${escapeHtml(localizeSeedText(gal.credit, locale))}</span>`
        );
      }
      const figcap =
        captionParts.length > 0
          ? `<figcaption class="mossaico-block-figcaption">${captionParts.join('')}</figcaption>`
          : '';

      return `<figure class="mossaico-block-gallery">
        <div class="mossaico-block-gallery-grid mossaico-block-gallery-cols-${gal.columns}">${imgsHtml}</div>
        ${figcap}
      </figure>`;
    }

    case 'spec_sheet': {
      const spec = parseSpecSheetContent(block.content);
      const activeRows = spec.rows.filter((r) => r.label.trim() || r.value.trim());
      if (activeRows.length === 0 && !spec.title?.trim()) return '';
      const titleHtml = spec.title
        ? `<h4 class="mossaico-block-spec-title">${escapeHtml(spec.title)}</h4>`
        : '';
      const rowsHtml = activeRows
        .map(
          (r) =>
            `<dt class="mossaico-block-spec-dt">${escapeHtml(r.label)}</dt><dd class="mossaico-block-spec-dd">${renderSafeInlineMarkdownToHtml(r.value)}</dd>`
        )
        .join('');
      return `<aside class="mossaico-block-spec-sheet">${titleHtml}<dl class="mossaico-block-spec-dl">${rowsHtml}</dl></aside>`;
    }

    case 'two_column': {
      const cols = parseTwoColumnContent(block.content);
      if (!cols.left.trim() && !cols.right.trim()) return '';
      return `<div class="mossaico-block-two-column">
        <div class="mossaico-block-paragraph">${renderTextOrListHtml(cols.left)}</div>
        <div class="mossaico-block-paragraph">${renderTextOrListHtml(cols.right)}</div>
      </div>`;
    }

    default:
      return '';
  }
}

function serializeStructuredCoverToHtml(
  tree: IssueExportTree,
  formattedDate: string,
  locale: Locale
): string {
  const dict = TRANSLATIONS[locale];
  const cover = resolveIssueCoverConfig(tree.issue, tree.articles);
  const pubTitle = localizeSeedText(tree.publication.title, locale);
  const issueLabel = localizeSeedText(cover.issue_label, locale);
  const coverCredit = localizeSeedText(cover.cover_image.credit, locale);
  const featuredArticles = cover.featured_article_ids
    .map((id) => tree.articles.find((a) => a.id === id))
    .filter((a): a is ExportedArticleNode => Boolean(a));

  const hasValidImage = isSafeEditorialUrl(cover.cover_image.src);
  const subtitleHtml = cover.subtitle.trim()
    ? `<p class="mossaico-cover-subtitle">${escapeHtml(cover.subtitle.trim())}</p>`
    : '';

  const featuredListHtml =
    featuredArticles.length > 0
      ? `<div class="mossaico-cover-featured">
          <p class="mossaico-cover-featured-label">${escapeHtml(dict.coverStudio.featuredOnCover)}</p>
          <ul class="mossaico-cover-featured-list">
            ${featuredArticles
              .map(
                (art) =>
                  `<li class="mossaico-cover-featured-item">${escapeHtml(art.title)}</li>`
              )
              .join('')}
          </ul>
        </div>`
      : '';

  if (cover.layout === 'bleed_image') {
    const bgHtml = hasValidImage
      ? `<img src="${escapeHtml(cover.cover_image.src)}" alt="${escapeHtml(cover.cover_image.alt || cover.title)}" class="mossaico-cover-bleed-bg" />`
      : '';
    return `<header class="mossaico-structured-cover mossaico-cover-bleed">
      ${bgHtml}
      <div class="mossaico-cover-bleed-scrim" aria-hidden="true"></div>
      <div class="mossaico-cover-bleed-layer mossaico-cover-topline">
        <span>${escapeHtml(pubTitle)}</span>
        <span>${escapeHtml(issueLabel)} · ${escapeHtml(formattedDate)}</span>
      </div>
      <div class="mossaico-cover-bleed-layer" style="margin:auto 0;padding:32px 0;">
        <h1 class="mossaico-cover-display-title">${renderEditorialHeadlineHtml(cover.title, dict.workshop.untitledPiece)}</h1>
        ${subtitleHtml}
      </div>
      <div class="mossaico-cover-bleed-layer">
        ${featuredListHtml}
      </div>
    </header>`;
  }

  if (cover.layout === 'minimal_typographic') {
    return `<header class="mossaico-structured-cover mossaico-cover-minimal">
      <div class="mossaico-cover-topline">
        <span>${escapeHtml(pubTitle)}</span>
        <span>${escapeHtml(issueLabel)} · ${escapeHtml(formattedDate)}</span>
      </div>
      <div style="margin:auto 0;padding:24px 0;">
        <h1 class="mossaico-cover-display-title">${renderEditorialHeadlineHtml(cover.title, dict.workshop.untitledPiece)}</h1>
        <div class="mossaico-cover-minimal-rule" aria-hidden="true"></div>
        ${subtitleHtml}
      </div>
      <div>${featuredListHtml}</div>
    </header>`;
  }

  const mediaHtml = hasValidImage
    ? `<figure class="mossaico-cover-media-frame">
        <img src="${escapeHtml(cover.cover_image.src)}" alt="${escapeHtml(cover.cover_image.alt || cover.title)}" class="mossaico-cover-media-img" />
        ${
          coverCredit
            ? `<figcaption class="mossaico-cover-media-credit">${escapeHtml(dict.coverStudio.coverCreditPrefix)} ${escapeHtml(coverCredit)}</figcaption>`
            : ''
        }
      </figure>`
    : '';

  return `<header class="mossaico-structured-cover mossaico-cover-classic">
    <div class="mossaico-cover-topline">
      <span>${escapeHtml(pubTitle)}</span>
      <span>${escapeHtml(issueLabel)} · ${escapeHtml(formattedDate)}</span>
    </div>
    <div>
      <h1 class="mossaico-cover-display-title">${renderEditorialHeadlineHtml(cover.title, dict.workshop.untitledPiece)}</h1>
      ${subtitleHtml}
    </div>
    ${mediaHtml}
    ${featuredListHtml}
  </header>`;
}

function serializeArticleToHtml(
  article: ExportedArticleNode,
  index: number,
  publicationTitle: string,
  locale: Locale
): string {
  const dict = TRANSLATIONS[locale];
  const blocksHtml = article.blocks
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((b) => serializeBlockToHtml(b, locale))
    .filter(Boolean)
    .join('\n          ');

  const thesisHtml =
    article.thesis && article.thesis.trim()
      ? `<p class="mossaico-article-thesis">${escapeHtml(article.thesis.trim())}</p>`
      : '';

  return `<article id="article-${escapeHtml(article.id)}" class="mossaico-article">
        <header class="mossaico-article-header">
          <p class="mossaico-article-index-label">${escapeHtml(dict.export.piecePrefix)} ${String(index + 1).padStart(2, '0')} · ${escapeHtml(publicationTitle)}</p>
          <h2 class="mossaico-article-title">${escapeHtml(article.title)}</h2>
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

export function buildSelfContainedIssueHtml(
  tree: IssueExportTree,
  options: HtmlExportOptions = { onlyReadyArticles: true }
): string {
  const locale = getStoredLocale();
  const dict = TRANSLATIONS[locale];
  const selectedArticles = (
    options.onlyReadyArticles
      ? tree.articles.filter((a) => a.status === 'ready')
      : tree.articles
  )
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  const tokensCssBlock = serializeTokensToCssBlock(tree.theme);
  const formattedDate = new Date(tree.exported_at || Date.now()).toLocaleDateString(
    locale === 'en' ? 'en-US' : 'es-ES',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
  );

  const localizedPubTitle = localizeSeedText(tree.publication.title, locale);
  const coverHtml = serializeStructuredCoverToHtml(tree, formattedDate, locale);

  const tocItemsHtml = selectedArticles
    .map(
      (art, idx) => `<li class="mossaico-toc-item">
            <span class="mossaico-toc-index">${String(idx + 1).padStart(2, '0')}</span>
            <a class="mossaico-toc-link" href="#article-${escapeHtml(art.id)}">${escapeHtml(art.title)}</a>
          </li>`
    )
    .join('\n          ');

  const articlesHtml = selectedArticles
    .map((art, idx) => serializeArticleToHtml(art, idx, localizedPubTitle, locale))
    .join('\n\n      ');

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="generator" content="Mossaico Editorial Engine v${escapeHtml(tree.schema_version)}" />
  <title>${escapeHtml(localizedPubTitle)} — ${escapeHtml(dict.nav.issueOrdinal)} ${tree.issue.issue_number}: ${escapeHtml(tree.issue.title)}</title>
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
    ${coverHtml}

    <div class="mossaico-editorial-container">
      ${
        selectedArticles.length > 0
          ? `<nav class="mossaico-toc" aria-label="${escapeHtml(dict.export.tocHeading)}">
        <h2 class="mossaico-toc-heading">${escapeHtml(dict.export.tocHeading)}</h2>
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
          <span>${escapeHtml(dict.export.colophonBrand)}</span>
        </div>
        <span class="mossaico-colophon-tagline">${escapeHtml(dict.export.colophonTagline)}</span>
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
