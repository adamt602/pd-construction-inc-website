/** One processed photograph, as recorded by `npm run images:optimize`. */
export interface ImageManifestEntry {
  /** Dimensions of the original, used to reserve space and prevent layout shift. */
  width: number;
  height: number;
  /** Widths available on disk, ascending. */
  widths: number[];
  /** Blurred preview as a data URL. */
  placeholder: string;
  /** Key whose files are served instead, when this photograph is an exact copy. */
  duplicateOf?: string;
  /** Fingerprint of the source and settings; lets unchanged photographs be skipped. */
  fingerprint: string;
}

/** Keyed by path below the originals folder, without extension. */
export type ImageManifest = Record<string, ImageManifestEntry>;
