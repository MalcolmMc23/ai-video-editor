import type { EditCommand } from "./commands";
import { createClip } from "../types/composition";
import type { EditorActions } from "../store/editorStore";

/**
 * Executes a list of EditCommands against the editor store.
 * Returns the count of successfully applied commands.
 */
export function executeCommands(
  commands: EditCommand[],
  actions: EditorActions,
): { applied: number; errors: string[] } {
  let applied = 0;
  const errors: string[] = [];

  for (const cmd of commands) {
    try {
      switch (cmd.type) {
        case "addClip":
          actions.addClip(
            cmd.trackId,
            createClip({
              id: `clip-ai-${Date.now()}-${applied}`,
              assetId: cmd.clip.assetId,
              startFrame: cmd.clip.startFrame,
              durationFrames: cmd.clip.durationFrames,
            }),
          );
          break;

        case "removeClip":
          actions.removeClip(cmd.trackId, cmd.clipId);
          break;

        case "moveClip":
          actions.moveClip(cmd.trackId, cmd.clipId, cmd.newStartFrame);
          break;

        case "trimClip":
          actions.trimClip(
            cmd.trackId,
            cmd.clipId,
            cmd.newStartFrame,
            cmd.newDurationFrames,
          );
          break;

        case "splitClip":
          actions.splitClip(cmd.trackId, cmd.clipId, cmd.atFrame);
          break;

        case "addTrack":
          actions.addTrack({
            id: `track-ai-${Date.now()}-${applied}`,
            name: cmd.name,
            type: cmd.trackType,
            clips: [],
          });
          break;

        case "removeTrack":
          actions.removeTrack(cmd.trackId);
          break;

        case "setDuration":
          actions.setDurationFrames(cmd.durationFrames);
          break;

        case "updateClip":
          actions.updateClip(cmd.trackId, cmd.clipId, cmd.updates);
          break;

        default:
          errors.push(`Unknown command type: ${(cmd as { type: string }).type}`);
          continue;
      }
      applied++;
    } catch (err) {
      errors.push(
        `Failed to execute ${cmd.type}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  return { applied, errors };
}
