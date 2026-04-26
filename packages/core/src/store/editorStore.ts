import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Clip, Composition, MediaAsset } from '../types/composition';
import { createDefaultComposition } from '../types/composition';

// ─── State Shape ──────────────────────────────────────────────────

export interface EditorState {
  // Composition
  composition: Composition;
  assets: Record<string, MediaAsset>;

  // Playback
  currentFrame: number;
  isPlaying: boolean;
  isMuted: boolean;
  looping: boolean;

  // UI
  selectedClipIds: string[];
  zoomLevel: number;

  // Undo/redo
  undoStack: Composition[];
  redoStack: Composition[];
}

export interface EditorActions {
  // Composition mutations (all push undo)
  addClip: (trackId: string, clip: Clip) => void;
  removeClip: (trackId: string, clipId: string) => void;
  moveClip: (trackId: string, clipId: string, newStartFrame: number) => void;
  moveClipToTrack: (
    fromTrackId: string,
    toTrackId: string,
    clipId: string,
    newStartFrame: number,
  ) => void;
  trimClip: (
    trackId: string,
    clipId: string,
    newStartFrame: number,
    newDurationFrames: number,
  ) => void;
  splitClip: (trackId: string, clipId: string, atFrame: number) => void;
  updateClip: (
    trackId: string,
    clipId: string,
    updates: Partial<Clip>,
  ) => void;
  addTrack: (track: Composition['tracks'][number]) => void;
  removeTrack: (trackId: string) => void;
  setComposition: (composition: Composition) => void;
  setDurationFrames: (frames: number) => void;

  // Assets
  addAsset: (asset: MediaAsset) => void;
  removeAsset: (assetId: string) => void;

  // Playback
  setCurrentFrame: (frame: number) => void;
  seekToFrame: (frame: number) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlayback: () => void;
  setIsMuted: (muted: boolean) => void;
  setLooping: (looping: boolean) => void;

  // UI
  selectClip: (clipId: string) => void;
  selectClips: (clipIds: string[]) => void;
  clearSelection: () => void;
  setZoomLevel: (zoom: number) => void;

  // Undo/redo
  undo: () => void;
  redo: () => void;

  // Reset
  reset: () => void;
}

const MAX_UNDO = 50;

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function pushUndo(state: EditorState) {
  state.undoStack.push(deepClone(state.composition));
  if (state.undoStack.length > MAX_UNDO) state.undoStack.shift();
  state.redoStack = [];
}

function findClip(
  composition: Composition,
  trackId: string,
  clipId: string,
): { track: Composition['tracks'][number]; clipIndex: number } | null {
  const track = composition.tracks.find((t) => t.id === trackId);
  if (!track) return null;
  const clipIndex = track.clips.findIndex((c) => c.id === clipId);
  if (clipIndex === -1) return null;
  return { track, clipIndex };
}

export const useEditorStore = create<EditorState & EditorActions>()(
  immer((set) => ({
    // Initial state
    composition: createDefaultComposition(),
    assets: {},
    currentFrame: 0,
    isPlaying: false,
    isMuted: false,
    looping: false,
    selectedClipIds: [],
    zoomLevel: 1,
    undoStack: [],
    redoStack: [],

    // ─── Composition Mutations ────────────────────────────────

    addClip: (trackId, clip) =>
      set((state) => {
        const track = state.composition.tracks.find(
          (t) => t.id === trackId,
        );
        if (!track) return;
        pushUndo(state);
        track.clips.push(clip);
        track.clips.sort((a, b) => a.startFrame - b.startFrame);
      }),

    removeClip: (trackId, clipId) =>
      set((state) => {
        const found = findClip(state.composition, trackId, clipId);
        if (!found) return;
        pushUndo(state);
        found.track.clips.splice(found.clipIndex, 1);
        state.selectedClipIds = state.selectedClipIds.filter(
          (id) => id !== clipId,
        );
      }),

    moveClip: (trackId, clipId, newStartFrame) =>
      set((state) => {
        const found = findClip(state.composition, trackId, clipId);
        if (!found) return;
        pushUndo(state);
        found.track.clips[found.clipIndex].startFrame = Math.max(
          0,
          newStartFrame,
        );
        found.track.clips.sort((a, b) => a.startFrame - b.startFrame);
      }),

    moveClipToTrack: (fromTrackId, toTrackId, clipId, newStartFrame) =>
      set((state) => {
        const fromTrack = state.composition.tracks.find(
          (t) => t.id === fromTrackId,
        );
        const toTrack = state.composition.tracks.find(
          (t) => t.id === toTrackId,
        );
        if (!fromTrack || !toTrack) return;
        const clipIndex = fromTrack.clips.findIndex(
          (c) => c.id === clipId,
        );
        if (clipIndex === -1) return;
        pushUndo(state);
        const [clip] = fromTrack.clips.splice(clipIndex, 1);
        clip.startFrame = Math.max(0, newStartFrame);
        toTrack.clips.push(clip);
        toTrack.clips.sort((a, b) => a.startFrame - b.startFrame);
      }),

    trimClip: (trackId, clipId, newStartFrame, newDurationFrames) =>
      set((state) => {
        const found = findClip(state.composition, trackId, clipId);
        if (!found) return;
        pushUndo(state);
        const clip = found.track.clips[found.clipIndex];
        clip.startFrame = Math.max(0, newStartFrame);
        clip.durationFrames = Math.max(1, newDurationFrames);
      }),

    splitClip: (trackId, clipId, atFrame) =>
      set((state) => {
        const found = findClip(state.composition, trackId, clipId);
        if (!found) return;
        const clip = found.track.clips[found.clipIndex];
        const relativeFrame = atFrame - clip.startFrame;
        if (relativeFrame <= 0 || relativeFrame >= clip.durationFrames) return;

        pushUndo(state);

        const secondClip: Clip = {
          id: `${clipId}-split-${Date.now()}`,
          assetId: clip.assetId,
          startFrame: atFrame,
          durationFrames: clip.durationFrames - relativeFrame,
          trimStartFrame: clip.trimStartFrame + relativeFrame,
          trimEndFrame: clip.trimEndFrame,
          speed: clip.speed,
          volume: clip.volume,
          opacity: clip.opacity,
        };

        clip.durationFrames = relativeFrame;
        clip.trimEndFrame =
          clip.trimEndFrame + secondClip.durationFrames;

        found.track.clips.splice(found.clipIndex + 1, 0, secondClip);
      }),

    updateClip: (trackId, clipId, updates) =>
      set((state) => {
        const found = findClip(state.composition, trackId, clipId);
        if (!found) return;
        pushUndo(state);
        Object.assign(found.track.clips[found.clipIndex], updates);
      }),

    addTrack: (track) =>
      set((state) => {
        pushUndo(state);
        state.composition.tracks.push(track);
      }),

    removeTrack: (trackId) =>
      set((state) => {
        pushUndo(state);
        state.composition.tracks = state.composition.tracks.filter(
          (t) => t.id !== trackId,
        );
      }),

    setComposition: (composition) =>
      set((state) => {
        pushUndo(state);
        state.composition = composition;
      }),

    setDurationFrames: (frames) =>
      set((state) => {
        pushUndo(state);
        state.composition.durationFrames = frames;
      }),

    // ─── Assets ───────────────────────────────────────────────

    addAsset: (asset) =>
      set((state) => {
        state.assets[asset.id] = asset;
      }),

    removeAsset: (assetId) =>
      set((state) => {
        delete state.assets[assetId];
      }),

    // ─── Playback ─────────────────────────────────────────────

    setCurrentFrame: (frame) =>
      set((state) => {
        state.currentFrame = frame;
      }),

    seekToFrame: (frame) =>
      set((state) => {
        state.currentFrame = Math.max(
          0,
          Math.min(frame, state.composition.durationFrames - 1),
        );
      }),

    setIsPlaying: (playing) =>
      set((state) => {
        state.isPlaying = playing;
      }),

    togglePlayback: () =>
      set((state) => {
        state.isPlaying = !state.isPlaying;
      }),

    setIsMuted: (muted) =>
      set((state) => {
        state.isMuted = muted;
      }),

    setLooping: (looping) =>
      set((state) => {
        state.looping = looping;
      }),

    // ─── UI ───────────────────────────────────────────────────

    selectClip: (clipId) =>
      set((state) => {
        state.selectedClipIds = [clipId];
      }),

    selectClips: (clipIds) =>
      set((state) => {
        state.selectedClipIds = clipIds;
      }),

    clearSelection: () =>
      set((state) => {
        state.selectedClipIds = [];
      }),

    setZoomLevel: (zoom) =>
      set((state) => {
        state.zoomLevel = Math.max(0.1, Math.min(10, zoom));
      }),

    // ─── Undo/Redo ────────────────────────────────────────────

    undo: () =>
      set((state) => {
        if (state.undoStack.length === 0) return;
        state.redoStack.push(deepClone(state.composition));
        state.composition = state.undoStack.pop()!;
      }),

    redo: () =>
      set((state) => {
        if (state.redoStack.length === 0) return;
        state.undoStack.push(deepClone(state.composition));
        state.composition = state.redoStack.pop()!;
      }),

    // ─── Reset ────────────────────────────────────────────────

    reset: () =>
      set((state) => {
        state.composition = createDefaultComposition();
        state.assets = {};
        state.currentFrame = 0;
        state.isPlaying = false;
        state.selectedClipIds = [];
        state.undoStack = [];
        state.redoStack = [];
      }),
  })),
);
