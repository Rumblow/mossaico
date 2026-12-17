/**
 * Procesa una imagen seleccionada desde el dispositivo del usuario y la convierte
 * en un Data URI optimizado (WebP/JPEG/PNG/SVG) listo para persistirse en SQLite
 * y exportarse offline dentro de HTML5/JSON sin dependencias externas.
 */

const MAX_DIMENSION_PX = 1920;
const OUTPUT_QUALITY = 0.86;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No fue posible leer el archivo de imagen.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo desde el dispositivo.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Formato de imagen no soportado por el navegador.'));
    img.src = src;
  });
}

export async function processDeviceImageToDataUri(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Invalid image file');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Conservar SVG y GIF animados intactos sin pasar por canvas
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return rawDataUrl;
  }

  // Si ya es pequeña (< 350 KB), usarla tal cual o comprimir solo si excede dimensiones
  const img = await loadImageElement(rawDataUrl);
  const { naturalWidth: w, naturalHeight: h } = img;

  if (file.size <= 350 * 1024 && w <= MAX_DIMENSION_PX && h <= MAX_DIMENSION_PX) {
    return rawDataUrl;
  }

  const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(w, h));
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preferir WebP (soporta transparencia y compresión óptima); fallback a JPEG/PNG
  const webpUrl = canvas.toDataURL('image/webp', OUTPUT_QUALITY);
  if (webpUrl.startsWith('data:image/webp')) {
    return webpUrl;
  }

  const fallbackMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return canvas.toDataURL(fallbackMime, OUTPUT_QUALITY);
}
