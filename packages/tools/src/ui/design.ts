import type { UiFile } from "./types";

export const designUi: UiFile = {
  "css-button-generator": {
    layout: "visual", action: "Copy CSS", working: "Styling the button", live: true, preview: "button",
    empty: "A button style to paste into your site.", next: ["box-shadow-generator"],
    fields: { style: { label: "Style" }, color: { label: "Colour", control: "color" }, radius: { label: "Round corners", control: "slider", slider: { min: 0, max: 40, step: 1 }, unit: "px" }, py: { label: "Height", control: "slider", slider: { min: 2, max: 30, step: 1 }, unit: "px" }, pxx: { label: "Width", control: "slider", slider: { min: 4, max: 60, step: 1 }, unit: "px" } },
  },
  "css-gradient-generator": {
    layout: "visual", action: "Copy CSS", working: "Mixing colours", live: true, preview: "background",
    empty: "A smooth blend of colours to paste into your site.", next: ["mesh-gradient-generator"],
    fields: { stops: { label: "Colours", control: "colors" }, type: { label: "Shape" }, angle: { label: "Direction", control: "slider", slider: { min: 0, max: 360, step: 5 }, unit: "°", showIf: { key: "type", is: ["linear", "conic"] } }, shape: { label: "Round or oval", more: true, showIf: { key: "type", is: ["radial"] } }, pos: { label: "Centre", more: true, showIf: { key: "type", is: ["radial", "conic"] } } },
  },
};
