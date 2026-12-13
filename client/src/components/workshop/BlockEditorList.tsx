import React from 'react';
import {
  ArrowDown,
  ArrowUp,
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
    placeholder: 'Subtítulo o corte de sección...',
  },
  {
    type: 'paragraph',
    label: 'Párrafo',
    icon: Pilcrow,
    placeholder:
      'Redacta el bloque... Admite **negrita**, *cursiva*, [enlace](https://...) o listas (- ítem).',
  },
  {
    type: 'quote',
    label: 'Cita',
    icon: Quote,
    placeholder: 'Cita destacada en Fraunces cursiva...',
  },
  {
    type: 'callout',
    label: 'Callout',
    icon: Info,
    placeholder: 'Apunte técnico, cifra clave o recuadro de contexto...',
  },
  {
    type: 'image',
    label: 'Imagen',
    icon: ImageIcon,
    placeholder: '',
  },
];

export const BlockEditorList: React.FC<BlockEditorListProps> = ({
  blocks,
  onLocalChangeContent,
  onChangeBlockType,
  onMoveBlock,
  onDeleteBlock,
  onAddBlock,
}) => {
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-mos-ink">
        <div>
          <h2 className="mos-meta">
            TESELAS SEMÁNTICAS · {String(blocks.length).padStart(2, '0')} BLOQUES
          </h2>
          <p className="text-[12px] text-mos-ink/75 mt-0.5">
            Atajos de taller:{' '}
            <kbd className="font-mono px-1.5 py-0.5 border border-mos-ink rounded-tile-sm">
              Ctrl+Enter
            </kbd>{' '}
            nuevo bloque ·{' '}
            <kbd className="font-mono px-1.5 py-0.5 border border-mos-ink rounded-tile-sm">
              Alt+↑/↓
            </kbd>{' '}
            mover tesela
          </p>
        </div>
      </div>

      {/* Secuencia de bloques con junta de 8px (space-y-2) */}
      <div className="space-y-2">
        {blocks.map((block, index) => {
          const meta =
            BLOCK_TYPE_META.find((m) => m.type === block.block_type) || BLOCK_TYPE_META[1];
          const imgData =
            block.block_type === 'image' ? parseImageBlockContent(block.content) : null;

          const missingAltOrCredit =
            imgData && (!imgData.alt.trim() || !imgData.credit.trim());

          return (
            <div
              key={block.id}
              onKeyDown={(e) => handleKeyShortcuts(e, block, index)}
              className="rounded-tile border-2 border-mos-ink bg-mos-paper overflow-hidden"
            >
              {/* Barra superior de la tesela */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b-2 border-mos-ink bg-mos-piedra/55">
                <div className="flex items-center gap-2.5">
                  <span className="mos-meta text-mos-terracota">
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
                    className="min-h-[44px] px-3 rounded-full border-2 border-mos-ink bg-mos-paper font-mono text-[12px] uppercase tracking-wider font-medium text-mos-ink cursor-pointer"
                  >
                    {BLOCK_TYPE_META.map((item) => (
                      <option key={item.type} value={item.type}>
                        {item.label.toUpperCase()} · {item.type.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveBlock(block.id, 'up')}
                    title="Subir bloque (Alt+↑)"
                    aria-label="Subir bloque"
                    className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-ink hover:text-mos-paper disabled:opacity-25 inline-flex items-center justify-center transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => onMoveBlock(block.id, 'down')}
                    title="Bajar bloque (Alt+↓)"
                    aria-label="Bajar bloque"
                    className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-ink hover:text-mos-paper disabled:opacity-25 inline-flex items-center justify-center transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddBlock('paragraph', block.id)}
                    title="Insertar bloque debajo (Ctrl+Enter)"
                    aria-label="Insertar bloque debajo"
                    className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-ink hover:text-mos-paper inline-flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBlock(block.id)}
                    title="Retirar bloque"
                    aria-label="Retirar bloque"
                    className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-terracota hover:border-mos-terracota hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Cuerpo editable */}
              <div className="p-4">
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
                      className="w-full min-h-[44px] font-display font-black text-[22px] leading-tight text-mos-ink bg-transparent placeholder:text-mos-ink/50"
                    />
                  </>
                ) : block.block_type === 'image' && imgData ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor={`img-src-${block.id}`}
                        className="block text-[13px] font-semibold mb-1"
                      >
                        Fuente de imagen (URL o Data URI)
                      </label>
                      <input
                        id={`img-src-${block.id}`}
                        type="text"
                        value={imgData.src}
                        onChange={(e) => handleImageFieldChange(block, 'src', e.target.value)}
                        placeholder="https://... o data:image/svg+xml;utf8,..."
                        className="mos-input-on-paper font-mono !text-[13px]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`img-alt-${block.id}`}
                          className="block text-[13px] font-semibold mb-1"
                        >
                          Texto descriptivo (alt)
                        </label>
                        <input
                          id={`img-alt-${block.id}`}
                          type="text"
                          value={imgData.alt}
                          onChange={(e) => handleImageFieldChange(block, 'alt', e.target.value)}
                          placeholder="Descripción editorial de la figura..."
                          className="mos-input-on-paper"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`img-credit-${block.id}`}
                          className="block text-[13px] font-semibold mb-1"
                        >
                          Crédito editorial
                        </label>
                        <input
                          id={`img-credit-${block.id}`}
                          type="text"
                          value={imgData.credit}
                          onChange={(e) =>
                            handleImageFieldChange(block, 'credit', e.target.value)
                          }
                          placeholder="Autoría / Archivo / Taller"
                          className="mos-input-on-paper"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`img-caption-${block.id}`}
                        className="block text-[13px] font-semibold mb-1"
                      >
                        Pie de figura (epígrafe)
                      </label>
                      <input
                        id={`img-caption-${block.id}`}
                        type="text"
                        value={imgData.caption || ''}
                        onChange={(e) =>
                          handleImageFieldChange(block, 'caption', e.target.value)
                        }
                        placeholder="Figura 1: Lectura contextual..."
                        className="mos-input-on-paper"
                      />
                    </div>

                    {missingAltOrCredit && (
                      <div className="rounded-tile bg-mos-ambar text-mos-ink p-3 flex items-center gap-3">
                        <span className="mos-meta px-2 py-1 rounded-tile-sm border border-mos-ink shrink-0">
                          AVISO
                        </span>
                        <span className="text-[13px] font-medium">
                          Falta texto alternativo o crédito editorial obligatorio para salida.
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
                      className={`w-full bg-transparent text-mos-ink placeholder:text-mos-ink/55 resize-y ${
                        block.block_type === 'quote'
                          ? 'font-display italic font-medium text-[17px] leading-[1.4] border-l-4 border-mos-terracota pl-3.5'
                          : block.block_type === 'callout'
                            ? 'font-ui text-[14.5px] leading-relaxed bg-mos-piedra/50 rounded-tile p-3'
                            : 'font-ui text-[15px] leading-relaxed'
                      }`}
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Paleta de inserción de nuevas teselas semánticas */}
      <div className="pt-3 space-y-2">
        <span className="mos-meta block">AÑADIR TESELA AL CUERPO</span>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPE_META.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onAddBlock(item.type)}
                className="mos-pill-btn mos-pill-paper !px-4"
              >
                <Icon className="w-4 h-4" />
                <span>+ {item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
