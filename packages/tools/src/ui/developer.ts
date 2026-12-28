import type { UiFile } from "./types";

export const developerUi: UiFile = {
  "json-formatter": {
    layout: "text", action: "Format JSON", working: "Formatting", live: true,
    input: { label: "Paste your JSON", placeholder: '{"name":"Ada","tags":["a","b"]}' },
    empty: "Your JSON, neatly indented. If something is broken, you'll see the line.",
    next: ["json-to-csv", "json-viewer"],
    fields: {
      mode: { label: "What to do", choices: { format: "Make readable", minify: "Make compact", validate: "Only check" } },
      indent: { label: "Indent with", showIf: { key: "mode", is: ["format"] } },
      sort: { label: "Sort keys A to Z", showIf: { key: "mode", is: ["format", "minify"] } },
    },
  },
};
