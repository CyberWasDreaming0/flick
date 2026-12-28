import type { UiFile } from "./types";

export const pdfUi: UiFile = {
  "pdf-merge": {
    layout: "file", action: "Merge PDFs", working: "Joining your PDFs",
    input: { label: "Drop the PDFs you want to join", more: "Add more PDFs" },
    empty: "One PDF with all your pages, in the order you choose.",
    next: ["pdf-compress", "pdf-add-page-numbers", "pdf-reorder-pages"],
  },
};
