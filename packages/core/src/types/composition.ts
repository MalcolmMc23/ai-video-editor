/** Core composition data model — the single source of truth for the video editor. */

export interface Composition {
  fps: number;
  width: number;
  height: number;
  durationFrames: number;
  tracks: Track[];
}

export interface Track {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'text';
  clips: Clip[];
}

export interface Clip {
  id: string;
  assetId: string;
  startFrame: number;
  durationFrames: number;
  /** Frames trimmed from the beginning of the source asset */
  trimStartFrame: number;
  /** Frames trimmed from the end of the source asset */
  trimEndFrame: number;
  speed: number;
  volume: number;
  opacity: number;
}

export interface MediaAsset {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'image';
  url: string;
  durationMs: number;
  width: number;
  height: number;
}

/** Default composition for new projects */
export function createDefaultComposition(): Composition {
  return {
    fps: 30,
    width: 1920,
    height: 1080,
    durationFrames: 1800, // 60s at 30fps
    tracks: [
      { id: 'track-video', name: 'Video', type: 'video', clips: [] },
      { id: 'track-audio', name: 'Audio', type: 'audio', clips: [] },
    ],
  };
}

/** Create a clip with sensible defaults */
export function createClip(
  partial: Pick<Clip, 'id' | 'assetId' | 'startFrame' | 'durationFrames'> &
    Partial<Clip>,
): Clip {
  return {
    trimStartFrame: 0,
    trimEndFrame: 0,
    speed: 1,
    volume: 1,
    opacity: 1,
    ...partial,
  };
}
