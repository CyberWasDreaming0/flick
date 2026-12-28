import type { UiFile } from "./types";

export const socialUi: UiFile = {
  "instagram-post-maker": {
    layout: "visual", action: "Download post", working: "Drawing your post", live: true,
    input: { label: "Headline", control: "line", more: "Add a photo", start: "Ship faster with Flick" },
    empty: "A square picture, ready to post.", next: ["instagram-story-maker", "caption-formatter"],
    fields: { bg: { label: "Background", control: "color" }, bg2: { label: "Fades into", control: "color", help: "Pick the same colour twice for a flat background." }, textColor: { label: "Text colour", control: "color" }, font: { label: "Font", choices: { sans: "Clean", serif: "Classic", mono: "Typewriter" } }, align: { more: true }, vertical: { more: true }, photoFit: { more: true }, darken: { label: "Darken the photo", more: true, unit: "%", control: "slider", slider: { min: 0, max: 90, step: 5 } } },
  },
};
