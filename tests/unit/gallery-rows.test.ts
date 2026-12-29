import { describe, expect, it } from 'vitest';
import { fillRows } from '../../src/utils/gallery-rows';

const photo = (id: number, shape: 'standard' | 'tall' | 'wide') => ({ id, shape });

describe('fillRows', () => {
  it('moves the next photograph of the same shape up beside its partner', () => {
    const rows = fillRows([photo(1, 'tall'), photo(2, 'wide'), photo(3, 'tall')]);
    expect(rows.map(({ id }) => id)).toEqual([1, 3, 2]);
  });

  it('gives a photograph without a partner the full width', () => {
    expect(fillRows([photo(1, 'standard'), photo(2, 'tall')])).toEqual([
      photo(1, 'wide'),
      photo(2, 'wide'),
    ]);
  });
});
