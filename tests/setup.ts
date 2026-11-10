import { vi } from "vitest";

// The real Plotly bundle needs a browser canvas; tests swap in capturing stubs via src/ui/libs.ts.
vi.mock("plotly.js-dist-min", () => ({ default: {} }));

// PDF libraries: shared spies (reset per test file by vitest's module isolation).
const pdfMocks = vi.hoisted(() => {
  const calls: { addImage: unknown[][]; addPage: unknown[][]; save: string[]; toJpeg: unknown[][]; order: string[] } =
    { addImage: [], addPage: [], save: [], toJpeg: [], order: [] };
  const state = { toJpegImpl: async (..._a: unknown[]) => "data:image/jpeg;base64,AA==" };
  return { calls, state };
});
(globalThis as any).__pdfMocks = pdfMocks;
vi.mock("html-to-image", () => ({
  getFontEmbedCSS: async () => "",
  toJpeg: async (...a: unknown[]) => { pdfMocks.calls.toJpeg.push(a); pdfMocks.calls.order.push("toJpeg"); return pdfMocks.state.toJpegImpl(...a); },
}));
vi.mock("jspdf", () => ({
  jsPDF: class {
    addImage(...a: unknown[]) { pdfMocks.calls.addImage.push(a); }
    addPage(...a: unknown[]) { pdfMocks.calls.addPage.push(a); }
    save(name: string) { pdfMocks.calls.save.push(name); }
  },
}));

// jsdom does not implement scrolling or printing.
if (typeof window !== "undefined") {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  window.print = () => {};
}
