import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpenText,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Columns2,
  Feather,
  Grid2x2,
  Heading3,
  Image as ImageIcon,
  Info,
  ListChecks,
  MessageSquareQuote,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { EditorialImageInput } from '../common/EditorialImageInput';
import {
  parseDividerContent,
  parseEpigraphContent,
  parseGalleryContent,
  parseImageBlockContent,
  parseInterviewQaContent,
  parseMarginaliaContent,
  parseSpecSheetContent,
  parseTwoColumnContent,
} from '../../renderer/blockRenderer';
import {
  Block,
  BlockType,
  DividerVariant,
  ImageBlockContent,
} from '../../types';

export interface BlockEditorListProps {
  blocks: Block[];
  onLocalChangeContent: (
    blockId: string,
    nextContent: string,
    immediate?: boolean
  ) => void;
  onChangeBlockType: (blockId: string, nextType: BlockType) => Promise<void>;
  onMoveBlock: (blockId: string, direction: 'up' | 'down') => Promise<void>;
  onDeleteBlock: (blockId: string) => Promise<void>;
  onAddBlock: (blockType: BlockType, afterBlockId?: string) => Promise<void>;
}

interface BlockTypeMetaItem {
  type: BlockType;
  label: string;
  category: 'base' | 'literary' | 'graphic';
  icon: React.FC<{ className?: string }>;
  placeholder: string;
}

const BLOCK_TYPE_META: BlockTypeMetaItem[] = [
  // Base
  {
    type: 'subheading',
    label: 'Subtítulo',
    category: 'base',
    icon: Heading3,
    placeholder: 'Subtítulo o sección...',
  },
  {
    type: 'paragraph',
    label: 'Párrafo',
    category: 'base',
    icon: Pilcrow,
    placeholder: 'Escribe el párrafo... Admite **negrita**, *cursiva* o [enlace](https://...).',
  },
  {
    type: 'quote',
    label: 'Cita',
    category: 'base',
    icon: Quote,
    placeholder: 'Cita destacada...',
  },
  {
    type: 'callout',
    label: 'Callout',
    category: 'base',
    icon: Info,
    placeholder: 'Recuadro analítico o contexto...',
  },
  {
    type: 'image',
    label: 'Imagen',
    category: 'base',
    icon: ImageIcon,
    placeholder: '',
  },
  // Literarios
  {
    type: 'epigraph',
    label: 'Epígrafe',
    category: 'literary',
    icon: Feather,
    placeholder: 'Frase literaria de apertura...',
  },
  {
    type: 'dropcap_paragraph',
    label: 'Capitular',
    category: 'literary',
    icon: BookOpenText,
    placeholder: 'Párrafo inicial con primera letra capitular automática...',
  },
  {
    type: 'interview_qa',
    label: 'Entrevista P/R',
    category: 'literary',
    icon: MessageSquareQuote,
    placeholder: '',
  },
  {
    type: 'marginalia',
    label: 'Nota al margen',
    category: 'literary',
    icon: StickyNote,
    placeholder: 'Aclaración breve o glosa marginal...',
  },
  // Organización gráfica
  {
    type: 'divider',
    label: 'Separador',
    category: 'graphic',
    icon: Minus,
    placeholder: '',
  },
  {
    type: 'gallery',
    label: 'Galería',
    category: 'graphic',
    icon: Grid2x2,
    placeholder: '',
  },
  {
    type: 'spec_sheet',
    label: 'Ficha técnica',
    category: 'graphic',
    icon: ListChecks,
    placeholder: '',
  },
  {
    type: 'two_column',
    label: 'Dos columnas',
    category: 'graphic',
    icon: Columns2,
    placeholder: '',
  },
];

function getBlockCollapsedSummary(block: Block): string {
  switch (block.block_type) {
    case 'image': {
      const img = parseImageBlockContent(block.content);
      return img.caption || img.alt || img.src || 'Imagen sin configurar';
    }
    case 'epigraph': {
      const ep = parseEpigraphContent(block.content);
      return ep.text ? `«${ep.text}»` : 'Epígrafe vacío';
    }
    case 'interview_qa': {
      const qa = parseInterviewQaContent(block.content);
      return qa.question || qa.answer || 'Entrevista vacía';
    }
    case 'marginalia': {
      const mg = parseMarginaliaContent(block.content);
      return mg.body || mg.label || 'Nota al margen vacía';
    }
    case 'divider': {
      const dv = parseDividerContent(block.content);
      return dv.variant === 'ornament'
        ? 'Ornamento de tres teselas'
        : dv.variant === 'space'
          ? 'Espacio de respiro'
          : 'Línea divisoria fina';
    }
    case 'gallery': {
      const gal = parseGalleryContent(block.content);
      return `${gal.items.length} imágenes (${gal.columns} col) ${gal.caption ? `· ${gal.caption}` : ''}`;
    }
    case 'spec_sheet': {
      const spec = parseSpecSheetContent(block.content);
      return `${spec.title || 'Ficha técnica'} (${spec.rows.length} filas)`;
    }
    case 'two_column': {
      const cols = parseTwoColumnContent(block.content);
      return cols.left.slice(0, 60) || cols.right.slice(0, 60) || 'Dos columnas vacías';
    }
    default: {
      const clean = block.content.replace(/\s+/g, ' ').trim();
      return clean || 'Bloque vacío';
    }
  }
}

export const BlockEditorList: React.FC<BlockEditorListProps> = ({
  blocks,
  onLocalChangeContent,
  onChangeBlockType,
  onMoveBlock,
  onDeleteBlock,
  onAddBlock,
}) => {
  const { t } = useI18n();
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [showAddMenu, setShowAddMenu] = useState(false);

  const allCollapsed =
    blocks.length > 0 && blocks.every((b) => Boolean(collapsedIds[b.id]));

  const toggleBlockCollapse = (blockId: string) => {
    setCollapsedIds((prev) => ({ ...prev, [blockId]: !prev[blockId] }));
  };

  const toggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedIds({});
    } else {
      const next: Record<string, boolean> = {};
      blocks.forEach((b) => {
        next[b.id] = true;
      });
      setCollapsedIds(next);
    }
  };

  const handleImageFieldChange = (
    block: Block,
    field: keyof ImageBlockContent,
    value: string,
    immediate = false
  ) => {
    const current = parseImageBlockContent(block.content);
    onLocalChangeContent(
      block.id,
      JSON.stringify({ ...current, [field]: value }),
      immediate
    );
  };

  const handleKeyShortcuts = (
    e: React.KeyboardEvent<HTMLElement>,
    block: Block,
    index: number
  ) => {
    if (e.altKey && e.key === 'ArrowUp') {
      e.preventDefault();
      if (index > 0) onMoveBlock(block.id, 'up');
    } else if (e.altKey && e.key === 'ArrowDown') {
      e.preventDefault();
      if (index < blocks.length - 1) onMoveBlock(block.id, 'down');
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onAddBlock('paragraph', block.id);
    }
  };

  const renderBlockFields = (block: Block, index: number) => {
    const bp = t.workshop.blockPlaceholders;
    switch (block.block_type) {
      case 'subheading':
        return (
          <input
            type="text"
            aria-label={`${t.workshop.blockLabels.subheading} ${index + 1}`}
            value={block.content}
            onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
            placeholder={bp.subheading}
            className="mos-field !bg-mos-surface font-display font-semibold !text-[18px]"
          />
        );

      case 'paragraph':
      case 'dropcap_paragraph':
      case 'quote':
      case 'callout': {
        const ph =
          block.block_type === 'dropcap_paragraph'
            ? bp.dropcap
            : block.block_type === 'quote'
              ? bp.quote
              : block.block_type === 'callout'
                ? bp.callout
                : bp.paragraph;
        return (
          <textarea
            rows={
              block.block_type === 'paragraph' || block.block_type === 'dropcap_paragraph'
                ? 4
                : 3
            }
            aria-label={`${t.workshop.blocksHeading} ${index + 1}`}
            value={block.content}
            onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
            placeholder={ph}
            className={`mos-field !bg-mos-surface resize-y ${
              block.block_type === 'quote' ? 'type-quote' : ''
            }`}
          />
        );
      }

      case 'epigraph': {
        const ep = parseEpigraphContent(block.content);
        return (
          <div className="space-y-2.5">
            <textarea
              rows={2}
              value={ep.text}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...ep, text: e.target.value })
                )
              }
              placeholder={bp.epigraphText}
              className="mos-field !bg-mos-surface type-quote resize-y"
            />
            <input
              type="text"
              value={ep.attribution || ''}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...ep, attribution: e.target.value })
                )
              }
              placeholder={bp.epigraphAttr}
              className="mos-field !bg-mos-surface"
            />
          </div>
        );
      }

      case 'interview_qa': {
        const qa = parseInterviewQaContent(block.content);
        return (
          <div className="space-y-2.5">
            <input
              type="text"
              value={qa.speaker || ''}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...qa, speaker: e.target.value })
                )
              }
              placeholder={bp.interviewSpeaker}
              className="mos-field !bg-mos-surface"
            />
            <textarea
              rows={2}
              value={qa.question}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...qa, question: e.target.value })
                )
              }
              placeholder={bp.interviewQuestion}
              className="mos-field !bg-mos-surface font-medium resize-y"
            />
            <textarea
              rows={3}
              value={qa.answer}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...qa, answer: e.target.value })
                )
              }
              placeholder={bp.interviewAnswer}
              className="mos-field !bg-mos-surface resize-y"
            />
          </div>
        );
      }

      case 'marginalia': {
        const mg = parseMarginaliaContent(block.content);
        return (
          <div className="space-y-2.5">
            <input
              type="text"
              value={mg.label || ''}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...mg, label: e.target.value })
                )
              }
              placeholder={bp.marginaliaLabel}
              className="mos-field !bg-mos-surface font-mono !text-[12.5px]"
            />
            <textarea
              rows={2}
              value={mg.body}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...mg, body: e.target.value })
                )
              }
              placeholder={bp.marginaliaBody}
              className="mos-field !bg-mos-surface resize-y"
            />
          </div>
        );
      }

      case 'divider': {
        const dv = parseDividerContent(block.content);
        const variants: Array<{ id: DividerVariant; label: string }> = [
          { id: 'line', label: bp.dividerLine },
          { id: 'ornament', label: bp.dividerOrnament },
          { id: 'space', label: bp.dividerSpace },
        ];
        return (
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() =>
                  onLocalChangeContent(block.id, JSON.stringify({ variant: v.id }))
                }
                className={`px-3 py-2 rounded-lg border text-[13px] font-medium cursor-pointer transition-colors ${
                  dv.variant === v.id
                    ? 'bg-mos-ink text-mos-paper border-mos-ink'
                    : 'bg-mos-surface text-mos-ink border-mos-line hover:border-mos-ink/40'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        );
      }

      case 'image': {
        const imgData = parseImageBlockContent(block.content);
        const missingAltOrCredit = !imgData.alt.trim() || !imgData.credit.trim();
        return (
          <div className="space-y-3">
            <EditorialImageInput
              src={imgData.src}
              urlPlaceholder={bp.imageUrl}
              onChangeSrc={(nextSrc) =>
                handleImageFieldChange(
                  block,
                  'src',
                  nextSrc,
                  nextSrc.startsWith('data:image/') || nextSrc === ''
                )
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={imgData.alt}
                onChange={(e) => handleImageFieldChange(block, 'alt', e.target.value)}
                placeholder={bp.imageAlt}
                className="mos-field !bg-mos-surface"
              />
              <input
                type="text"
                value={imgData.credit}
                onChange={(e) => handleImageFieldChange(block, 'credit', e.target.value)}
                placeholder={bp.imageCredit}
                className="mos-field !bg-mos-surface"
              />
            </div>
            <input
              type="text"
              value={imgData.caption || ''}
              onChange={(e) => handleImageFieldChange(block, 'caption', e.target.value)}
              placeholder={bp.imageCaption}
              className="mos-field !bg-mos-surface"
            />
            {missingAltOrCredit && (
              <div className="rounded-lg border border-mos-line bg-mos-surface px-3 py-2 flex items-center gap-2.5">
                <span className="state-tessera state-tessera-draft" aria-hidden="true" />
                <span className="text-[12.5px] text-mos-ink/80">
                  {t.workshop.missingImageMeta}
                </span>
              </div>
            )}
          </div>
        );
      }

      case 'gallery': {
        const gal = parseGalleryContent(block.content);
        const updateGallery = (patch: Partial<typeof gal>, immediate = false) =>
          onLocalChangeContent(
            block.id,
            JSON.stringify({ ...gal, ...patch }),
            immediate
          );

        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="mos-meta text-mos-ink/55">{bp.galleryGrid}</span>
                {[2, 3].map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => updateGallery({ columns: cols as 2 | 3 }, true)}
                    className={`px-2.5 py-1 rounded text-[12.5px] font-medium border cursor-pointer ${
                      gal.columns === cols
                        ? 'bg-mos-ink text-mos-paper border-mos-ink'
                        : 'bg-mos-surface text-mos-ink border-mos-line'
                    }`}
                  >
                    {cols} {bp.galleryColumns}
                  </button>
                ))}
              </div>

              {gal.items.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    updateGallery({ items: [...gal.items, { src: '', alt: '' }] })
                  }
                  className="mos-meta text-mos-terracota hover:underline cursor-pointer"
                >
                  {bp.galleryAddImage}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {gal.items.map((it, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-mos-line bg-mos-surface/70 p-2.5 space-y-2"
                >
                  <EditorialImageInput
                    compact
                    src={it.src}
                    urlPlaceholder={`URL #${idx + 1}...`}
                    onChangeSrc={(nextSrc) => {
                      const next = gal.items.slice();
                      next[idx] = { ...next[idx], src: nextSrc };
                      updateGallery(
                        { items: next },
                        nextSrc.startsWith('data:image/') || nextSrc === ''
                      );
                    }}
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={it.alt}
                      onChange={(e) => {
                        const next = gal.items.slice();
                        next[idx] = { ...next[idx], alt: e.target.value };
                        updateGallery({ items: next });
                      }}
                      placeholder={bp.imageAlt}
                      className="flex-1 mos-field !bg-mos-surface !min-h-[38px] !py-1"
                    />
                    {gal.items.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateGallery(
                            {
                              items: gal.items.filter((_, i) => i !== idx),
                            },
                            true
                          )
                        }
                        aria-label={t.planning.delete}
                        className="mos-icon-btn !w-8 !h-8"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={gal.caption || ''}
                onChange={(e) => updateGallery({ caption: e.target.value })}
                placeholder={bp.galleryCommonCaption}
                className="mos-field !bg-mos-surface !min-h-[40px] !py-1.5"
              />
              <input
                type="text"
                value={gal.credit || ''}
                onChange={(e) => updateGallery({ credit: e.target.value })}
                placeholder={bp.galleryCredit}
                className="mos-field !bg-mos-surface !min-h-[40px] !py-1.5"
              />
            </div>
          </div>
        );
      }

      case 'spec_sheet': {
        const spec = parseSpecSheetContent(block.content);
        const updateSpec = (patch: Partial<typeof spec>) =>
          onLocalChangeContent(block.id, JSON.stringify({ ...spec, ...patch }));

        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={spec.title || ''}
                onChange={(e) => updateSpec({ title: e.target.value })}
                placeholder={bp.specTitle}
                className="mos-field !bg-mos-surface !min-h-[40px] !py-1.5 font-medium"
              />
              <button
                type="button"
                onClick={() =>
                  updateSpec({ rows: [...spec.rows, { label: '', value: '' }] })
                }
                className="mos-meta text-mos-terracota hover:underline shrink-0 cursor-pointer"
              >
                {bp.specAddRow}
              </button>
            </div>

            <div className="space-y-2">
              {spec.rows.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) => {
                      const next = spec.rows.slice();
                      next[rIdx] = { ...next[rIdx], label: e.target.value };
                      updateSpec({ rows: next });
                    }}
                    placeholder={bp.specField}
                    className="col-span-5 mos-field !bg-mos-surface !min-h-[40px] !py-1.5 font-mono !text-[12px]"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => {
                      const next = spec.rows.slice();
                      next[rIdx] = { ...next[rIdx], value: e.target.value };
                      updateSpec({ rows: next });
                    }}
                    placeholder={bp.specValue}
                    className="col-span-6 mos-field !bg-mos-surface !min-h-[40px] !py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSpec({ rows: spec.rows.filter((_, i) => i !== rIdx) })
                    }
                    aria-label={t.planning.delete}
                    className="col-span-1 mos-icon-btn !w-8 !h-8"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'two_column': {
        const cols = parseTwoColumnContent(block.content);
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={4}
              value={cols.left}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...cols, left: e.target.value })
                )
              }
              placeholder={bp.colLeft}
              className="mos-field !bg-mos-surface resize-y"
            />
            <textarea
              rows={4}
              value={cols.right}
              onChange={(e) =>
                onLocalChangeContent(
                  block.id,
                  JSON.stringify({ ...cols, right: e.target.value })
                )
              }
              placeholder={bp.colRight}
              className="mos-field !bg-mos-surface resize-y"
            />
          </div>
        );
      }
    }
  };

  const renderCategoryGroup = (
    category: BlockTypeMetaItem['category'],
    heading: string
  ) => {
    const items = BLOCK_TYPE_META.filter((m) => m.category === category);
    return (
      <div className="space-y-1.5">
        <span className="mos-meta text-mos-ink/45 block !text-[10.5px]">{heading}</span>
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  onAddBlock(item.type);
                  setShowAddMenu(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-mos-surface border border-mos-line text-[12.5px] font-medium text-mos-ink hover:border-mos-terracota transition-colors cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-mos-terracota" />
                <span>{t.workshop.blockLabels[item.type]}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="module !justify-start gap-5 h-full">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="type-module text-mos-ink">{t.workshop.blocksHeading}</h2>
          <span className="mos-meta text-mos-ink/45">{blocks.length}</span>
        </div>

        {blocks.length > 0 && (
          <button
            type="button"
            onClick={toggleCollapseAll}
            className="inline-flex items-center gap-1.5 mos-meta text-mos-ink/55 hover:text-mos-terracota cursor-pointer transition-colors"
          >
            {allCollapsed ? (
              <>
                <ChevronsUpDown className="w-3.5 h-3.5" />
                <span>{t.workshop.expandAll}</span>
              </>
            ) : (
              <>
                <ChevronsDownUp className="w-3.5 h-3.5" />
                <span>{t.workshop.collapseAll}</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {blocks.map((block, index) => {
          const isCollapsed = Boolean(collapsedIds[block.id]);

          return (
            <div
              key={block.id}
              onKeyDown={(e) => handleKeyShortcuts(e, block, index)}
              className="rounded-module border border-mos-line bg-mos-paper/45 transition-colors"
            >
              {isCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleBlockCollapse(block.id)}
                  aria-expanded={false}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-mos-paper/80 rounded-module transition-colors group"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <ChevronRight className="w-4 h-4 shrink-0 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
                    <span className="mos-meta text-mos-terracota shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[12px] font-medium px-2 py-0.5 rounded bg-mos-surface border border-mos-line text-mos-ink/70 shrink-0">
                      {t.workshop.blockLabels[block.block_type]}
                    </span>
                    <span className="text-[13.5px] text-mos-ink/75 truncate">
                      {getBlockCollapsedSummary(block)}
                    </span>
                  </div>
                </button>
              ) : (
                <div className="p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleBlockCollapse(block.id)}
                        title={t.workshop.collapse}
                        aria-label={`${t.workshop.collapse} ${index + 1}`}
                        aria-expanded={true}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-mos-ink/50 hover:text-mos-terracota hover:bg-mos-surface transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      <span className="mos-meta text-mos-terracota shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <label htmlFor={`block-type-${block.id}`} className="sr-only">
                        {t.workshop.blocksHeading} {index + 1}
                      </label>
                      <select
                        id={`block-type-${block.id}`}
                        value={block.block_type}
                        onChange={(e) =>
                          onChangeBlockType(block.id, e.target.value as BlockType)
                        }
                        className="h-9 px-2.5 rounded-lg border border-mos-line bg-mos-surface text-[13px] font-medium text-mos-ink cursor-pointer focus:outline-none focus:border-mos-ink"
                      >
                        <optgroup label={t.workshop.catBase}>
                          {BLOCK_TYPE_META.filter((i) => i.category === 'base').map((i) => (
                            <option key={i.type} value={i.type}>
                              {t.workshop.blockLabels[i.type]}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={t.workshop.catLiterary}>
                          {BLOCK_TYPE_META.filter((i) => i.category === 'literary').map((i) => (
                            <option key={i.type} value={i.type}>
                              {t.workshop.blockLabels[i.type]}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={t.workshop.catGraphic}>
                          {BLOCK_TYPE_META.filter((i) => i.category === 'graphic').map((i) => (
                            <option key={i.type} value={i.type}>
                              {t.workshop.blockLabels[i.type]}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMoveBlock(block.id, 'up')}
                        title="Subir bloque (Alt+↑)"
                        aria-label="Subir bloque"
                        className="mos-icon-btn !w-8 !h-8"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === blocks.length - 1}
                        onClick={() => onMoveBlock(block.id, 'down')}
                        title="Bajar bloque (Alt+↓)"
                        aria-label="Bajar bloque"
                        className="mos-icon-btn !w-8 !h-8"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddBlock('paragraph', block.id)}
                        title="Insertar párrafo debajo (Ctrl+Enter)"
                        aria-label="Insertar bloque debajo"
                        className="mos-icon-btn !w-8 !h-8"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBlock(block.id)}
                        title="Eliminar bloque"
                        aria-label="Eliminar bloque"
                        className="mos-icon-btn !w-8 !h-8"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>{renderBlockFields(block, index)}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-2">
        {!showAddMenu ? (
          <button
            type="button"
            onClick={() => setShowAddMenu(true)}
            className="w-full py-2.5 px-4 rounded-xl border border-dashed border-mos-ink/25 text-[13.5px] font-medium text-mos-ink/70 hover:text-mos-ink hover:border-mos-ink/50 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.workshop.addBlock}</span>
          </button>
        ) : (
          <div className="rounded-xl border border-mos-line bg-mos-paper/60 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="mos-meta text-mos-ink/55">
                {t.workshop.blockCatalog}
              </span>
              <button
                type="button"
                onClick={() => setShowAddMenu(false)}
                className="mos-meta text-mos-ink/45 hover:text-mos-ink cursor-pointer"
              >
                {t.workshop.close}
              </button>
            </div>

            {renderCategoryGroup('base', t.workshop.catBase)}
            {renderCategoryGroup('literary', t.workshop.catLiterary)}
            {renderCategoryGroup('graphic', t.workshop.catGraphic)}
          </div>
        )}
      </div>
    </section>
  );
};
