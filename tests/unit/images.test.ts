import { describe, expect, it } from 'vitest';
import { selectWidths, toImageKey } from '../../scripts/images/library';
import { resolveImage } from '../../src/utils/images';

describe('image pipeline', () => {
  it('never upscales and keeps the native width of small photographs', () => {
    expect(selectWidths(600, false)).toEqual([320, 480, 600]);
    expect(selectWidths(1100, false)).toEqual([320, 480, 640, 960, 1100]);
    expect(selectWidths(1280, false)).toEqual([320, 480, 640, 960, 1280]);
    expect(selectWidths(5000, false)).toEqual([320, 480, 640, 960, 1280, 1920]);
    expect(selectWidths(5000, true)).toEqual([320, 480, 640, 960, 1280, 1920, 2560]);
  });

  it('derives clean URLs from camera file names', () => {
    expect(toImageKey('projects/my-house/2020 Westridge Pt. II_001.JPG')).toBe(
      'projects/my-house/2020-westridge-pt-ii-001',
    );
    expect(toImageKey('company/José Peña.png')).toBe('company/jose-pena');
  });
});

describe('resolveImage', () => {
  const entry = {
    width: 1500,
    height: 1000,
    widths: [640, 960, 1280, 1500],
    fingerprint: 'x',
  };

  it('builds a srcset from the available widths', () => {
    const image = resolveImage('a/b', { images: { 'a/b': entry } });
    expect(image.src).toBe('/images/a/b-1280.webp');
    expect(image.srcset.split(', ')).toHaveLength(4);
    expect(image).toMatchObject({ width: 1500, height: 1000 });
    expect(image.full).toEqual({ src: '/images/a/b-1500.webp', width: 1500, height: 1000 });
  });

  it('leaves out files a small tile never needs', () => {
    const { srcset, full } = resolveImage('a/b', { maxWidth: 960, images: { 'a/b': entry } });
    expect(srcset).toBe('/images/a/b-640.webp 640w, /images/a/b-960.webp 960w');
    expect(full.width).toBe(1500);
  });

  it('serves the original of an exact copy', () => {
    const image = resolveImage('copy', { images: { copy: { ...entry, duplicateOf: 'a/b' } } });
    expect(image.srcset).not.toContain('copy');
  });

  it('fails the build for an unknown photograph', () => {
    expect(() => resolveImage('nope', { images: {} })).toThrow(/images:optimize/);
  });
});
