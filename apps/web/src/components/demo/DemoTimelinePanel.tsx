"use client";

import {
  Play,
  Pause,
  Plus,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Grid3x3,
  Maximize,
  Minimize2,
  ChevronDown,
  Scissors,
  Undo2,
  Redo2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";

import Button from "@/components/Button";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@animate/core";
import type { Clip, Track } from "@animate/core";

type DragMode = "move" | "resize-end" | "playhead";

type DragState = {
  mode: DragMode;
  trackId?: string;
  clipId?: string;
  startX: number;
  originStartFrame?: number;
  originDurationFrames?: number;
  originPlayheadFrame?: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

function formatTimecode(frame: number, fps: number): string {
  const totalSeconds = frame / fps;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const frames = Math.floor(frame % fps);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(frames).padStart(2, "0")}`;
}

export default function DemoTimelinePanel() {
  // Store state
  const composition = useEditorStore((s) => s.composition);
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const isMuted = useEditorStore((s) => s.isMuted);
  const looping = useEditorStore((s) => s.looping);
  const selectedClipIds = useEditorStore((s) => s.selectedClipIds);
  const zoomLevel = useEditorStore((s) => s.zoomLevel);
  const undoStack = useEditorStore((s) => s.undoStack);
  const redoStack = useEditorStore((s) => s.redoStack);

  // Store actions
  const togglePlayback = useEditorStore((s) => s.togglePlayback);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const seekToFrame = useEditorStore((s) => s.seekToFrame);
  const setIsMuted = useEditorStore((s) => s.setIsMuted);
  const setLooping = useEditorStore((s) => s.setLooping);
  const setZoomLevel = useEditorStore((s) => s.setZoomLevel);
  const selectClip = useEditorStore((s) => s.selectClip);
  const clearSelection = useEditorStore((s) => s.clearSelection);
  const moveClip = useEditorStore((s) => s.moveClip);
  const trimClip = useEditorStore((s) => s.trimClip);
  const splitClip = useEditorStore((s) => s.splitClip);
  const addTrack = useEditorStore((s) => s.addTrack);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  // Local UI state
  const [laneWidth, setLaneWidth] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const laneRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const nextTrackIndex = useRef(composition.tracks.length + 1);

  const { fps, durationFrames, tracks } = composition;

  useEffect(() => {
    const node = laneRef.current;
    if (!node) return;

    const updateWidth = () => setLaneWidth(node.clientWidth || 1);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Playback: advance frames when playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      const store = useEditorStore.getState();
      const next = store.currentFrame + 1;
      if (next >= store.composition.durationFrames) {
        if (store.looping) {
          store.seekToFrame(0);
        } else {
          store.setIsPlaying(false);
          store.seekToFrame(store.composition.durationFrames - 1);
        }
      } else {
        store.setCurrentFrame(next);
      }
    }, 1000 / fps);
    return () => clearInterval(interval);
  }, [isPlaying, fps]);

  const pxPerFrame = Math.max((laneWidth * zoomLevel) / durationFrames, 0.1);

  const handleAddTrack = () => {
    const index = nextTrackIndex.current++;
    addTrack({
      id: `track-${index}`,
      name: `Track ${index}`,
      type: "video",
      clips: [],
    });
  };

  const handleSplitAtPlayhead = useCallback(() => {
    // Find any clip under the playhead in the selected track or any track
    for (const track of tracks) {
      for (const clip of track.clips) {
        if (
          currentFrame > clip.startFrame &&
          currentFrame < clip.startFrame + clip.durationFrames
        ) {
          splitClip(track.id, clip.id, currentFrame);
          return;
        }
      }
    }
  }, [tracks, currentFrame, splitClip]);

  // Clip drag (move)
  const handleClipPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    track: Track,
    clip: Clip,
  ) => {
    event.preventDefault();
    selectClip(clip.id);

    dragRef.current = {
      mode: "move",
      trackId: track.id,
      clipId: clip.id,
      startX: event.clientX,
      originStartFrame: clip.startFrame,
      originDurationFrames: clip.durationFrames,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleClipPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.mode !== "move" || !drag.trackId || !drag.clipId) return;

    const deltaFrames = Math.round(
      (event.clientX - drag.startX) / pxPerFrame,
    );
    const newStart = clamp(
      (drag.originStartFrame ?? 0) + deltaFrames,
      0,
      durationFrames - (drag.originDurationFrames ?? 1),
    );
    moveClip(drag.trackId, drag.clipId, newStart);
  };

  const handleClipPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // Clip resize (right edge)
  const handleResizePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    track: Track,
    clip: Clip,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    selectClip(clip.id);

    dragRef.current = {
      mode: "resize-end",
      trackId: track.id,
      clipId: clip.id,
      startX: event.clientX,
      originStartFrame: clip.startFrame,
      originDurationFrames: clip.durationFrames,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleResizePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.mode !== "resize-end" || !drag.trackId || !drag.clipId)
      return;

    const deltaFrames = Math.round(
      (event.clientX - drag.startX) / pxPerFrame,
    );
    const newDuration = clamp(
      (drag.originDurationFrames ?? 1) + deltaFrames,
      1,
      durationFrames - (drag.originStartFrame ?? 0),
    );
    trimClip(
      drag.trackId,
      drag.clipId,
      drag.originStartFrame ?? 0,
      newDuration,
    );
  };

  const handleResizePointerUp = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // Playhead scrub
  const updatePlayheadFromPointer = (event: React.PointerEvent) => {
    const rect = laneRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const frame = Math.round((x / rect.width) * durationFrames);
    seekToFrame(frame);
  };

  const handlePlayheadPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    dragRef.current = {
      mode: "playhead",
      startX: event.clientX,
      originPlayheadFrame: currentFrame,
    };
    updatePlayheadFromPointer(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePlayheadPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (dragRef.current?.mode !== "playhead") return;
    updatePlayheadFromPointer(event);
  };

  const handlePlayheadPointerUp = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === " ") {
        e.preventDefault();
        togglePlayback();
      } else if (e.key === "ArrowLeft") {
        seekToFrame(Math.max(0, currentFrame - 1));
      } else if (e.key === "ArrowRight") {
        seekToFrame(Math.min(durationFrames - 1, currentFrame + 1));
      } else if ((e.metaKey || e.ctrlKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
      } else if (e.key === "s" || e.key === "S") {
        handleSplitAtPlayhead();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentFrame, durationFrames, togglePlayback, seekToFrame, undo, redo, handleSplitAtPlayhead]);

  return (
    <section className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-12 shrink-0 items-center justify-between bg-[#282825] px-4 text-white lg:px-6">
        <div className="flex items-center gap-2">
          {/* Timecode */}
          <span className="font-mono text-xs text-white/70">
            {formatTimecode(currentFrame, fps)}
          </span>

          {/* Fit Button */}
          <button
            type="button"
            className="h-7 rounded bg-[#1C1C1C] px-3 text-xs text-white transition-colors hover:bg-white/10"
            onClick={() => setZoomLevel(1)}
          >
            Fit
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex h-7 w-7 items-center justify-center rounded bg-[#1C1C1C] text-white transition-colors hover:bg-white/10"
              onClick={() => setZoomLevel(zoomLevel / 1.25)}
            >
              <ChevronDown size={14} />
            </button>
            <button
              type="button"
              className="h-7 rounded bg-[#1C1C1C] px-2 text-xs text-white transition-colors hover:bg-white/10"
              onClick={() => setZoomLevel(zoomLevel * 1.25)}
            >
              {zoomLevel.toFixed(1)}x
            </button>
          </div>

          {/* Undo/Redo */}
          <button
            type="button"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10",
              undoStack.length > 0 ? "text-white" : "text-white/30",
            )}
            onClick={undo}
            disabled={undoStack.length === 0}
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10",
              redoStack.length > 0 ? "text-white" : "text-white/30",
            )}
            onClick={redo}
            disabled={redoStack.length === 0}
          >
            <Redo2 size={14} />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* Rewind to Start */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10"
            onClick={() => seekToFrame(0)}
          >
            <SkipBack size={16} />
          </button>

          {/* Step Backward */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10"
            onClick={() => seekToFrame(Math.max(0, currentFrame - 1))}
          >
            <ChevronLeft size={16} />
          </button>

          {/* Play/Pause */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            onClick={togglePlayback}
          >
            {isPlaying ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
          </button>

          {/* Step Forward */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10"
            onClick={() =>
              seekToFrame(Math.min(durationFrames - 1, currentFrame + 1))
            }
          >
            <ChevronRight size={16} />
          </button>

          {/* Fast Forward to End */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10"
            onClick={() => seekToFrame(durationFrames - 1)}
          >
            <SkipForward size={16} />
          </button>

          {/* Split at Playhead */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10"
            onClick={handleSplitAtPlayhead}
            title="Split at playhead (S)"
          >
            <Scissors size={16} />
          </button>

          {/* Loop Toggle */}
          <button
            type="button"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10",
              looping ? "text-blue-400" : "text-white/70",
            )}
            onClick={() => setLooping(!looping)}
          >
            <RotateCcw size={16} />
          </button>

          {/* Volume Toggle */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          {/* Grid Toggle */}
          <button
            type="button"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10",
              showGrid ? "text-white" : "text-white/70",
            )}
            onClick={() => setShowGrid(!showGrid)}
          >
            <Grid3x3 size={16} />
          </button>

          {/* Full Screen Toggle */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize size={16} />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={handleAddTrack}
            className="h-7 px-2 text-xs"
          >
            <Plus size={14} className="mr-1" />
            Track
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:px-6 lg:pb-6 lg:pt-0">
        <div className="rounded-2xl bg-[#282825] p-3">
          <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-4">
            <div className="space-y-4 pt-1">
              {tracks.map((track) => (
                <div
                  key={track.id}
                  className="flex h-9 items-center text-xs text-white/70"
                >
                  {track.name}
                </div>
              ))}
              {tracks.length === 0 && (
                <div className="flex h-9 items-center text-xs text-white/30">
                  No tracks
                </div>
              )}
            </div>
            <div className="relative space-y-4 pt-1" ref={laneRef}>
              {tracks.map((track) =>
                track.clips.length === 0 ? (
                  <div
                    key={track.id}
                    className="relative h-9 rounded-full bg-[#1C1C1C]"
                    data-testid="demo-track"
                  />
                ) : (
                  <div
                    key={track.id}
                    className="relative h-9 rounded-full bg-[#1C1C1C]"
                    data-testid="demo-track"
                  >
                    {track.clips.map((clip) => {
                      const left =
                        (clip.startFrame / durationFrames) * 100;
                      const width =
                        (clip.durationFrames / durationFrames) * 100;
                      const isSelected = selectedClipIds.includes(clip.id);
                      const asset = useEditorStore.getState().assets[clip.assetId];

                      return (
                        <div
                          key={clip.id}
                          className={cn(
                            "absolute top-0 flex h-full items-center rounded-l-full text-[10px] text-white",
                            "cursor-grab touch-none px-3",
                            isSelected
                              ? "bg-[#4D1717]/15"
                              : "bg-accent/15",
                          )}
                          style={{
                            left: `${left}%`,
                            width: `${Math.max(width, 2)}%`,
                          }}
                          onPointerDown={(event) =>
                            handleClipPointerDown(event, track, clip)
                          }
                          onPointerMove={handleClipPointerMove}
                          onPointerUp={handleClipPointerUp}
                          onPointerCancel={handleClipPointerUp}
                        >
                          <span className="truncate">
                            {asset?.name ?? clip.assetId}
                          </span>
                          {/* Resize handle */}
                          <div
                            className={cn(
                              "absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize rounded-r-full",
                              isSelected
                                ? "bg-[#4D1717]"
                                : "bg-accent",
                            )}
                            onPointerDown={(event) =>
                              handleResizePointerDown(event, track, clip)
                            }
                            onPointerMove={handleResizePointerMove}
                            onPointerUp={handleResizePointerUp}
                            onPointerCancel={handleResizePointerUp}
                          />
                        </div>
                      );
                    })}
                  </div>
                ),
              )}

              {/* Playhead */}
              <div
                className="absolute bottom-0 top-0 w-0.5 cursor-col-resize bg-accent"
                style={{
                  left: `calc(${(currentFrame / durationFrames) * 100}% - 1px)`,
                  height: "100%",
                }}
                onPointerDown={handlePlayheadPointerDown}
                onPointerMove={handlePlayheadPointerMove}
                onPointerUp={handlePlayheadPointerUp}
                onPointerCancel={handlePlayheadPointerUp}
              >
                <div className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-accent shadow-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
