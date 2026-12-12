export const STORAGE_PORT = Symbol('STORAGE_PORT');

export interface SavedImageInfo {
  imageUrl: string;
  sha256: string;
  sizeBytes: number;
}

export interface StoragePort {
  saveValidatedImage(params: {
    buffer: Buffer;
    extension: 'jpg' | 'png' | 'webp';
  }): Promise<SavedImageInfo>;
}
