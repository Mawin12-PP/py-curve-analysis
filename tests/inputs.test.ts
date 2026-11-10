import { beforeAll, describe, expect, it } from "vitest";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { loadApp } from "./helpers/app-harness";
import { makeWorkbook } from "./fixtures/workbooks";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

const FILES = [
  { name: "clean.xlsx", data: makeWorkbook({ kind: "xlsx", dirty: false }) },
  { name: "dirty.xlsx", data: makeWorkbook({ kind: "xlsx", dirty: true }) },
  { name: "dirty.csv", data: makeWorkbook({ kind: "csv", dirty: true }) },
];

const fire = (el: Element, type: string) => el.dispatchEvent(new (el.ownerDocument.defaultView as any).Event(type, { bubbles: true }));
function set(doc: Document, id: string, v: string | boolean) {
  const el = doc.getElementById(id) as HTMLInputElement;
  if (el.type === "checkbox") el.checked = !!v; else el.value = String(v);
  fire(el, "input"); fire(el, "change");
}

/** Observable state of the input tabs, independent of markup/styling. */
function snapshot(doc: Document, S: any) {
  const opts = (id: string) => [...(doc.getElementById(id) as HTMLSelectElement).options].map(o => [o.value, o.textContent]);
  const rows = [...doc.querySelectorAll("#preview table.pv tbody tr")].map(tr => ({
    cls: tr.className,
    cells: [...tr.querySelectorAll("td")].slice(3).map(td => [td.textContent, td.getAttribute("title")]),
    rn: tr.querySelector("td.rn")!.textContent,
    h: (tr.querySelector("input[name=pvH]") as HTMLInputElement).checked,
    d: (tr.querySelector("input[name=pvD]") as HTMLInputElement).checked,
  }));
  const gt = [...doc.querySelectorAll("#gtable table.gt tbody tr")].map(tr => ({
    on: (tr.querySelector(".gOn") as HTMLInputElement).checked, rowOn: tr.classList.contains("on"),
    text: [...tr.querySelectorAll("td")].slice(1, 4).map(td => td.textContent), z: (tr.querySelector(".gZ") as HTMLInputElement).value,
  }));
  const msg = doc.querySelector("#status .msg");
  return {
    head: [...doc.querySelectorAll("#preview thead th")].slice(3).map(th => th.textContent),
    rows, more: doc.querySelector("#preview > .hint")?.textContent ?? null,
    fCol: opts("fCol"), lvCol: opts("lvCol"), rgFrom: opts("rgFrom"), fColV: (doc.getElementById("fCol") as HTMLSelectElement).value,
    gt, gauges: JSON.parse(JSON.stringify(S.gauges)),
    status: msg ? [[...msg.classList].join(" "), msg.textContent] : null,
    hdr: (doc.getElementById("hdrRow") as HTMLInputElement).value, d1: (doc.getElementById("d1Row") as HTMLInputElement).value,
    sheet: opts("sheet"),
  };
}

async function both(file: { name: string; data: Uint8Array }) {
  const r = ref.fresh();
  r.loadFile(file.name, file.data);
  const app = await loadApp();
  app.mod.loadWorkbookBytes(file.name, file.data);
  return {
    r, app,
    refSnap: () => snapshot(r.win.document, r.win.eval("S")),
    appSnap: () => snapshot(document, app.mod.S),
    act: (f: (doc: Document) => void) => { f(r.win.document); f(document); },
  };
}

describe("input tab behaviour matches ref", () => {
  for (const file of FILES) {
    it(`load + preview + columns — ${file.name}`, async () => {
      const b = await both(file);
      const rs = b.refSnap();
      expect(rs.rows.length).toBeGreaterThan(50);
      expect(rs.gt.length).toBe(9);
      expect(b.appSnap()).toEqual(rs);
    });

    it(`range select, depth fill, gauge edits — ${file.name}`, async () => {
      const b = await both(file);
      b.act(d => { set(d, "rgFrom", "6"); set(d, "rgTo", "2"); (d.getElementById("rgApply") as HTMLElement).click(); });
      expect(b.appSnap()).toEqual(b.refSnap());
      b.act(d => { set(d, "depthOffset", "0.015"); (d.getElementById("fillDepth") as HTMLElement).click(); });
      expect(b.appSnap()).toEqual(b.refSnap());
      b.act(d => {
        const z = d.querySelector('#gtable .gZ[data-j="4"]') as HTMLInputElement; z.value = "0.33"; fire(z, "change");
        const on = d.querySelector('#gtable .gOn[data-j="5"]') as HTMLInputElement; on.checked = false; fire(on, "change");
      });
      expect(b.appSnap()).toEqual(b.refSnap());
      b.act(d => (d.getElementById("rgClear") as HTMLElement).click());
      expect(b.appSnap()).toEqual(b.refSnap());
    });

    it(`header / first-data row via preview radios and inputs — ${file.name}`, async () => {
      const b = await both(file);
      b.act(d => { set(d, "rgFrom", "3"); set(d, "rgTo", "8"); (d.getElementById("rgApply") as HTMLElement).click(); });
      b.act(d => { const r = d.querySelector('#preview input[name=pvD][data-r="5"]') as HTMLInputElement; r.checked = true; fire(r, "change"); });
      expect(b.appSnap()).toEqual(b.refSnap());
      // Review Focus 3: gauge keys follow the header row, so ticks disappear when the header row moves
      b.act(d => { const r = d.querySelector('#preview input[name=pvH][data-r="2"]') as HTMLInputElement; r.checked = true; fire(r, "change"); });
      expect(b.appSnap()).toEqual(b.refSnap());
      b.act(d => set(d, "hdrRow", "1"));
      expect(b.appSnap()).toEqual(b.refSnap());
    });
  }

  it("sheet switch and file re-load keep per-file F/LVDT columns", async () => {
    const b = await both(FILES[0]);
    b.act(d => { set(d, "fCol", "1"); set(d, "lvCol", "2"); });
    b.act(d => set(d, "sheet", "Notes"));
    expect(b.appSnap()).toEqual(b.refSnap());
    b.act(d => set(d, "sheet", "Data"));
    expect(b.appSnap()).toEqual(b.refSnap());
    b.r.loadFile(FILES[0].name, FILES[0].data); b.app.mod.loadWorkbookBytes(FILES[0].name, FILES[0].data);
    expect(b.appSnap()).toEqual(b.refSnap());
  });

  it("section output matches ref for every section type", async () => {
    const b = await both(FILES[0]);
    const cases: Record<string, string>[] = [
      { sec: "hollow", Ep: "200", D: "60", t: "3" }, { sec: "hollow", Ep: "70", D: "25.4", t: "13" },
      { sec: "solid", Ep: "30", D: "120" }, { sec: "custom", Ep: "200", Iin: "2.536e-8" }, { sec: "custom", Ep: "", Iin: "abc" },
    ];
    const secOut = (d: Document) => d.getElementById("secOut")!.textContent!.replace(/\s+/g, " ").replace(/\(.*\)$/, "").trim();
    const vis = (d: Document) => ["wD", "wt", "wI"].map(id => (d.getElementById(id) as HTMLElement).style.display);
    for (const c of cases) {
      b.act(d => { for (const [k, v] of Object.entries(c)) set(d, k, v); });
      expect(secOut(document), JSON.stringify(c)).toBe(secOut(b.r.win.document));
      expect(vis(document)).toEqual(vis(b.r.win.document));
    }
  });

  it("bc radio and toolbar stay in sync", async () => {
    const b = await both(FILES[0]);
    const state = (d: Document) => ({
      radio: (d.querySelector("input[name=bc]:checked") as HTMLInputElement).value,
      seg: [...d.querySelectorAll("#segBC button.on")].map(x => (x as HTMLElement).dataset.v),
      m: [...d.querySelectorAll("#segMethod button.on")].map(x => (x as HTMLElement).dataset.v),
    });
    b.act(d => { const r = d.querySelector('input[name=bc][value="3"]') as HTMLInputElement; r.checked = true; fire(r, "change"); });
    expect(state(document)).toEqual(state(b.r.win.document));
    b.act(d => (d.querySelector('#segBC button[data-v="2"]') as HTMLElement).click());
    b.act(d => (d.querySelector('#segMethod button[data-v="cub"]') as HTMLElement).click());
    expect(state(document)).toEqual(state(b.r.win.document));
    expect(state(document)).toEqual({ radio: "2", seg: ["2"], m: ["cub"] });
  });
});
