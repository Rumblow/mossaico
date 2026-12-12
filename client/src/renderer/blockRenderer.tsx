import React from 'react';
import { Block, ImageBlockContent } from '../types';
import './editorial.css';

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

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return true;
  if (/^data:image\/(svg\+xml|png|jpeg|jpg|webp|gif);/i.test(trimmed)) return true;
  return false;
}

/**
 * Intérprete ligero y seguro (0% XSS) de Markdown inline:
 * Soporta **negrita**, *cursiva* y [texto](url) devolviendo nodos React puros sin dangerouslySetInnerHTML.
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
      if (isSafeUrl(href)) {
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
 * Componente puro de renderizado editorial de bloques semánticos.
 * No utiliza estilos inline provenientes de base de datos.
 */
export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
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

    case 'image': {
      const img = parseImageBlockContent(block.content);
      const validSrc = isSafeUrl(img.src);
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
              Imagen pendiente de fuente válida {img.alt ? `— ${img.alt}` : ''}
            </div>
          )}
          {(img.caption || img.credit) && (
            <figcaption className="mossaico-block-figcaption">
              <span>{img.caption}</span>
              {img.credit && <span className="mossaico-block-credit">Crédito: {img.credit}</span>}
            </figcaption>
          )}
        </figure>
      );
    }

    default:
      return null;
  }
};
