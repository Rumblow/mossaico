import React from 'react';
import { getStoredLocale, TRANSLATIONS } from '../i18n/I18nContext';
import {
  Block,
  DividerBlockContent,
  EpigraphBlockContent,
  GalleryBlockContent,
  ImageBlockContent,
  InterviewQaBlockContent,
  MarginaliaBlockContent,
  SpecSheetBlockContent,
  TwoColumnBlockContent,
} from '../types';
import './editorial.css';

export function isSafeEditorialUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return true;
  if (/^data:image\/(svg\+xml|png|jpeg|jpg|webp|gif|avif|bmp)[;,]/i.test(trimmed)) return true;
  return false;
}

export function parseImageBlockContent(raw: string): ImageBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<ImageBlockContent>;
    return {
      src: typeof parsed.src === 'string' ? parsed.src : '',
      alt: typeof parsed.alt === 'string' ? parsed.alt : '',
      caption: typeof parsed.caption === 'string' ? parsed.caption : '',
      credit: typeof parsed.credit === 'string' ? parsed.credit : '',
    };
  } catch {
    return { src: '', alt: '', caption: '', credit: '' };
  }
}

export function parseEpigraphContent(raw: string): EpigraphBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<EpigraphBlockContent>;
    return {
      text: typeof parsed.text === 'string' ? parsed.text : '',
      attribution: typeof parsed.attribution === 'string' ? parsed.attribution : '',
    };
  } catch {
    return { text: raw, attribution: '' };
  }
}

export function parseInterviewQaContent(raw: string): InterviewQaBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<InterviewQaBlockContent>;
    return {
      question: typeof parsed.question === 'string' ? parsed.question : '',
      answer: typeof parsed.answer === 'string' ? parsed.answer : '',
      speaker: typeof parsed.speaker === 'string' ? parsed.speaker : '',
    };
  } catch {
    return { question: '', answer: '', speaker: '' };
  }
}

export function parseMarginaliaContent(raw: string): MarginaliaBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<MarginaliaBlockContent>;
    return {
      label: typeof parsed.label === 'string' ? parsed.label : 'Nota al margen',
      body: typeof parsed.body === 'string' ? parsed.body : '',
    };
  } catch {
    return { label: 'Nota al margen', body: raw };
  }
}

export function parseDividerContent(raw: string): DividerBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<DividerBlockContent>;
    const v = parsed.variant;
    return {
      variant: v === 'ornament' || v === 'space' ? v : 'line',
    };
  } catch {
    return { variant: 'line' };
  }
}

export function parseGalleryContent(raw: string): GalleryBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<GalleryBlockContent>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.map((it) => ({
          src: typeof it?.src === 'string' ? it.src : '',
          alt: typeof it?.alt === 'string' ? it.alt : '',
        }))
      : [
          { src: '', alt: '' },
          { src: '', alt: '' },
        ];
    return {
      columns: parsed.columns === 3 ? 3 : 2,
      items,
      caption: typeof parsed.caption === 'string' ? parsed.caption : '',
      credit: typeof parsed.credit === 'string' ? parsed.credit : '',
    };
  } catch {
    return {
      columns: 2,
      items: [
        { src: '', alt: '' },
        { src: '', alt: '' },
      ],
      caption: '',
      credit: '',
    };
  }
}

export function parseSpecSheetContent(raw: string): SpecSheetBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<SpecSheetBlockContent>;
    const rows = Array.isArray(parsed.rows)
      ? parsed.rows.map((r) => ({
          label: typeof r?.label === 'string' ? r.label : '',
          value: typeof r?.value === 'string' ? r.value : '',
        }))
      : [];
    return {
      title: typeof parsed.title === 'string' ? parsed.title : '',
      rows,
    };
  } catch {
    return { title: 'Ficha técnica', rows: [] };
  }
}

export function parseTwoColumnContent(raw: string): TwoColumnBlockContent {
  try {
    const parsed = JSON.parse(raw) as Partial<TwoColumnBlockContent>;
    return {
      left: typeof parsed.left === 'string' ? parsed.left : '',
      right: typeof parsed.right === 'string' ? parsed.right : '',
    };
  } catch {
    return { left: '', right: '' };
  }
}

/**
 * Intérprete ligero y seguro (0% XSS) de Markdown inline:
 * Soporta **negrita**, *cursiva* y [texto](url) devolviendo nodos React puros.
 */
export function renderInlineMarkdownNodes(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      nodes.push(<strong key={`b-${keyCounter++}`}>{match[2]}</strong>);
    } else if (match[3] !== undefined) {
      nodes.push(<em key={`i-${keyCounter++}`}>{match[3]}</em>);
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const href = match[5].trim();
      if (isSafeEditorialUrl(href)) {
        nodes.push(
          <a
            key={`a-${keyCounter++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mossaico-inline-link"
          >
            {match[4]}
          </a>
        );
      } else {
        nodes.push(match[4]);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function renderMultilineOrListContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  const nonEmpty = lines.filter((l) => l.trim().length > 0);

  if (nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*]\s+/.test(l))) {
    return (
      <ul className="mossaico-block-list">
        {nonEmpty.map((line, idx) => (
          <li key={idx}>{renderInlineMarkdownNodes(line.replace(/^\s*[-*]\s+/, ''))}</li>
        ))}
      </ul>
    );
  }

  return lines.map((line, idx) => (
    <React.Fragment key={idx}>
      {renderInlineMarkdownNodes(line)}
      {idx < lines.length - 1 && <br />}
    </React.Fragment>
  ));
}

export interface BlockRendererProps {
  block: Block;
}

/**
 * Componente puro de renderizado editorial de los 13 bloques semánticos.
 */
export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
  const tr = TRANSLATIONS[getStoredLocale()].workshop.renderer;
  switch (block.block_type) {
    case 'subheading':
      if (!block.content.trim()) return null;
      return (
        <h3 className="mossaico-block-subheading">
          {renderInlineMarkdownNodes(block.content)}
        </h3>
      );

    case 'paragraph': {
      if (!block.content.trim()) return null;
      const lines = block.content.split('\n').filter((l) => l.trim().length > 0);
      if (lines.length > 0 && lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        return <>{renderMultilineOrListContent(block.content)}</>;
      }
      return (
        <p className="mossaico-block-paragraph">
          {renderMultilineOrListContent(block.content)}
        </p>
      );
    }

    case 'dropcap_paragraph':
      if (!block.content.trim()) return null;
      return (
        <p className="mossaico-block-dropcap">
          {renderMultilineOrListContent(block.content)}
        </p>
      );

    case 'epigraph': {
      const ep = parseEpigraphContent(block.content);
      if (!ep.text.trim()) return null;
      return (
        <div className="mossaico-block-epigraph">
          <p className="mossaico-block-epigraph-text">
            «{renderInlineMarkdownNodes(ep.text.trim())}»
          </p>
          {ep.attribution && (
            <div className="mossaico-block-epigraph-attr">— {ep.attribution}</div>
          )}
        </div>
      );
    }

    case 'quote':
      if (!block.content.trim()) return null;
      return (
        <blockquote className="mossaico-block-quote">
          {renderMultilineOrListContent(block.content)}
        </blockquote>
      );

    case 'callout':
      if (!block.content.trim()) return null;
      return (
        <aside className="mossaico-block-callout">
          {renderMultilineOrListContent(block.content)}
        </aside>
      );

    case 'interview_qa': {
      const qa = parseInterviewQaContent(block.content);
      if (!qa.question.trim() && !qa.answer.trim()) return null;
      return (
        <div className="mossaico-block-interview">
          {qa.question.trim() && (
            <p className="mossaico-block-interview-q">
              <span className="mossaico-block-interview-tag">
                {tr.questionTag}
              </span>
              {renderInlineMarkdownNodes(qa.question)}
            </p>
          )}
          {qa.answer.trim() && (
            <p className="mossaico-block-interview-a">
              <span className="mossaico-block-interview-tag">
                {qa.speaker?.trim() || tr.answerTag}
              </span>
              {renderMultilineOrListContent(qa.answer)}
            </p>
          )}
        </div>
      );
    }

    case 'marginalia': {
      const mg = parseMarginaliaContent(block.content);
      if (!mg.body.trim()) return null;
      return (
        <aside className="mossaico-block-marginalia">
          {mg.label && (
            <span className="mossaico-block-marginalia-label">{mg.label}</span>
          )}
          <p className="mossaico-block-marginalia-body">
            {renderMultilineOrListContent(mg.body)}
          </p>
        </aside>
      );
    }

    case 'divider': {
      const dv = parseDividerContent(block.content);
      if (dv.variant === 'ornament') {
        return (
          <div className="mossaico-block-divider-ornament" role="separator">
            <span className="mossaico-block-divider-tessera" />
            <span className="mossaico-block-divider-tessera" />
            <span className="mossaico-block-divider-tessera" />
          </div>
        );
      }
      if (dv.variant === 'space') {
        return <div className="mossaico-block-divider-space" role="separator" />;
      }
      return <hr className="mossaico-block-divider-line" />;
    }

    case 'image': {
      const img = parseImageBlockContent(block.content);
      const validSrc = isSafeEditorialUrl(img.src);
      return (
        <figure className="mossaico-block-figure">
          {validSrc ? (
            <img
              src={img.src}
              alt={img.alt || 'Ilustración editorial'}
              className="mossaico-block-image"
              loading="lazy"
            />
          ) : (
            <div className="mossaico-block-image-placeholder">
              {tr.pendingImage} {img.alt ? `— ${img.alt}` : ''}
            </div>
          )}
          {(img.caption || img.credit) && (
            <figcaption className="mossaico-block-figcaption">
              <span>{img.caption}</span>
              {img.credit && (
                <span className="mossaico-block-credit">
                  {tr.creditPrefix} {img.credit}
                </span>
              )}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'gallery': {
      const gal = parseGalleryContent(block.content);
      const validItems = gal.items.filter((it) => isSafeEditorialUrl(it.src));
      return (
        <figure className="mossaico-block-gallery">
          {validItems.length > 0 ? (
            <div
              className={`mossaico-block-gallery-grid ${
                gal.columns === 3
                  ? 'mossaico-block-gallery-cols-3'
                  : 'mossaico-block-gallery-cols-2'
              }`}
            >
              {validItems.map((it, idx) => (
                <img
                  key={idx}
                  src={it.src}
                  alt={it.alt || `Image ${idx + 1}`}
                  className="mossaico-block-gallery-img"
                  loading="lazy"
                />
              ))}
            </div>
          ) : (
            <div className="mossaico-block-image-placeholder">
              {tr.pendingGalleryPrefix} ({gal.columns}) — {tr.pendingGallerySuffix}
            </div>
          )}
          {(gal.caption || gal.credit) && (
            <figcaption className="mossaico-block-figcaption">
              <span>{gal.caption}</span>
              {gal.credit && (
                <span className="mossaico-block-credit">
                  {tr.creditPrefix} {gal.credit}
                </span>
              )}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'spec_sheet': {
      const spec = parseSpecSheetContent(block.content);
      const activeRows = spec.rows.filter((r) => r.label.trim() || r.value.trim());
      if (activeRows.length === 0 && !spec.title?.trim()) return null;
      return (
        <aside className="mossaico-block-spec-sheet">
          {spec.title && <h4 className="mossaico-block-spec-title">{spec.title}</h4>}
          <dl className="mossaico-block-spec-dl">
            {activeRows.map((row, idx) => (
              <React.Fragment key={idx}>
                <dt className="mossaico-block-spec-dt">{row.label}</dt>
                <dd className="mossaico-block-spec-dd">
                  {renderInlineMarkdownNodes(row.value)}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        </aside>
      );
    }

    case 'two_column': {
      const cols = parseTwoColumnContent(block.content);
      if (!cols.left.trim() && !cols.right.trim()) return null;
      return (
        <div className="mossaico-block-two-column">
          <div className="mossaico-block-paragraph">
            {renderMultilineOrListContent(cols.left)}
          </div>
          <div className="mossaico-block-paragraph">
            {renderMultilineOrListContent(cols.right)}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
