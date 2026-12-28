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
  "image-cropper": {
    layout: "visual", action: "Download picture", working: "Cropping", live: true, each: true,
    input: { label: "Drop a picture to crop", more: "Add more pictures" }, picker: { kind: "box", x: "x", y: "y", w: "w", h: "h", when: { key: "mode", is: ["rect"] } },
    empty: "Just the part of the picture you want.", next: ["image-resizer", "image-compressor"],
    fields: { mode: { label: "How to crop", choices: { ratio: "Set shape", rect: "Draw it" } }, ratio: { label: "Shape", showIf: { key: "mode", is: ["ratio"] } }, x: { label: "From left", unit: "px", more: true, showIf: { key: "mode", is: ["rect"] } }, y: { label: "From top", unit: "px", more: true, showIf: { key: "mode", is: ["rect"] } }, w: { label: "Width", unit: "px", more: true, showIf: { key: "mode", is: ["rect"] } }, h: { label: "Height", unit: "px", more: true, showIf: { key: "mode", is: ["rect"] } } },
  },
  "blur-redact-image": {
    layout: "visual", action: "Download picture", working: "Hiding the areas", live: true, each: true,
    input: { label: "Drop a picture with something to hide", more: "Add more pictures" }, picker: { kind: "boxes", key: "regions" },
    empty: "The same picture with the private parts covered.", next: ["pixelate-region", "remove-image-metadata"],
    fields: { mode: { label: "Hide with", choices: { box: "Solid box", blur: "Blur" }, help: "A solid box is safest. Some blurs can be undone." }, color: { label: "Box colour", control: "color", showIf: { key: "mode", is: ["box"] } }, radius: { label: "Blur strength", control: "slider", slider: { min: 1, max: 100, step: 1 }, showIf: { key: "mode", is: ["blur"] } }, regions: { label: "Exact areas", more: true, help: "One per line: left, top, width, height." }, format: { label: "Save as", more: true } },
  },
};
