import { describe, expect, it } from 'vitest';
import {
  SITE_IMAGE_MAX_BYTES,
  toDisplayUrl,
  validateSiteImageFile,
} from '@/lib/site/imageUpload';

const URL_BASE = 'https://res.cloudinary.com/demo/image/upload/v1/axion/site/foto';

describe('validateSiteImageFile', () => {
  it('menerima gambar biasa', () => {
    expect(validateSiteImageFile({ name: 'a.jpg', type: 'image/jpeg', size: 1024 })).toBeNull();
  });

  it('menerima HEIC tanpa MIME type (Chrome di Mac)', () => {
    expect(validateSiteImageFile({ name: 'IMG_0001.HEIC', type: '', size: 1024 })).toBeNull();
  });

  it('menolak file bukan gambar', () => {
    expect(validateSiteImageFile({ name: 'a.pdf', type: 'application/pdf', size: 1024 })).toMatch(/gambar/);
  });

  it('menolak file di atas 10 MB', () => {
    const size = SITE_IMAGE_MAX_BYTES + 1;
    expect(validateSiteImageFile({ name: 'a.png', type: 'image/png', size })).toMatch(/10 MB/);
  });
});

describe('toDisplayUrl', () => {
  it('format web dibiarkan apa adanya', () => {
    expect(toDisplayUrl(`${URL_BASE}.png`, 'png', 'logo')).toBe(`${URL_BASE}.png`);
    expect(toDisplayUrl(`${URL_BASE}.jpg`, 'JPG', 'photo')).toBe(`${URL_BASE}.jpg`);
  });

  it('HEIC foto dikonversi ke JPG, logo ke PNG (transparansi aman)', () => {
    expect(toDisplayUrl(`${URL_BASE}.heic`, 'heic', 'photo')).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_jpg/v1/axion/site/foto.heic'
    );
    expect(toDisplayUrl(`${URL_BASE}.heic`, 'heic', 'logo')).toContain('/upload/f_png/');
  });
});
