import type { UiFile } from "./types";

export const securityUi: UiFile = {
  "password-generator": {
    layout: "generator", action: "Make another", working: "Making a password", live: true,
    empty: "A new random password.",
    start: { count: 1 },
    next: ["password-strength-checker", "passphrase-generator"],
    fields: {
      length: { label: "Length", unit: "characters", control: "slider", slider: { min: 8, max: 64, step: 1, ends: ["Shorter", "Safer"] } },
      upper: { label: "Capitals", control: "chip", group: "Include" },
      digits: { label: "Numbers", control: "chip", group: "Include" },
      symbols: { label: "Symbols", control: "chip", group: "Include" },
      ambiguous: { label: "Leave out look-alikes such as 0 and O, 1 and l", more: true },
      count: { label: "How many at once", control: "stepper" },
    },
  },
  "password-strength-checker": {
    layout: "check", action: "Check password", working: "Checking", live: true,
    input: { label: "Type a password to test", placeholder: "Your password", control: "secret" },
    empty: "How strong it is, how fast it could be guessed, and how to fix it.",
    next: ["password-generator", "passphrase-generator"],
  },
};
