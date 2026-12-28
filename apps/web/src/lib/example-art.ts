import type { ExampleFileKind, FileInput } from "@flick/core";

/** The picture behind "Try an example": hills at sunrise, drawn here, so there is no download and no licence to worry about. */
async function hills(type: "image/png" | "image/jpeg", name: string): Promise<FileInput | null> {
  const w = 1200, h = 800, c = document.createElement("canvas"), g = c.getContext("2d"); if (!g) return null; c.width = w; c.height = h;
  const fill = (y0: number, y1: number, ...stops: string[]) => { const x = g.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => x.addColorStop(i / (stops.length - 1), s)); return x; };
  g.fillStyle = fill(0, h * 0.75, "#2b4c8c", "#7f9fd0", "#f6c9a0", "#ffe9c9"); g.fillRect(0, 0, w, h);
  const sun = g.createRadialGradient(790, 370, 20, 790, 370, 320); sun.addColorStop(0, "#fff6df"); sun.addColorStop(0.16, "#ffe7b5"); sun.addColorStop(0.18, "rgba(255,220,160,.55)"); sun.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  const ridge = (base: number, high: number, seed: number, colour: string | CanvasGradient) => { g.fillStyle = colour; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, base - high * (0.5 + 0.3 * Math.sin(x / 170 + seed) + 0.14 * Math.sin(x / 61 + seed * 2.3) + 0.05 * Math.sin(x / 19 + seed * 5))); g.lineTo(w, h); g.fill(); };
  ridge(520, 190, 0.6, fill(330, 560, "#8aa0c4", "#c9b4b4")); ridge(590, 170, 2.4, fill(420, 640, "#5a769f", "#9d97a8")); ridge(670, 170, 4.4, fill(500, 720, "#33557a", "#5d6f86"));
  ridge(790, 190, 5.9, fill(600, h, "#1f3f4f", "#142b35"));
  for (let i = 0; i < 46; i++) { const x = (i * 263) % w, base = 760 + ((i * 47) % 60), t = 60 + ((i * 31) % 70); g.fillStyle = i % 3 ? "#10252d" : "#17333c"; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, base - t + k * t * 0.2); g.lineTo(x - t * (0.12 + k * 0.05), base - t + (k + 1.7) * t * 0.22); g.lineTo(x + t * (0.12 + k * 0.05), base - t + (k + 1.7) * t * 0.22); g.fill(); } }
  g.strokeStyle = "#1e3350"; g.lineWidth = 3; for (const [x, y, s] of [[300, 210, 16], [350, 238, 12], [262, 248, 11]] as const) { g.beginPath(); g.moveTo(x - s, y - s * 0.4); g.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y); g.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y - s * 0.4); g.stroke(); }
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, type, 0.92)); if (!b) return null; const bytes = new Uint8Array(await b.arrayBuffer()); return { name, type, size: bytes.length, bytes };
}
const JOBS: Partial<Record<ExampleFileKind, () => Promise<FileInput | null>>> = { png: () => hills("image/png", "hills.png"), "png-large": () => hills("image/png", "hills.png"), "jpeg-photo": () => hills("image/jpeg", "hills.jpg") };
/** The page's own sample where it has a nicer one, otherwise the plain one the tests use. */
export async function pageExample(kind: ExampleFileKind): Promise<FileInput> { return (await JOBS[kind]?.()) ?? (await import("@flick/tools/src/example-files")).exampleFile(kind); }
