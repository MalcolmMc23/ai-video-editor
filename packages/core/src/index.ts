// Types
export type {
  Composition,
  Track,
  Clip,
  MediaAsset,
} from './types/composition';
export { createDefaultComposition, createClip } from './types/composition';

// Store
export { useEditorStore } from './store/editorStore';
export type { EditorState, EditorActions } from './store/editorStore';

// AI
export type { EditCommand } from './ai/commands';
export { EDIT_COMMAND_SCHEMA } from './ai/commands';
export { serializeTimelineForAI } from './ai/serializeContext';
export { executeCommands } from './ai/executeCommands';
