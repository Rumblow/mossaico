import React, { useRef, useState } from 'react';
import { ImagePlus, Link2, RefreshCw, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { isSafeEditorialUrl } from '../../renderer/blockRenderer';
import { processDeviceImageToDataUri } from '../../utils/imageUpload';

export interface EditorialImageInputProps {
  src: string;
  onChangeSrc: (nextSrc: string) => void;
  compact?: boolean;
  urlPlaceholder?: string;
}

/**
 * Selector editorial de imagen:
 * Permite subir archivos desde el dispositivo (clic o arrastrar y soltar),
 * muestra miniatura persistida sin saturar el campo con texto base64,
 * y conserva la opción de pegar una URL externa.
 */
export const EditorialImageInput: React.FC<EditorialImageInputProps> = ({
  src,
  onChangeSrc,
  compact = false,
  urlPlaceholder,
}) => {
  const { t } = useI18n();
  const mu = t.workshop.mediaUpload;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDataUri = src.trim().startsWith('data:image/');
  const hasValidPreview = isSafeEditorialUrl(src);

  const [showUrlField, setShowUrlField] = useState<boolean>(() =>
    Boolean(src.trim() && !isDataUri)
  );
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    setProcessing(true);
    try {
      const dataUri = await processDeviceImageToDataUri(file);
      onChangeSrc(dataUri);
      setShowUrlField(false);
    } catch {
      setErrorMsg(mu.invalidFile);
    } finally {
      setProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {hasValidPreview ? (
        /* Vista con miniatura cargada y acciones rápidas */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border p-2.5 bg-mos-surface flex items-center justify-between gap-3 transition-colors ${
            dragActive ? 'border-mos-terracota bg-mos-paper/70' : 'border-mos-line'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={src}
              alt=""
              className={`${
                compact ? 'w-11 h-11' : 'w-14 h-14'
              } rounded-lg object-cover border border-mos-line shrink-0 bg-mos-paper`}
            />
            <div className="min-w-0">
              <span className="text-[13px] font-medium text-mos-ink block truncate">
                {isDataUri ? mu.savedFromDevice : src}
              </span>
              {!compact && (
                <span className="mos-meta text-mos-ink/45 !text-[10.5px] block">
                  {processing ? mu.processing : isDataUri ? 'LOCAL · PERSISTENTE' : 'URL'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={mu.replace}
              className="px-2.5 h-8 rounded-lg border border-mos-line bg-mos-paper/60 hover:border-mos-ink/40 text-[12.5px] font-medium text-mos-ink inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{mu.replace}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChangeSrc('');
                setShowUrlField(false);
              }}
              title={mu.remove}
              aria-label={mu.remove}
              className="mos-icon-btn !w-8 !h-8"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Zona limpia para subir desde el dispositivo o arrastrar */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed transition-colors ${
            dragActive
              ? 'border-mos-terracota bg-mos-paper'
              : 'border-mos-ink/25 bg-mos-surface hover:border-mos-ink/45'
          } ${compact ? 'p-2.5' : 'p-3.5'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-mos-ink hover:text-mos-terracota cursor-pointer transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-mos-terracota shrink-0" />
              <span>{processing ? mu.processing : mu.uploadFromDevice}</span>
              {!compact && (
                <span className="text-[12.5px] font-normal text-mos-ink/50 hidden sm:inline">
                  {mu.dropHint}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowUrlField((v) => !v)}
              className="inline-flex items-center gap-1 mos-meta text-mos-ink/50 hover:text-mos-terracota cursor-pointer !text-[10.5px]"
            >
              <Link2 className="w-3 h-3" />
              <span>{showUrlField ? mu.hideUrl : mu.orPasteUrl}</span>
            </button>
          </div>
        </div>
      )}

      {showUrlField && (
        <input
          type="text"
          value={isDataUri ? '' : src}
          onChange={(e) => onChangeSrc(e.target.value)}
          placeholder={urlPlaceholder || t.workshop.blockPlaceholders.imageUrl}
          className="mos-field !bg-mos-surface font-mono !text-[12px] !min-h-[40px] !py-1.5"
        />
      )}

      {errorMsg && (
        <p className="text-[12px] text-mos-terracota">{errorMsg}</p>
      )}
    </div>
  );
};
