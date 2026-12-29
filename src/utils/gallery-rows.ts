interface Shaped {
  shape: 'standard' | 'tall' | 'wide';
}

/**
 * Orders photographs so a two-column grid has no holes: each half-width one is followed by a
 * partner of the same shape, and one left without a partner takes the full width.
 */
export function fillRows<Photo extends Shaped>(photos: readonly Photo[]): Photo[] {
  const remaining = [...photos];
  const rows: Photo[] = [];
  while (remaining.length > 0) {
    const photo = remaining.shift()!;
    const partner =
      photo.shape === 'wide' ? -1 : remaining.findIndex(({ shape }) => shape === photo.shape);
    if (partner >= 0) rows.push(photo, ...remaining.splice(partner, 1));
    else rows.push({ ...photo, shape: 'wide' });
  }
  return rows;
}
