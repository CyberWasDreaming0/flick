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
};
