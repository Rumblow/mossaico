import React from 'react';
import {
  AlertCircle,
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
    placeholder: 'Subtítulo o sección temática...',
  },
  {
    type: 'paragraph',
    label: 'Párrafo',
    icon: Pilcrow,
    placeholder: 'Redacta el párrafo... Soporta **negrita**, *cursiva*, [enlace](https://...) o listas (- ítem).',
  },
  {
    type: 'quote',
    label: 'Cita',
    icon: Quote,
    placeholder: 'Cita destacada o testimonio editorial...',
  },
  {
    type: 'callout',
    label: 'Callout',
    icon: Info,
    placeholder: 'Nota analítica, recuadro metodológico o dato clave...',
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
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Composición Semántica ({blocks.length} bloques)
          </h2>
          <p className="text-[11px] text-slate-400">
            Atajos: <kbd className="px-1 py-0.5 bg-slate-100 rounded border">Ctrl+Enter</kbd> nuevo bloque •{' '}
            <kbd className="px-1 py-0.5 bg-slate-100 rounded border">Alt+↑/↓</kbd> reordenar
          </p>
        </div>
      </div>

      <div className="space-y-3">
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
              className="group rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all"
            >
              {/* Barra superior de control del bloque */}
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-100 bg-slate-50/70 rounded-t-xl">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    #{String(index + 1).padStart(2, '0')}
                  </span>
                  <select
                    aria-label="Tipo de bloque semántico"
                    value={block.block_type}
                    onChange={(e) =>
                      onChangeBlockType(block.id, e.target.value as BlockType)
                    }
                    className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    {BLOCK_TYPE_META.map((item) => (
                      <option key={item.type} value={item.type}>
                        {item.label} ({item.type})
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
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 disabled:opacity-25"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => onMoveBlock(block.id, 'down')}
                    title="Bajar bloque (Alt+↓)"
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 disabled:opacity-25"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddBlock('paragraph', block.id)}
                    title="Insertar párrafo debajo (Ctrl+Enter)"
                    className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200/60"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBlock(block.id)}
                    title="Eliminar bloque"
                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Cuerpo editable del bloque */}
              <div className="p-3">
                {block.block_type === 'subheading' ? (
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
                    placeholder={meta.placeholder}
                    className="w-full text-base font-sans font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                ) : block.block_type === 'image' && imgData ? (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-0.5">
                        URL o Data URI de imagen (src) *
                      </label>
                      <input
                        type="text"
                        value={imgData.src}
                        onChange={(e) => handleImageFieldChange(block, 'src', e.target.value)}
                        placeholder="https://ejemplo.org/figura.png o data:image/svg+xml;utf8,..."
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs font-mono focus:outline-none focus:border-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-0.5">
                          Texto alternativo descriptivo (alt) *
                        </label>
                        <input
                          type="text"
                          value={imgData.alt}
                          onChange={(e) => handleImageFieldChange(block, 'alt', e.target.value)}
                          placeholder="Descripción accesible de la imagen..."
                          className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-0.5">
                          Crédito editorial (credit) *
                        </label>
                        <input
                          type="text"
                          value={imgData.credit}
                          onChange={(e) =>
                            handleImageFieldChange(block, 'credit', e.target.value)
                          }
                          placeholder="Autor / Archivo / Redacción"
                          className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-0.5">
                        Pie de foto / Epígrafe (caption)
                      </label>
                      <input
                        type="text"
                        value={imgData.caption || ''}
                        onChange={(e) =>
                          handleImageFieldChange(block, 'caption', e.target.value)
                        }
                        placeholder="Figura 1: Contexto o explicación editorial..."
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                      />
                    </div>

                    {missingAltOrCredit && (
                      <div className="flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Norma editorial (RF-09): completa el texto descriptivo (alt) y el crédito antes de marcar el artículo como listo.
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <textarea
                    rows={block.block_type === 'paragraph' ? 4 : 3}
                    value={block.content}
                    onChange={(e) => onLocalChangeContent(block.id, e.target.value)}
                    placeholder={meta.placeholder}
                    className={`w-full text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none resize-y ${
                      block.block_type === 'quote'
                        ? 'font-serif italic border-l-2 border-slate-300 pl-3'
                        : block.block_type === 'callout'
                          ? 'font-sans bg-slate-50 rounded p-2'
                          : 'font-serif'
                    }`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Paleta rápida para insertar bloques semánticos al final */}
      <div className="pt-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Añadir bloque semántico
        </div>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPE_META.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onAddBlock(item.type)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-slate-900 hover:text-slate-900 shadow-sm transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>+ {item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
