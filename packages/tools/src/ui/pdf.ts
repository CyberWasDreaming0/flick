import type { UiFile } from "./types";

export const pdfUi: UiFile = {
  "pdf-merge": {
    layout: "file", action: "Merge PDFs", working: "Joining your PDFs",
    input: { label: "Drop the PDFs you want to join", more: "Add more PDFs" },
    empty: "One PDF with all your pages, in the order you choose.",
    next: ["pdf-compress", "pdf-add-page-numbers", "pdf-reorder-pages"],
  },
  "pdf-delete-pages": {
    layout: "file", action: "Delete these pages", working: "Removing pages",
    input: { label: "Drop a PDF to take pages out of" }, picker: { kind: "pages", key: "pages" },
    empty: "The same PDF without the pages you pick.", next: ["pdf-reorder-pages", "pdf-compress"],
    fields: { pages: { label: "Pages to delete", required: true, placeholder: "2, 5-7", help: "Press the pages above, or type their numbers." } },
  },
  "pdf-reorder-pages": {
    layout: "visual", action: "Download PDF", working: "Putting the pages in order", live: true,
    input: { label: "Drop the PDF you want to reorder" }, picker: { kind: "order", key: "order" },
    empty: "The same PDF with its pages in your order.", next: ["pdf-delete-pages", "pdf-add-page-numbers"],
    fields: { order: { label: "New order", placeholder: "3, 1, 2", help: "Pages you leave out are dropped." } },
  },
  "pdf-page-counter": {
    layout: "check", action: "Count pages", working: "Counting pages", live: true,
    input: { label: "Drop the PDFs you want to count", more: "Add more PDFs" },
    empty: "How many pages each PDF has, and their paper size.", next: ["pdf-merge", "pdf-word-counter"],
  },
};
