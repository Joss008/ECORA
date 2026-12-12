import { describe, it, expect } from 'vitest';
import { validateImageFile, formatBytes } from './imageValidation';

describe('validateImageFile', () => {
  it('accepts valid JPEG, PNG, and WebP files within size limit', () => {
    expect(
      validateImageFile({
        name: 'bottle.jpg',
        type: 'image/jpeg',
        size: 1024 * 500,
      }),
    ).toEqual({ valid: true });

    expect(
      validateImageFile({
        name: 'can.webp',
        type: 'image/webp',
        size: 1024 * 800,
      }),
    ).toEqual({ valid: true });
  });

  it('rejects unsupported MIME types such as PDF or SVG', () => {
    const res = validateImageFile({
      name: 'doc.pdf',
      type: 'application/pdf',
      size: 2048,
    });
    expect(res.valid).toBe(false);
    expect(res.error).toContain('JPG, PNG o WebP');
  });

  it('rejects empty files and files exceeding maxBytes', () => {
    expect(
      validateImageFile({ name: 'empty.png', type: 'image/png', size: 0 })
        .valid,
    ).toBe(false);

    const tooBig = validateImageFile(
      { name: 'huge.jpg', type: 'image/jpeg', size: 6 * 1024 * 1024 },
      5 * 1024 * 1024,
    );
    expect(tooBig.valid).toBe(false);
    expect(tooBig.error).toContain('5 MB');
  });

  it('formats byte sizes cleanly', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(2.5 * 1024 * 1024)).toBe('2.50 MB');
  });
});
