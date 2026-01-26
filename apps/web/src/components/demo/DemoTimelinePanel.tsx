"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import Button from "@/components/Button";
import { cn } from "@/lib/utils";

type DemoTrack = {
  id: string;
  label: string;
  start: number;
  duration: number;
};

type DragMode = "move" | "resize" | "playhead";

type DragState = {
  mode: DragMode;
  trackId?: string;
  startX: number;
  originStart?: number;
  originDuration?: number;
  originPlayhead?: number;
};

const timelineLength = 60;
const minDuration = 4;

const initialTracks: DemoTrack[] = [
  { id: "track-1", label: "Track 1", start: 0, duration: 12 },
  { id: "track-2", label: "Track 2", start: 8, duration: 16 },
  { id: "track-3", label: "Track 3", start: 22, duration: 10 },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export default function DemoTimelinePanel() {
  const [tracks, setTracks] = useState<DemoTrack[]>(initialTracks);
  const [selectedTrackId, setSelectedTrackId] = useState(
    initialTracks[0]?.id ?? ""
  );
  const [playhead, setPlayhead] = useState(6);
  const [laneWidth, setLaneWidth] = useState(1);

  const laneRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const nextTrackIndex = useRef(initialTracks.length + 1);

  useEffect(() => {
    const node = laneRef.current;
    if (!node) {
      return;
    }

    const updateWidth = () => {
      setLaneWidth(node.clientWidth || 1);
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const selectedTrack = useMemo(
    () => tracks.find((track) => track.id === selectedTrackId) ?? tracks[0],
    [selectedTrackId, tracks]
  );

  const pxPerSecond = Math.max(laneWidth / timelineLength, 1);

  const durationLabel = selectedTrack
    ? `Duration: ${Math.round(selectedTrack.duration)}s`
    : "Duration: --";

  const handleAddTrack = () => {
    const index = nextTrackIndex.current++;
    const newTrack: DemoTrack = {
      id: `track-${index}`,
      label: `Track ${index}`,
      start: Math.min(index * 4, timelineLength - minDuration),
      duration: 10,
    };

    setTracks((prev) => [...prev, newTrack]);
    setSelectedTrackId(newTrack.id);
  };

  const handleDurationChange = (value: string) => {
    if (!selectedTrack) {
      return;
    }

    const parsed = Number(value);
    const nextDuration = clamp(
      Number.isNaN(parsed) ? minDuration : parsed,
      minDuration,
      timelineLength - selectedTrack.start
    );

    setTracks((prev) =>
      prev.map((track) =>
        track.id === selectedTrack.id
          ? { ...track, duration: nextDuration }
          : track
      )
    );
  };

  const handleTrackPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    track: DemoTrack
  ) => {
    event.preventDefault();
    setSelectedTrackId(track.id);

    dragRef.current = {
      mode: "move",
      trackId: track.id,
      startX: event.clientX,
      originStart: track.start,
      originDuration: track.duration,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleTrackPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.mode !== "move" || !drag.trackId) {
      return;
    }

    const deltaSeconds = (event.clientX - drag.startX) / pxPerSecond;
    const nextStart = clamp(
      (drag.originStart ?? 0) + deltaSeconds,
      0,
      timelineLength - (drag.originDuration ?? minDuration)
    );

    setTracks((prev) =>
      prev.map((track) =>
        track.id === drag.trackId
          ? { ...track, start: Math.round(nextStart) }
          : track
      )
    );
  };

  const handleTrackPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleResizePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    track: DemoTrack
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedTrackId(track.id);

    dragRef.current = {
      mode: "resize",
      trackId: track.id,
      startX: event.clientX,
      originStart: track.start,
      originDuration: track.duration,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleResizePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.mode !== "resize" || !drag.trackId) {
      return;
    }

    const deltaSeconds = (event.clientX - drag.startX) / pxPerSecond;
    const maxDuration = timelineLength - (drag.originStart ?? 0);
    const nextDuration = clamp(
      (drag.originDuration ?? minDuration) + deltaSeconds,
      minDuration,
      maxDuration
    );

    setTracks((prev) =>
      prev.map((track) =>
        track.id === drag.trackId
          ? { ...track, duration: Math.round(nextDuration) }
          : track
      )
    );
  };

  const handleResizePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const updatePlayheadFromPointer = (event: React.PointerEvent) => {
    const rect = laneRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }

    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const nextPlayhead = (x / rect.width) * timelineLength;
    setPlayhead(nextPlayhead);
  };

  const handlePlayheadPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    dragRef.current = {
      mode: "playhead",
      startX: event.clientX,
      originPlayhead: playhead,
    };
    updatePlayheadFromPointer(event);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePlayheadPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (dragRef.current?.mode !== "playhead") {
      return;
    }

    updatePlayheadFromPointer(event);
  };

  const handlePlayheadPointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Timeline
          </p>
          <h3 className="text-sm font-medium text-foreground">Sequence 01</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{durationLabel}</span>
          <label className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Duration</span>
            <input
              type="number"
              min={minDuration}
              max={timelineLength}
              value={selectedTrack?.duration ?? minDuration}
              onChange={(event) => handleDurationChange(event.target.value)}
              aria-label="Track duration"
              className="h-8 w-20 rounded-md border border-neutral-border bg-white px-2 text-xs text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
          <Button size="sm" variant="secondary" onClick={handleAddTrack}>
            Add track
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-4">
        <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-3">
          <div className="space-y-3">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="flex h-8 items-center text-xs text-muted-foreground"
              >
                {track.label}
              </div>
            ))}
          </div>
          <div className="relative space-y-3" ref={laneRef}>
            {tracks.map((track) => {
              const left = (track.start / timelineLength) * 100;
              const width = (track.duration / timelineLength) * 100;
              const isSelected = track.id === selectedTrackId;

              return (
                <div
                  key={track.id}
                  data-testid="demo-track"
                  className="relative h-8 rounded-full border border-border bg-neutral-bg"
                  onClick={() => setSelectedTrackId(track.id)}
                >
                  <div
                    className={cn(
                      "absolute top-0 flex h-full items-center rounded-full border text-[10px] text-text-secondary",
                      "cursor-grab touch-none px-3",
                      isSelected
                        ? "border-accent bg-accent/15"
                        : "border-border bg-white"
                    )}
                    style={{
                      left: `${left}%`,
                      width: `${Math.max(width, 4)}%`,
                    }}
                    onPointerDown={(event) =>
                      handleTrackPointerDown(event, track)
                    }
                    onPointerMove={handleTrackPointerMove}
                    onPointerUp={handleTrackPointerUp}
                    onPointerCancel={handleTrackPointerUp}
                  >
                    Clip
                    <div
                      className={cn(
                        "absolute right-0 top-0 h-full w-2 cursor-ew-resize rounded-r-full",
                        isSelected ? "bg-accent/30" : "bg-neutral-border/70"
                      )}
                      onPointerDown={(event) =>
                        handleResizePointerDown(event, track)
                      }
                      onPointerMove={handleResizePointerMove}
                      onPointerUp={handleResizePointerUp}
                      onPointerCancel={handleResizePointerUp}
                    />
                  </div>
                </div>
              );
            })}
            <div
              className="absolute top-0 bottom-0 w-0.5 cursor-col-resize bg-error"
              style={{
                left: `calc(${(playhead / timelineLength) * 100}% - 1px)`,
              }}
              onPointerDown={handlePlayheadPointerDown}
              onPointerMove={handlePlayheadPointerMove}
              onPointerUp={handlePlayheadPointerUp}
              onPointerCancel={handlePlayheadPointerUp}
            >
              <div className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-error shadow-sm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
