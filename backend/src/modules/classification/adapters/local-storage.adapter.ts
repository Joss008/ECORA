import { Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SavedImageInfo, StoragePort } from '../ports/storage.port';

@Injectable()
export class LocalStorageAdapter implements StoragePort {
  private readonly uploadsDir = join(process.cwd(), 'uploads');

  async saveValidatedImage(params: {
    buffer: Buffer;
    extension: 'jpg' | 'png' | 'webp';
  }): Promise<SavedImageInfo> {
    await mkdir(this.uploadsDir, { recursive: true });

    const sha256 = createHash('sha256').update(params.buffer).digest('hex');
    const fileName = `${randomUUID()}.${params.extension}`;
    const fullPath = join(this.uploadsDir, fileName);

    await writeFile(fullPath, params.buffer);

    return {
      imageUrl: `/uploads/${fileName}`,
      sha256,
      sizeBytes: params.buffer.length,
    };
  }
}
