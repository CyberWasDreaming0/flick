import type { UiFile } from "./types";

export const imagesUi: UiFile = {
  "image-compressor": {
    layout: "file", action: "Compress images", working: "Making your images smaller",
    input: { label: "Drop the images you want to make smaller", more: "Add more images" },
    empty: "The same pictures in smaller files, ready to email or upload.",
    next: ["image-resizer", "image-converter", "remove-image-metadata"],
    fields: {
      quality: { label: "Quality", control: "slider", slider: { min: 10, max: 100, step: 1, ends: ["Smaller file", "Better picture"] }, help: "75 looks the same to most people." },
      format: { label: "Save as", more: true, choices: { keep: "Same type as the original", auto: "Pick for me: WebP where possible", "image/jpeg": "JPG", "image/webp": "WebP", "image/png": "PNG with fewer colours" } },
      maxWidth: { label: "Shrink pictures wider than", more: true, unit: "px", blank: 0, placeholder: "Keep the size", help: "Leave empty to keep the size. 1920 fills most screens." },
    },
  },
};
