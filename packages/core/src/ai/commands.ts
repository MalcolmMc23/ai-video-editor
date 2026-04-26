/**
 * EditCommand types — structured commands the AI can issue to modify the composition.
 * Each command maps directly to a store action.
 */

export type EditCommand =
  | { type: "addClip"; trackId: string; clip: { assetId: string; startFrame: number; durationFrames: number } }
  | { type: "removeClip"; trackId: string; clipId: string }
  | { type: "moveClip"; trackId: string; clipId: string; newStartFrame: number }
  | { type: "trimClip"; trackId: string; clipId: string; newStartFrame: number; newDurationFrames: number }
  | { type: "splitClip"; trackId: string; clipId: string; atFrame: number }
  | { type: "addTrack"; name: string; trackType: "video" | "audio" | "text" }
  | { type: "removeTrack"; trackId: string }
  | { type: "setDuration"; durationFrames: number }
  | { type: "updateClip"; trackId: string; clipId: string; updates: { speed?: number; volume?: number; opacity?: number } };

export const EDIT_COMMAND_SCHEMA = {
  type: "array",
  description: "A list of edit commands to apply to the video composition",
  items: {
    type: "object",
    properties: {
      type: {
        type: "string",
        enum: [
          "addClip",
          "removeClip",
          "moveClip",
          "trimClip",
          "splitClip",
          "addTrack",
          "removeTrack",
          "setDuration",
          "updateClip",
        ],
      },
    },
    required: ["type"],
  },
} as const;
