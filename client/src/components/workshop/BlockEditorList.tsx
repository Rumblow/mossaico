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
import { MagneticPillButton } from '../layout/MossaicoBrand';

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
    <section className="module !justify-start gap-6 h-full">
      <div className="space-y-2 pb-4 border-b border-mos-line">
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/75">
            02 · COMPOSICIÓN ({String(blocks.length).padStart(2, '0')} BLOQUES)
          </span>
        </div>
        <h2 className="type-module text-mos-ink">Teselas semánticas</h2>
        <p className="text-[14px] leading-[24px] text-mos-ink/75">
          Atajos: <code className="font-mono text-[12px]">Ctrl+Enter</code> nuevo bloque ·{' '}
          <code className="font-mono text-[12px]">Alt+↑/↓</code> reordenar.
        </p>
      </div>

      {/* Lista de bloques con junta de 16 px */}
      <div className="space-y-4">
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
              className="rounded-module border border-mos-line bg-mos-paper/50 p-4 space-y-4"
            >
              {/* Barra superior de control del bloque */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-mos-line">
                <div className="flex items-center gap-2">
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
                    className="mos-field !w-auto !py-0 font-mono !text-[12px] uppercase tracking-wider"
                  >
                    {BLOCK_TYPE_META.map((item) => (
                      <option key={item.type} value={item.type}>
                        {item.label.toUpperCase()} · {item.type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveBlock(block.id, 'up')}
                    title="Subir bloque (Alt+↑)"
                    aria-label="Subir bloque"
                    className="mos-icon-btn"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => onMoveBlock(block.id, 'down')}
                    title="Bajar bloque (Alt+↓)"
                    aria-label="Bajar bloque"
                    className="mos-icon-btn"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddBlock('paragraph', block.id)}
                    title="Insertar bloque debajo (Ctrl+Enter)"
                    aria-label="Insertar bloque debajo"
                    className="mos-icon-btn"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBlock(block.id)}
                    title="Retirar bloque"
                    aria-label="Retirar bloque"
                    className="mos-icon-btn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Cuerpo editable */}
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
                      className="mos-field type-module"
                    />
                  </>
                ) : block.block_type === 'image' && imgData ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label
                        htmlFor={`img-src-${block.id}`}
                        className="block text-[14px] leading-[24px] font-semibold"
                      >
                        Fuente de imagen (URL o Data URI)
                      </label>
                      <input
                        id={`img-src-${block.id}`}
                        type="text"
                        value={imgData.src}
                        onChange={(e) => handleImageFieldChange(block, 'src', e.target.value)}
                        placeholder="https://... o data:image/svg+xml;utf8,..."
                        className="mos-field font-mono !text-[12px]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label
                          htmlFor={`img-alt-${block.id}`}
                          className="block text-[14px] leading-[24px] font-semibold"
                        >
                          Texto descriptivo (alt)
                        </label>
                        <input
                          id={`img-alt-${block.id}`}
                          type="text"
                          value={imgData.alt}
                          onChange={(e) => handleImageFieldChange(block, 'alt', e.target.value)}
                          placeholder="Descripción accesible..."
                          className="mos-field"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor={`img-credit-${block.id}`}
                          className="block text-[14px] leading-[24px] font-semibold"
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
                          placeholder="Autoría / Archivo"
                          className="mos-field"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`img-caption-${block.id}`}
                        className="block text-[14px] leading-[24px] font-semibold"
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
                        className="mos-field"
                      />
                    </div>

                    {/* Aviso informativo N2: superficie neutra con tesela ámbar de 16 px y texto tinta */}
                    {missingAltOrCredit && (
                      <div className="rounded-tile border border-mos-line bg-mos-surface p-4 flex items-center gap-4">
                        <span className="state-tessera state-tessera-draft" aria-hidden="true" />
                        <span className="text-[14px] leading-[24px] text-mos-ink">
                          Falta texto descriptivo (<code className="font-mono text-[12px]">alt</code>) o crédito editorial obligatorio.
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
                      className={`mos-field resize-y ${
                        block.block_type === 'quote' ? 'type-quote' : ''
                      }`}
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Paleta de inserción de bloques (píldoras secundarias magnéticas) */}
      <div className="pt-4 border-t border-mos-line space-y-2">
        <span className="mos-meta block text-mos-ink/75">AÑADIR TESELA SEMÁNTICA</span>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPE_META.map((item) => {
            const Icon = item.icon;
            return (
              <MagneticPillButton
                key={item.type}
                type="button"
                variant="secondary"
                onClick={() => onAddBlock(item.type)}
              >
                <Icon className="w-4 h-4" />
                <span>+ {item.label}</span>
              </MagneticPillButton>
            );
          })}
        </div>
      </div>
    </section>
  );
};
