import rawDimensions from './image-dimensions.json';

export interface MediaDimensions {
  width: number;
  height: number;
}

const DIMENSIONS_MAP: Record<string, MediaDimensions> = rawDimensions;
const DEFAULT_DIMENSIONS: MediaDimensions = { width: 400, height: 150 };

/**
 * Resolve precomputed pixel dimensions for a local image or video asset
 * so every rendered media element carries explicit width/height attributes.
 */
export function getMediaDimensions(assetPath: string): MediaDimensions {
  return DIMENSIONS_MAP[assetPath] ?? DEFAULT_DIMENSIONS;
}
