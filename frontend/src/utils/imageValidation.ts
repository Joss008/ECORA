export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(
  file: Pick<File, 'type' | 'size' | 'name'>,
  maxBytes: number = DEFAULT_MAX_IMAGE_BYTES,
): ImageValidationResult {
  if (
    !ALLOWED_IMAGE_MIMES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIMES)[number],
    )
  ) {
    return {
      valid: false,
      error:
        'Error de imagen: formato no compatible. Prueba con una foto en JPG, PNG o WebP.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error:
        'Error de imagen: el archivo parece estar vacío. Prueba con otra fotografía.',
    };
  }

  if (file.size > maxBytes) {
    const limitMb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `La imagen es demasiado pesada (máximo ${limitMb} MB). Prueba con una fotografía más ligera.`,
    };
  }

  return { valid: true };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Downscales very high-resolution smartphone photos (e.g. 4000x3000)
 * to a maximum of 1280px on the longest edge to speed up upload and
 * multimodal vision latency without degrading material legibility.
 */
export async function optimizeImageForUpload(
  file: File,
  maxDimension = 1024,
): Promise<File> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const { width, height } = img;
      const needsResize = width > maxDimension || height > maxDimension;
      const needsCompression = file.size > 400 * 1024;

      if (!needsResize && !needsCompression) {
        resolve(file);
        return;
      }

      const scale = needsResize
        ? maxDimension / Math.max(width, height)
        : 1;
      const targetWidth = Math.round(width * scale);
      const targetHeight = Math.round(height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      // Fill white background before JPEG encoding so transparent PNGs render cleanly
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(
            new File([blob], `${baseName}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            }),
          );
        },
        'image/jpeg',
        0.84,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
