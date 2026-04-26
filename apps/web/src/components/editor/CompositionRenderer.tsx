"use client";

import {
  AbsoluteFill,
  Sequence,
  Audio,
  Img,
} from "remotion";
import type { Composition, MediaAsset } from "@animate/core";
import VideoClip from "./VideoClip";

type CompositionRendererProps = {
  composition: Composition;
  assets: Record<string, MediaAsset>;
};

/**
 * Converts a Composition JSON into Remotion <Sequence> elements.
 * This is the bridge between our data model and Remotion's rendering.
 */
export default function CompositionRenderer({
  composition,
  assets,
}: CompositionRendererProps) {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {composition.tracks.map((track) =>
        track.clips.map((clip) => {
          const asset = assets[clip.assetId];
          if (!asset) return null;

          return (
            <Sequence
              key={clip.id}
              from={clip.startFrame}
              durationInFrames={clip.durationFrames}
              name={`${track.name}: ${asset.name}`}
            >
              {track.type === "video" && asset.type === "video" && (
                <VideoClip clip={clip} asset={asset} />
              )}
              {track.type === "video" && asset.type === "image" && (
                <AbsoluteFill>
                  <Img
                    src={asset.url}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      opacity: clip.opacity,
                    }}
                  />
                </AbsoluteFill>
              )}
              {track.type === "audio" && (
                <Audio
                  src={asset.url}
                  startFrom={clip.trimStartFrame}
                  volume={clip.volume}
                  playbackRate={clip.speed}
                />
              )}
            </Sequence>
          );
        }),
      )}
    </AbsoluteFill>
  );
}
