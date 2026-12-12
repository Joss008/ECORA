import { detectImageMagicBytes } from './magic-bytes.util';

describe('detectImageMagicBytes', () => {
  it('recognizes genuine JPEG headers', () => {
    const buf = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    expect(detectImageMagicBytes(buf)).toEqual({
      valid: true,
      detectedMime: 'image/jpeg',
      extension: 'jpg',
    });
  });

  it('recognizes genuine PNG headers', () => {
    const buf = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    expect(detectImageMagicBytes(buf)).toEqual({
      valid: true,
      detectedMime: 'image/png',
      extension: 'png',
    });
  });

  it('recognizes genuine WebP RIFF headers', () => {
    const buf = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    expect(detectImageMagicBytes(buf)).toEqual({
      valid: true,
      detectedMime: 'image/webp',
      extension: 'webp',
    });
  });

  it('rejects spoofed text/HTML or executable payloads', () => {
    const htmlBuf = Buffer.from('<html><script>alert(1)</script></html>');
    expect(detectImageMagicBytes(htmlBuf)).toEqual({ valid: false });
  });
});
