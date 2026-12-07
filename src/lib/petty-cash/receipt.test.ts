import { describe, expect, it } from 'vitest';

import { receiptPreviewKind, validateReceiptFile } from './receipt';

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);

describe('validateReceiptFile', () => {
  it('accepts PDFs and photos, whatever the case of the extension', () => {
    for (const name of ['a.pdf', 'b.JPG', 'c.jpeg', 'd.png', 'e.webp', 'f.HEIC', 'g.heif']) {
      expect(validateReceiptFile(file(name))).toBeNull();
    }
  });

  it('rejects other types, empty files and files over 10 MB', () => {
    expect(validateReceiptFile(file('sheet.xlsx'))).toMatch(/PDF or a photo/);
    expect(validateReceiptFile(file('page.html'))).toMatch(/PDF or a photo/);
    expect(validateReceiptFile(file('a.pdf', 0))).toMatch(/empty/);
    expect(validateReceiptFile(file('a.pdf', 10 * 1024 * 1024 + 1))).toMatch(/too large/);
  });
});

describe('receiptPreviewKind', () => {
  it('previews PDFs and browser-friendly images only', () => {
    expect(receiptPreviewKind('application/pdf')).toBe('pdf');
    expect(receiptPreviewKind('image/png')).toBe('image');
    expect(receiptPreviewKind('image/heic')).toBeNull();
    expect(receiptPreviewKind(null)).toBeNull();
  });
});
