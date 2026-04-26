import type { Composition, MediaAsset } from "../types/composition";

/**
 * Serializes the current composition state into a compact, human-readable
 * string for inclusion in AI system prompts.
 */
export function serializeTimelineForAI(
  composition: Composition,
  assets: Record<string, MediaAsset>,
): string {
  const lines: string[] = [];

  lines.push(
    `Composition: ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationFrames} frames (${(composition.durationFrames / composition.fps).toFixed(1)}s)`,
  );
  lines.push("");

  // Assets
  const assetList = Object.values(assets);
  if (assetList.length > 0) {
    lines.push("Assets:");
    for (const asset of assetList) {
      const dur = asset.durationMs
        ? ` (${(asset.durationMs / 1000).toFixed(1)}s)`
        : "";
      lines.push(`  - [${asset.id}] "${asset.name}" ${asset.type}${dur}`);
    }
    lines.push("");
  }

  // Tracks and clips
  lines.push("Timeline:");
  for (const track of composition.tracks) {
    lines.push(`  Track "${track.name}" (${track.type}) [${track.id}]:`);
    if (track.clips.length === 0) {
      lines.push("    (empty)");
    } else {
      for (const clip of track.clips) {
        const asset = assets[clip.assetId];
        const name = asset?.name ?? clip.assetId;
        const startSec = (clip.startFrame / composition.fps).toFixed(2);
        const durSec = (clip.durationFrames / composition.fps).toFixed(2);
        const mods: string[] = [];
        if (clip.speed !== 1) mods.push(`speed:${clip.speed}x`);
        if (clip.volume !== 1) mods.push(`vol:${clip.volume}`);
        if (clip.opacity !== 1) mods.push(`opacity:${clip.opacity}`);
        const modStr = mods.length > 0 ? ` [${mods.join(", ")}]` : "";
        lines.push(
          `    [${clip.id}] "${name}" at ${startSec}s for ${durSec}s${modStr}`,
        );
      }
    }
  }

  return lines.join("\n");
}
