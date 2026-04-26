"use client";

import { useCallback, useEffect, useRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { useEditorStore } from "@animate/core";
import CompositionRenderer from "@/components/editor/CompositionRenderer";

export default function DemoVideoPanel() {
  const playerRef = useRef<PlayerRef>(null);
  const composition = useEditorStore((s) => s.composition);
  const assets = useEditorStore((s) => s.assets);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const isMuted = useEditorStore((s) => s.isMuted);
  const looping = useEditorStore((s) => s.looping);
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const setCurrentFrame = useEditorStore((s) => s.setCurrentFrame);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);

  // Sync store → player
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.play();
    } else {
      player.pause();
    }
  }, [isPlaying]);

  // Seek player when store frame changes (from timeline scrub)
  const lastSeekRef = useRef(0);
  useEffect(() => {
    const player = playerRef.current;
    if (!player || isPlaying) return;
    // Avoid feedback loops — only seek if frame differs significantly
    if (Math.abs(currentFrame - lastSeekRef.current) > 0) {
      player.seekTo(currentFrame);
      lastSeekRef.current = currentFrame;
    }
  }, [currentFrame, isPlaying]);

  const handleFrameUpdate = useCallback(
    (e: { detail: { frame: number } }) => {
      const frame = e.detail.frame;
      lastSeekRef.current = frame;
      setCurrentFrame(frame);
    },
    [setCurrentFrame],
  );

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, [setIsPlaying]);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, [setIsPlaying]);

  const hasClips = composition.tracks.some((t) => t.clips.length > 0);

  return (
    <section className="flex h-full w-full flex-col p-4 lg:p-6">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-[#1C1C1C]">
        {hasClips ? (
          <Player
            ref={playerRef}
            component={CompositionRenderer}
            inputProps={{ composition, assets }}
            durationInFrames={Math.max(1, composition.durationFrames)}
            compositionWidth={composition.width}
            compositionHeight={composition.height}
            fps={composition.fps}
            style={{ width: "100%", height: "100%" }}
            loop={looping}
            controls={false}
            autoPlay={false}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-neutral-400">
              Drop media onto the timeline to begin editing.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
