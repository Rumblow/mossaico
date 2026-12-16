import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Heading3,
  Image as ImageIcon,
  Info,
  Pilcrow,
  Plus,
  Quote,
  Trash2,
} from 'lucide-react';
import { parseImageBlockContent } from '../../renderer/blockRenderer';
import { Block, BlockType, ImageBlockContent } from '../../types';

export interface BlockEditorListProps {
  blocks: Block[];
  onLocalChangeContent: (blockId: string, nextContent: string) => void;
  onChangeBlockType: (blockId: string, nextType: BlockType) => Promise<void>;
  onMoveBlock: (blockId: string, direction: 'up' | 'down') => Promise<void>;
  onDeleteBlock: (blockId: string) => Promise<void>;
  onAddBlock: (blockType: BlockType, afterBlockId?: string) => Promise<void>;
}

const BLOCK_TYPE_META: Array<{
  type: BlockType;
  label: string;
  icon: React.FC<{ className?: string }>;
  placeholder: string;
}> = [
  {
    type: 'subheading',
    label: 'Subtítulo',
    icon: Heading3,
    placeholder: 'Subtítulo o sección...',
  },
  {
    type: 'paragraph',
    label: 'Párrafo',
    icon: Pilcrow,
    placeholder:
      'Escribe el párrafo... Admite **negrita**, *cursiva*, [enlace](https://...) o listas (- ítem).',
  },
  {
    type: 'quote',
    label: 'Cita',
    icon: Quote,
    placeholder: 'Cita destacada...',
  },
  {
    type: 'callout',
    label: 'Callout',
    icon: Info,
    placeholder: 'Apunte técnico, cifra o contexto...',
  },
  {
    type: 'image',
    label: 'Imagen',
    icon: ImageIcon,
    placeholder: '',
  },
];

function getBlockCollapsedSummary(block: Block): string {
  if (block.block_type === 'image') {
    const img = parseImageBlockContent(block.content);
    return img.caption || img.alt || img.src || 'Imagen sin configurar';
  }
  const clean = block.content.replace(/\s+/g, ' ').trim();
  return clean || 'Bloque vacío';
}

export const BlockEditorList: React.FC<BlockEditorListProps> = ({
  blocks,
  onLocalChangeContent,
  onChangeBlockType,
  onMoveBlock,
  onDeleteBlock,
  onAddBlock,
}) => {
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
    value: string
  ) => {
    const current = parseImageBlockContent(block.content);
    const updated: ImageBlockContent = {
      ...current,
      [field]: value,
    };
    onLocalChangeContent(block.id, JSON.stringify(updated));
  };

  const handleKeyShortcuts = (
    e: React.KeyboardEvent<HTMLElement>,
    block: Block,
    index: number
  ) => {
    if (e.altKey && e.key === 'ArrowUp') {
      e.preventDefault();
      if (index > 0) {
        onMoveBlock(block.id, 'up');
      }
    } else if (e.altKey && e.key === 'ArrowDown') {
      e.preventDefault();
      if (index < blocks.length - 1) {
        onMoveBlock(block.id, 'down');
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onAddBlock('paragraph', block.id);
    }
  };

  return (
    <section className="module !justify-start gap-5 h-full">
      {/* Cabecera con control global para contraer o expandir todos los bloques */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="type-module text-mos-ink">Bloques</h2>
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
                <span>Expandir todos</span>
              </>
            ) : (
              <>
                <ChevronsDownUp className="w-3.5 h-3.5" />
                <span>Contraer todos</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Lista de bloques colapsables */}
      <div className="space-y-3">
        {blocks.map((block, index) => {
          const meta =
            BLOCK_TYPE_META.find((m) => m.type === block.block_type) || BLOCK_TYPE_META[1];
          const isCollapsed = Boolean(collapsedIds[block.id]);
          const imgData =
            block.block_type === 'image' ? parseImageBlockContent(block.content) : null;

          const missingAltOrCredit =
            imgData && (!imgData.alt.trim() || !imgData.credit.trim());

          return (
            <div
              key={block.id}
              onKeyDown={(e) => handleKeyShortcuts(e, block, index)}
              className="rounded-module border border-mos-line bg-mos-paper/45 transition-colors"
            >
              {isCollapsed ? (
                /* Vista contraída: una sola fila limpia con vista previa del texto y cero ruido de controles */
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
                      {meta.label}
                    </span>
                    <span className="text-[13.5px] text-mos-ink/75 truncate">
                      {getBlockCollapsedSummary(block)}
                    </span>
                  </div>
                </button>
              ) : (
                /* Vista extendida: barra compacta de una sola línea + editor del bloque */
                <div className="p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleBlockCollapse(block.id)}
                        title="Contraer bloque"
                        aria-label={`Contraer bloque ${index + 1}`}
                        aria-expanded={true}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-mos-ink/50 hover:text-mos-terracota hover:bg-mos-surface transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      <span className="mos-meta text-mos-terracota shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <label htmlFor={`block-type-${block.id}`} className="sr-only">
                        Tipo de bloque {index + 1}
                      </label>
                      <select
                        id={`block-type-${block.id}`}
                        value={block.block_type}
                        onChange={(e) =>
                          onChangeBlockType(block.id, e.target.value as BlockType)
                        }
                        className="h-9 px-2.5 rounded-lg border border-mos-line bg-mos-surface text-[13px] font-medium text-mos-ink cursor-pointer focus:outline-none focus:border-mos-ink"
                      >
                        {BLOCK_TYPE_META.map((item) => (
                          <option key={item.type} value={item.type}>
                            {item.label}
                          </option>
                        ))}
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

                  {/* Cuerpo editable del bloque */}
                  <div>
                    {block.block_type === 'subheading' ? (
                      <>
                        <label htmlFor={`block-input-${block.id}`} className="sr-only">
                          Subtítulo del bloque {index + 1}
                        </label>
                        <input
                          id={`block-input-${block.id}`}
                          type="text"
                          value={block.content}
                          onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
                          placeholder={meta.placeholder}
                          className="mos-field !bg-mos-surface font-display font-semibold !text-[18px]"
                        />
                      </>
                    ) : block.block_type === 'image' && imgData ? (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label
                            htmlFor={`img-src-${block.id}`}
                            className="block text-[12.5px] font-medium text-mos-ink/70"
                          >
                            URL o Data URI
                          </label>
                          <input
                            id={`img-src-${block.id}`}
                            type="text"
                            value={imgData.src}
                            onChange={(e) => handleImageFieldChange(block, 'src', e.target.value)}
                            placeholder="https://... o data:image/svg+xml;utf8,..."
                            className="mos-field !bg-mos-surface font-mono !text-[12px]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label
                              htmlFor={`img-alt-${block.id}`}
                              className="block text-[12.5px] font-medium text-mos-ink/70"
                            >
                              Descripción (alt)
                            </label>
                            <input
                              id={`img-alt-${block.id}`}
                              type="text"
                              value={imgData.alt}
                              onChange={(e) => handleImageFieldChange(block, 'alt', e.target.value)}
                              placeholder="Texto descriptivo..."
                              className="mos-field !bg-mos-surface"
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor={`img-credit-${block.id}`}
                              className="block text-[12.5px] font-medium text-mos-ink/70"
                            >
                              Crédito
                            </label>
                            <input
                              id={`img-credit-${block.id}`}
                              type="text"
                              value={imgData.credit}
                              onChange={(e) =>
                                handleImageFieldChange(block, 'credit', e.target.value)
                              }
                              placeholder="Autoría / Archivo"
                              className="mos-field !bg-mos-surface"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`img-caption-${block.id}`}
                            className="block text-[12.5px] font-medium text-mos-ink/70"
                          >
                            Epígrafe (opcional)
                          </label>
                          <input
                            id={`img-caption-${block.id}`}
                            type="text"
                            value={imgData.caption || ''}
                            onChange={(e) =>
                              handleImageFieldChange(block, 'caption', e.target.value)
                            }
                            placeholder="Figura 1: Contexto..."
                            className="mos-field !bg-mos-surface"
                          />
                        </div>

                        {missingAltOrCredit && (
                          <div className="rounded-lg border border-mos-line bg-mos-surface px-3 py-2 flex items-center gap-2.5">
                            <span className="state-tessera state-tessera-draft" aria-hidden="true" />
                            <span className="text-[12.5px] text-mos-ink/80">
                              Completa descripción y crédito antes de cerrar la pieza.
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <label htmlFor={`block-textarea-${block.id}`} className="sr-only">
                          Contenido del bloque {index + 1}
                        </label>
                        <textarea
                          id={`block-textarea-${block.id}`}
                          rows={block.block_type === 'paragraph' ? 4 : 3}
                          value={block.content}
                          onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
                          placeholder={meta.placeholder}
                          className={`mos-field !bg-mos-surface resize-y ${
                            block.block_type === 'quote' ? 'type-quote' : ''
                          }`}
                        />
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selector desplegable y discreto para añadir un nuevo bloque */}
      <div className="pt-2">
        {!showAddMenu ? (
          <button
            type="button"
            onClick={() => setShowAddMenu(true)}
            className="w-full py-2.5 px-4 rounded-xl border border-dashed border-mos-ink/25 text-[13.5px] font-medium text-mos-ink/70 hover:text-mos-ink hover:border-mos-ink/50 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Añadir bloque</span>
          </button>
        ) : (
          <div className="rounded-xl border border-mos-line bg-mos-paper/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="mos-meta text-mos-ink/55">ELEGIR TIPO DE BLOQUE</span>
              <button
                type="button"
                onClick={() => setShowAddMenu(false)}
                className="mos-meta text-mos-ink/45 hover:text-mos-ink cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BLOCK_TYPE_META.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      onAddBlock(item.type);
                      setShowAddMenu(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-mos-surface border border-mos-line text-[13px] font-medium text-mos-ink hover:border-mos-terracota transition-colors cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-mos-terracota" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
