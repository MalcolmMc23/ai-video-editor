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
  Grid3x3,
  Maximize,
  Minimize2,
  ChevronDown
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import Button from "@/components/Button";
import { cn } from "@/lib/utils";

type DemoTrack = {
  id: string;
  label: string;
  start: number;
  duration: number;
  clipName?: string;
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
  { id: "track-1", label: "Track 1", start: 0, duration: 12, clipName: "Clip" },
  { id: "track-2", label: "Track 2", start: 8, duration: 16, clipName: "Clip" },
  { id: "track-3", label: "Track 3", start: 22, duration: 10, clipName: "Clip" },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

type DemoTimelinePanelProps = {
  isPlaying: boolean;
  onPlayToggle: () => void;
};

export default function DemoTimelinePanel({
  isPlaying,
  onPlayToggle,
}: DemoTimelinePanelProps) {
  const [tracks, setTracks] = useState<DemoTrack[]>(initialTracks);
  const [selectedTrackId, setSelectedTrackId] = useState(
    initialTracks[0]?.id ?? ""
  );
  const [playhead, setPlayhead] = useState(6);
  const [laneWidth, setLaneWidth] = useState(1);
  const [isLooping, setIsLooping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [editingClipId, setEditingClipId] = useState<string | null>(null);
  const [editingClipName, setEditingClipName] = useState("");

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

  const durationLabel = selectedTrack
    ? `Duration: ${Math.round(selectedTrack.duration)}s`
    : "Duration: --";

  const pxPerSecond = Math.max(laneWidth / timelineLength, 1);

  const handleAddTrack = () => {
    const index = nextTrackIndex.current++;
    const newTrack: DemoTrack = {
      id: `track-${index}`,
      label: `Track ${index}`,
      start: Math.min(index * 4, timelineLength - minDuration),
      duration: 10,
      clipName: "Clip",
    };

    setTracks((prev) => [...prev, newTrack]);
    setSelectedTrackId(newTrack.id);
  };

  const handleClipDoubleClick = (trackId: string, currentName: string) => {
    setEditingClipId(trackId);
    setEditingClipName(currentName || "Clip");
  };

  const handleClipNameChange = (trackId: string, newName: string) => {
    setTracks((prev) =>
      prev.map((track) =>
        track.id === trackId ? { ...track, clipName: newName || "Clip" } : track
      )
    );
    setEditingClipId(null);
  };

  const handleClipNameKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    trackId: string
  ) => {
    if (event.key === "Enter") {
      handleClipNameChange(trackId, editingClipName);
    } else if (event.key === "Escape") {
      setEditingClipId(null);
      setEditingClipName("");
    }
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
    <section className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-12 shrink-0 items-center justify-between bg-[#282825] px-4 lg:px-6 text-white">
        <div className="flex items-center gap-2">
           {/* Timecode */}
           <span className="font-mono text-xs text-white/70">00:00.00</span>
           
           {/* Fit Button */}
           <button
             type="button"
             className="h-7 px-3 rounded text-xs bg-[#1C1C1C] hover:bg-white/10 text-white transition-colors"
           >
             Fit
           </button>
           
           {/* Zoom Controls */}
           <div className="flex items-center gap-1">
             <button
               type="button"
               className="h-7 w-7 rounded bg-[#1C1C1C] hover:bg-white/10 text-white transition-colors flex items-center justify-center"
             >
               <ChevronDown size={14} />
             </button>
             <button
               type="button"
               className="h-7 px-2 rounded text-xs bg-[#1C1C1C] hover:bg-white/10 text-white transition-colors"
             >
               {zoomLevel}x
             </button>
           </div>
        </div>
        
        <div className="flex items-center gap-1">
            {/* Rewind to Start */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white/70 transition-colors"
            >
                <SkipBack size={16} />
            </button>
            
            {/* Step Backward */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white/70 transition-colors"
            >
                <ChevronLeft size={16} />
            </button>
            
            {/* Play/Pause */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors"
                onClick={onPlayToggle}
            >
                {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
            
            {/* Step Forward */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white/70 transition-colors"
            >
                <ChevronRight size={16} />
            </button>
            
            {/* Fast Forward to End */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white/70 transition-colors"
            >
                <SkipForward size={16} />
            </button>
            
            {/* Loop Toggle */}
            <button
                type="button"
                className={`flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 transition-colors ${
                  isLooping ? "text-blue-400" : "text-white/70"
                }`}
                onClick={() => setIsLooping(!isLooping)}
            >
                <RotateCcw size={16} />
            </button>
            
            {/* Volume Toggle */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors"
                onClick={() => setIsMuted(!isMuted)}
            >
                <Volume2 size={16} />
            </button>
            
            {/* Mark In */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white/70 transition-colors text-lg font-bold"
            >
                [
            </button>
            
            {/* Mark Out */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors text-lg font-bold"
            >
                ]
            </button>
            
            {/* Grid Toggle */}
            <button
                type="button"
                className={`flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 transition-colors ${
                  showGrid ? "text-white" : "text-white/70"
                }`}
                onClick={() => setShowGrid(!showGrid)}
            >
                <Grid3x3 size={16} />
            </button>
            
            {/* Full Screen Toggle */}
            <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors"
                onClick={() => setIsFullscreen(!isFullscreen)}
            >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize size={16} />}
            </button>
        </div>

        <div className="flex items-center gap-2">
            <Button size="sm" variant="primary" onClick={handleAddTrack} className="h-7 px-2 text-xs">
                <Plus size={14} className="mr-1" />
                Track
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:px-6 lg:pt-0 lg:pb-6">
        <div className="rounded-2xl bg-[#282825] p-3">
          <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-4">
            <div className="space-y-4 pt-1">
              {tracks.map((track) => (
                <div
                  key={track.id}
                  className="flex h-9 items-center text-xs text-white/70"
                >
                  {track.label}
                </div>
              ))}
            </div>
            <div className="relative space-y-4 pt-1" ref={laneRef}>
              {tracks.map((track) => {
                const left = (track.start / timelineLength) * 100;
                const width = (track.duration / timelineLength) * 100;
                const isSelected = track.id === selectedTrackId;

                return (
                  <div
                    key={track.id}
                    data-testid="demo-track"
                    className="relative h-9 rounded-full bg-[#1C1C1C]"
                    onClick={() => setSelectedTrackId(track.id)}
                  >
                    <div
                      className={cn(
                        "absolute top-0 flex h-full items-center rounded-l-full text-[10px] text-white",
                        "cursor-grab touch-none px-3",
                        isSelected
                          ? "bg-[#4D1717]/15"
                          : "bg-accent/15"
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
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleClipDoubleClick(track.id, track.clipName || "Clip");
                      }}
                    >
                      {editingClipId === track.id ? (
                        <input
                          type="text"
                          value={editingClipName}
                          onChange={(e) => setEditingClipName(e.target.value)}
                          onBlur={() => handleClipNameChange(track.id, editingClipName)}
                          onKeyDown={(e) => handleClipNameKeyDown(e, track.id)}
                          className="bg-transparent text-white text-[10px] outline-none border-none w-full px-1"
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        track.clipName || "Clip"
                      )}
                      <div
                        className={cn(
                          "absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize rounded-r-full",
                          isSelected 
                            ? "bg-[#4D1717]" 
                            : "bg-accent"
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
                className="absolute top-0 bottom-0 w-0.5 cursor-col-resize bg-accent"
                style={{
                  left: `calc(${(playhead / timelineLength) * 100}% - 1px)`,
                  height: "100%",
                }}
                onPointerDown={handlePlayheadPointerDown}
                onPointerMove={handlePlayheadPointerMove}
                onPointerUp={handlePlayheadPointerUp}
                onPointerCancel={handlePlayheadPointerUp}
              >
                <div className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-accent shadow-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
