import type { UiFile } from "./types";

export const mediaUi: UiFile = {
  "audio-trimmer": {
    layout: "visual", action: "Trim audio", working: "Cutting the sound",
    input: { label: "Drop the sound you want to cut", more: "Add more sounds" }, picker: { kind: "trim", start: "start", end: "end" },
    empty: "Only the part you keep.", next: ["audio-fade-in-out", "audio-joiner"],
    fields: { start: { label: "Start", unit: "s", more: true }, end: { label: "End", unit: "s", more: true, blank: 0, placeholder: "The end" }, bits: { label: "WAV quality", more: true } },
  },
  "audio-tone-generator": {
    layout: "generator", action: "Download tone", working: "Making the tone", live: true,
    empty: "A steady tone at the pitch you choose.", next: ["audio-frequency-sweep"],
    fields: { freq: { label: "Pitch", unit: "Hz", control: "slider", slider: { min: 40, max: 2000, step: 10, ends: ["Low", "High"] }, help: "440 is the note A." }, wave: { label: "Sound", choices: { sine: "Smooth", square: "Buzzy", sawtooth: "Bright", triangle: "Soft" } }, seconds: { label: "Length", unit: "s", control: "stepper" }, amp: { label: "Volume", more: true }, rate: { more: true }, bits: { label: "WAV quality", more: true } },
  },
};
