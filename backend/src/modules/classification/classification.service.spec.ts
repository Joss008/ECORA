import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClassificationService } from './classification.service';
import type { PrismaService } from '../../prisma/prisma.service';
import type { VisionClassifierPort } from './ports/vision-classifier.port';
import type { StoragePort } from './ports/storage.port';

describe('ClassificationService', () => {
  const validJpegBuffer = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  ]);

  const createSut = () => {
    const mockPrisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ id: 'user-1' }),
      },
      classification: {
        create: jest.fn().mockImplementation(async ({ data }) => ({
          id: '11111111-2222-3333-4444-555555555555',
          ...data,
          createdAt: new Date('2026-12-11T23:55:00.000Z'),
        })),
      },
    } as unknown as PrismaService;

    const mockConfig = {
      get: jest.fn().mockReturnValue(5 * 1024 * 1024),
    } as unknown as ConfigService;

    const mockVision: VisionClassifierPort = {
      getMetadata: () => ({
        mode: 'live',
        providerName: 'openrouter',
        modelName: 'google/gemini-2.5-flash',
        supportsNumericConfidence: false,
      }),
      classifyImage: jest.fn().mockResolvedValue({
        rawOutput: JSON.stringify({
          identifiedObject: 'Frasco de mermelada',
          material: 'Vidrio sódico-cálcico',
          category: 'glass',
          certaintyLevel: 'high',
          recyclable: true,
          requiresSpecialHandling: false,
          disposalInstructions: [
            'Retirar tapa metálica',
            'Depositar en contenedor de vidrio',
          ],
          reuseSuggestions: ['Almacenar legumbres secas'],
          environmentalContext: 'El vidrio es 100% reciclable sin pérdida de calidad.',
          warnings: [],
        }),
        isDemo: false,
        providerName: 'openrouter',
        modelName: 'google/gemini-2.5-flash',
        latencyMs: 1420,
      }),
    };

    const mockStorage: StoragePort = {
      saveValidatedImage: jest.fn().mockResolvedValue({
        imageUrl: '/uploads/mock-uuid.jpg',
        sha256: 'abc123sha256',
        sizeBytes: validJpegBuffer.length,
      }),
    };

    const service = new ClassificationService(
      mockPrisma,
      mockConfig,
      mockVision,
      mockStorage,
    );

    return { service, mockPrisma, mockVision, mockStorage };
  };

  it('rejects spoofed non-image buffers even if filename ends in .jpg', async () => {
    const { service } = createSut();
    const fakeFile = {
      originalname: 'spoof.jpg',
      mimetype: 'image/jpeg',
      size: 40,
      buffer: Buffer.from('<?php system($_GET["cmd"]); ?>'),
    } as Express.Multer.File;

    await expect(
      service.classifyUploadedImage({
        userId: 'user-1',
        file: fakeFile,
        locale: 'es',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('validates magic bytes, normalizes AI output, stores image, and persists Classification', async () => {
    const { service, mockStorage, mockPrisma } = createSut();
    const validFile = {
      originalname: 'jar.jpg',
      mimetype: 'image/jpeg',
      size: validJpegBuffer.length,
      buffer: validJpegBuffer,
    } as Express.Multer.File;

    const dto = await service.classifyUploadedImage({
      userId: 'user-1',
      file: validFile,
      locale: 'es',
    });

    expect(mockStorage.saveValidatedImage).toHaveBeenCalledWith({
      buffer: validJpegBuffer,
      extension: 'jpg',
    });
    expect(mockPrisma.classification.create).toHaveBeenCalledTimes(1);
    expect(dto.category).toBe('glass');
    expect(dto.identifiedObject).toBe('Frasco de mermelada');
    expect(dto.analysisStatus).toBe('completed');
    expect(dto.isDemo).toBe(false);
  });
});
