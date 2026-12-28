import type { FieldUi, ToolUi } from "@flick/core";

/** What a category file says about one tool. Labels and choices are renamed here; keys, values and defaults stay in the tool, so presets, workflows and saved links keep working. */
export interface UiEntry extends ToolUi {
  /** Options in the order they should be shown. */
  fields?: Record<string, FieldUi & { label?: string; choices?: Record<string, string> }>;
}
export type UiFile = Record<string, UiEntry>;
