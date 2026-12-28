import type { UiFile } from "./types";

export const businessUi: UiFile = {
  "pos-bill-generator": {
    layout: "document", action: "Download bill", working: "Drawing the bill", live: true,
    empty: "A bill sized for 80 mm roll paper, as a PDF.",
    groups: [{ name: "Items", open: true }, { name: "Your shop", open: true }, { name: "Tax and discount" }, { name: "Bill details" }, { name: "UPI QR code and footer" }],
    start: { items: "", shop: "", address: "", billNo: "1", taxMode: "none", footer: "Thank you. Visit again!" },
    next: ["receipt-generator", "invoice-generator"],
    fields: {
      items: { label: "Items sold", group: "Items", required: true, control: "rows", columns: [{ label: "Item", placeholder: "Masala dosa" }, { label: "Qty", placeholder: "1", numeric: true, start: "1" }, { label: "Price each", placeholder: "90", numeric: true }] },
      currency: { label: "Currency", group: "Items", control: "select" },
      shop: { label: "Shop name", group: "Your shop", required: true, placeholder: "Corner Cafe" },
      phone: { label: "Phone", group: "Your shop", placeholder: "98765 43210" },
      address: { label: "Address", group: "Your shop", placeholder: "12 Market Road\nPune 411001" },
      gstin: { label: "GST number (GSTIN)", group: "Your shop", placeholder: "27AAPFU0939F1ZV", help: "Only if your shop is registered for GST." },
      taxMode: { label: "Tax", group: "Tax and discount", choices: { none: "No tax", exclusive: "Add to prices", inclusive: "Already in prices" } },
      taxRate: { label: "Tax rate", group: "Tax and discount", control: "percent", showIf: { key: "taxMode", is: ["exclusive", "inclusive"] } },
      splitGst: { label: "Show tax as CGST and SGST", group: "Tax and discount", showIf: { key: "taxMode", is: ["exclusive", "inclusive"] } },
      discount: { label: "Discount", group: "Tax and discount", placeholder: "50 or 10%", help: "An amount, or a percentage like 10%." },
      roundOff: { label: "Round the total to a whole number", group: "Tax and discount" },
      billNo: { label: "Bill number", group: "Bill details" },
      payment: { label: "Paid by", group: "Bill details" },
      date: { label: "Date", group: "Bill details", control: "date", help: "Leave empty for today." },
      time: { label: "Time", group: "Bill details", control: "time" },
      customer: { label: "Customer name", group: "Bill details", placeholder: "Asha Verma" },
      upi: { label: "Your UPI ID", group: "UPI QR code and footer", placeholder: "shop@upi", showIf: { key: "currency", is: ["INR"] }, help: "Adds a QR code the customer can scan to pay." },
      footer: { label: "Message at the bottom", group: "UPI QR code and footer" },
    },
  },
  "receipt-generator": {
    layout: "document", action: "Download receipt", working: "Drawing your receipt", live: true, groups: [{ name: "Receipt", open: true }, { name: "Tax and money" }],
    start: { details: "date: {today}" }, input: { label: "Receipt", control: "none" },
    empty: "A paid receipt as a PDF.", next: ["simple-bill-generator", "invoice-generator"],
    fields: { details: { label: "What was sold", group: "Receipt", required: true, control: "details", form: { items: "What was sold", columns: [{ label: "Item", placeholder: "Flat white" }, { label: "How many", numeric: true, start: "1" }, { label: "Price each", numeric: true, placeholder: "3.50" }], fields: [{ key: "from", label: "Your name or business", placeholder: "Corner Cafe\n4 Market Square", type: "area" }, { key: "to", label: "Customer", type: "area" }, { key: "number", label: "Receipt number", placeholder: "R-1001" }, { key: "date", label: "Date", type: "date" }, { key: "paidby", label: "Paid by", placeholder: "Card" }, { key: "notes", label: "Note", placeholder: "Thank you!" }] } },
      currency: { label: "Currency sign", group: "Tax and money" }, taxRate: { label: "Tax", unit: "%", group: "Tax and money" }, discount: { label: "Discount", group: "Tax and money", placeholder: "10% or 5.00" } },
  },
};
