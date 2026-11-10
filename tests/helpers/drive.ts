import type { Capture, PlotCapture, Scenario } from "./types";

/** Mutable sinks that the Plotly / KaTeX / download stubs write into. */
export type Sinks = {
  plots: Record<string, PlotCapture>;
  plotOrder: string[];
  tex: string[];
  downloads: { name: string; text: string }[];
  /** figures rendered with Plotly.toImage (report) */
  images: { fig: any; opts: any }[];
};

export const newSinks = (): Sinks => ({ plots: {}, plotOrder: [], tex: [], downloads: [], images: [] });

export const plotlyStub = (sinks: Sinks) => ({
  newPlot(id: string | HTMLElement, data: unknown[], layout: unknown, config: unknown) {
    const key = typeof id === "string" ? id : (id as HTMLElement).id;
    sinks.plots[key] = structuredClone({ data, layout, config });
    sinks.plotOrder.push(key);
    return Promise.resolve();
  },
  Plots: { resize() { return Promise.resolve(); } },
  toImage(fig: unknown, opts: unknown) { sinks.images.push({ fig, opts }); return Promise.resolve("data:image/png;base64,AA=="); },
  purge() {},
});

export const katexStub = (sinks: Sinks) => ({
  renderToString(s: string) { sinks.tex.push(s); return `<span class="katex-stub">${s.replace(/[&<>]/g, "")}</span>`; },
});

/** Replace Blob / object URLs / anchor clicks so CSV downloads are captured as text. */
export function installDownloadCapture(win: any, sinks: Sinks): void {
  class CaptureBlob {
    parts: unknown[]; type: string;
    constructor(parts: unknown[], opts?: { type?: string }) { this.parts = parts; this.type = opts?.type ?? ""; }
  }
  win.Blob = CaptureBlob;
  const urls = new Map<string, CaptureBlob>();
  let n = 0;
  win.URL.createObjectURL = (b: CaptureBlob) => { const u = "blob:capture/" + (n++); urls.set(u, b); return u; };
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
    const b = urls.get(this.href);
    if (b) sinks.downloads.push({ name: this.download, text: b.parts.map(String).join("") });
  };
}

const fire = (el: Element, type: string) => el.dispatchEvent(new (el.ownerDocument.defaultView as any).Event(type, { bubbles: true }));

function setValue(doc: Document, id: string, v: string | boolean): void {
  const el = doc.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  if (!el) throw new Error("no element #" + id);
  if (el instanceof (doc.defaultView as any).HTMLInputElement && (el as HTMLInputElement).type === "checkbox") (el as HTMLInputElement).checked = !!v;
  else el.value = String(v);
  fire(el, "input");
  fire(el, "change");
}

const ROW_IDS = ["hdrRow", "d1Row"];

/**
 * Drive a page (Ref or new app) through a scenario using only DOM interactions,
 * except for loading the workbook, which `loadFile` performs.
 */
export async function driveDom(win: any, sinks: Sinks, s: Scenario, loadFile: (name: string, data: Uint8Array) => void): Promise<Capture> {
  const doc: Document = win.document;
  loadFile(s.file.name, s.file.data);
  if (s.sheet !== undefined) setValue(doc, "sheet", s.sheet);
  for (const id of ROW_IDS) if (id in s.values) setValue(doc, id, s.values[id]);
  for (const [id, v] of Object.entries(s.values)) if (!ROW_IDS.includes(id)) setValue(doc, id, v);
  for (const [jStr, g] of Object.entries(s.gauges)) {
    const on = doc.querySelector(`#gtable .gOn[data-j="${jStr}"]`) as HTMLInputElement;
    if (!on) throw new Error("no gauge checkbox for column " + jStr);
    on.checked = g.on; fire(on, "change");
    if (g.z !== undefined) {
      const z = doc.querySelector(`#gtable .gZ[data-j="${jStr}"]`) as HTMLInputElement;
      z.value = String(g.z); fire(z, "change");
    }
  }
  (doc.querySelector(`#segMethod button[data-v="${s.method}"]`) as HTMLElement).click();
  (doc.querySelector(`#segBC button[data-v="${s.bc}"]`) as HTMLElement).click();
  (doc.getElementById("run") as HTMLElement).click();
  await Promise.resolve();
  const nDl = sinks.downloads.length;
  (doc.getElementById("expProf") as HTMLElement).click();
  (doc.getElementById("expPy") as HTMLElement).click();
  const dl = sinks.downloads.slice(nDl);
  return collectCapture(win, sinks, dl);
}

export function collectCapture(win: any, sinks: Sinks, dl: { name: string; text: string }[] = []): Capture {
  const doc: Document = win.document;
  const msg = doc.querySelector("#status .msg");
  const kind = msg ? [...msg.classList].find(c => c !== "msg") ?? "" : "";
  const storage: Record<string, string> = {};
  for (let i = 0; i < win.localStorage.length; i++) { const k = win.localStorage.key(i)!; storage[k] = win.localStorage.getItem(k)!; }
  const prof = dl.find(d => d.name.includes("_profile_")), py = dl.find(d => d.name.includes("_py_"));
  return {
    status: { kind, text: msg ? msg.textContent ?? "" : "" },
    resBodyText: doc.getElementById("resBody")?.textContent ?? "",
    R: null,
    csvProfile: prof ? prof.text : null,
    csvPy: py ? py.text : null,
    csvNames: dl.map(d => d.name),
    plots: sinks.plots,
    plotOrder: sinks.plotOrder,
    tex: sinks.tex,
    tableText: doc.getElementById("tbl")?.textContent ?? "",
    storage,
  };
}
