"use client";

import { OffthreadVideo } from "remotion";
import type { Clip, MediaAsset } from "@animate/core";

type VideoClipProps = {
  clip: Clip;
  asset: MediaAsset;
};

export default function VideoClip({ clip, asset }: VideoClipProps) {
  return (
    <OffthreadVideo
      src={asset.url}
      startFrom={Math.round(clip.trimStartFrame * (1 / clip.speed))}
      playbackRate={clip.speed}
      volume={clip.volume}
      style={{ opacity: clip.opacity, width: "100%", height: "100%" }}
    />
  );
}
