import type { UiFile } from "./types";

export const utilitiesUi: UiFile = {
  "emi-calculator": {
    layout: "calculator", action: "Calculate EMI", working: "Calculating", live: true,
    empty: "Your monthly payment and what the loan costs in total.",
    next: ["loan-calculator", "mortgage-calculator", "sip-calculator"],
    fields: {
      amount: { label: "How much are you borrowing?", control: "money", slider: { min: 10000, max: 5000000, step: 10000 } },
      rate: { label: "Interest rate per year", control: "percent", slider: { min: 0, max: 30, step: 0.1 } },
      term: { label: "How long will you pay?", unitFrom: { key: "unit", per: { years: 1, months: 12 } }, slider: { min: 1, max: 360, step: 1 } },
      unit: { label: "Length in" },
      sched: { label: "Show the payment table", choices: { none: "Hide", yearly: "By year", monthly: "By month" } },
    },
  },
  "length-converter": {
    layout: "calculator", action: "Convert", working: "Converting", live: true, swap: ["from", "to"],
    input: { label: "Length", control: "line", start: "1", help: "Put one number per line to convert several." },
    empty: "Your length in the other unit.", next: ["area-converter", "weight-converter"],
    fields: { from: { label: "From" }, to: { label: "To" } },
  },
  "date-difference": {
    layout: "calculator", action: "Count the days", working: "Counting", live: true,
    input: { label: "Two dates", control: "pair", pair: { labels: ["From", "To"], date: true }, start: "{today}\n{today+30}" },
    empty: "The number of days between two dates.", next: ["working-days-calculator", "add-subtract-days"],
    fields: { inclusive: { label: "Count the last day too" } },
  },
  "luhn-checker": {
    layout: "check", action: "Check the number", working: "Checking", live: true,
    input: { label: "Card or ID number", control: "line", placeholder: "4111 1111 1111 1111", help: "Put one number per line to check several." },
    empty: "Whether the number is well formed, and which card network it belongs to.", next: ["iban-validator", "isbn-validator"],
  },
  "qr-code-generator": {
    layout: "generator", action: "Download QR code", working: "Drawing the code", live: true,
    input: { label: "Link or text", control: "line", placeholder: "https://example.com", start: "https://example.com" },
    empty: "A QR code people can scan with their phone camera.", next: ["wifi-qr-code", "contact-qr-code"],
    fields: { fg: { label: "Colour", control: "color" }, bg: { label: "Background", control: "color" }, size: { label: "Size", more: true, unit: "px", help: "0 lets it grow to any size without blurring." }, border: { label: "Empty space around it", more: true, control: "stepper", help: "Keep at least 4 so phones can read it." }, ecl: { more: true }, format: { more: true } },
  },
  "statistics-calculator": {
    layout: "calculator", action: "Work it out", working: "Working it out", live: true, key: "Mean",
    input: { label: "Your numbers", placeholder: "12, 7, 19, 7, 3", start: "12, 7, 19, 7, 3, 25, 14" },
    empty: "The average, the middle value, the spread and more.", next: ["average-calculator", "percentile-calculator"],
  },
};
