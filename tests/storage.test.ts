import fs from "node:fs";
import { JSDOM } from "jsdom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadRef } from "./helpers/ref-harness";
import { OK_SCENARIOS } from "./fixtures/scenarios";
import { S } from "../src/state";
import { loadInputs, saveInputs } from "../src/storage";

const body = new JSDOM(fs.readFileSync("index.html", "utf8")).window.document.body.innerHTML;
const rich = OK_SCENARIOS.find(s => s.name === "cub-flip-tareAll")!;

const persistEls = (d: Document) => [...d.querySelectorAll<HTMLInputElement>("[data-persist]")];
const valueOf = (el: HTMLInputElement) => el.type === "checkbox" ? el.checked : el.value;

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = body;
  S.gauges = {}; S.bc = 1; S.method = "poly";
});

describe("storage compatibility with ref", () => {
  it("loads values written by ref", async () => {
    const ref = await loadRef();
    const cap = await ref.drive({ ...rich, values: { ...rich.values, pyFmin: "5", lastRow: "120", Iin: "1e-8" } });
    for (const [k, v] of Object.entries(cap.storage)) localStorage.setItem(k, v);
    loadInputs();
    const refDoc: Document = cap.win.document;
    for (const el of persistEls(document)) {
      if (el.id === "fCol" || el.id === "lvCol") continue;   // restored per file by renderColumns()
      expect(valueOf(el), el.id).toBe(valueOf(refDoc.getElementById(el.id) as HTMLInputElement));
    }
    expect(S.gauges).toEqual(JSON.parse(JSON.stringify(cap.win.eval("S.gauges"))));
    expect(S.bc).toBe(cap.win.eval("S.bc"));
    expect(S.method).toBe(cap.win.eval("S.method"));
    const radio = document.querySelector<HTMLInputElement>("input[name=bc]:checked")!;
    expect(+radio.value).toBe(S.bc);
    expect(document.querySelector(`#segMethod button[data-v="${S.method}"]`)!.classList.contains("on")).toBe(true);
  });

  it("writes identical keys and values", async () => {
    const ref = await loadRef();
    const cap = await ref.drive(rich);
    const refDoc: Document = cap.win.document;
    for (const el of persistEls(document)) {
      const r = refDoc.getElementById(el.id) as HTMLInputElement;
      if (el.type === "checkbox") el.checked = r.checked;
      else if (el.tagName === "SELECT" && !(el as unknown as HTMLSelectElement).options.length) el.innerHTML = `<option value="${r.value}">x</option>`;
      el.value = el.type === "checkbox" ? el.value : r.value;
    }
    S.bc = rich.bc; S.method = rich.method;
    saveInputs();
    const expected = Object.fromEntries(Object.entries(cap.storage).filter(([k]) =>
      k === "pya:bc" || k === "pya:method" || persistEls(document).some(e => "pya:" + e.id === k)));
    const got: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; got[k] = localStorage.getItem(k)!; }
    expect(got).toEqual(expected);
  });

  it("does not throw when storage is blocked", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    const spy2 = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(() => { loadInputs(); saveInputs(); }).not.toThrow();
    expect((document.getElementById("L") as HTMLInputElement).value).toBe("0.9");
    spy.mockRestore(); spy2.mockRestore();
  });
});
