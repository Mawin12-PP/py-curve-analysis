import fs from "node:fs";
import { JSDOM } from "jsdom";
import { beforeEach, describe, expect, it } from "vitest";
import { initTabs, showTab } from "../src/ui/tabs";

const refSrc = fs.readFileSync("ref/index.html", "utf8");
const refHtmlPart = refSrc.slice(0, refSrc.indexOf("<script>"));
const appSrc = fs.readFileSync("index.html", "utf8");
const refDoc = new JSDOM(refHtmlPart).window.document;
const appDoc = new JSDOM(appSrc).window.document;

const ids = (s: string) => [...s.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
const persistIds = (d: Document) => [...d.querySelectorAll("[data-persist]")].map(e => e.id).sort();

describe("shell", () => {
  it("every ref element id exists", () => {
    const missing = ids(refHtmlPart).filter(id => !appDoc.getElementById(id));
    expect(missing).toEqual([]);
  });

  it("data-persist set matches ref", () => {
    expect(persistIds(appDoc)).toEqual(persistIds(refDoc));
  });

  it("default values match ref", () => {
    for (const el of refDoc.querySelectorAll<HTMLInputElement>("input[id], select[id]")) {
      const a = appDoc.getElementById(el.id) as HTMLInputElement;
      expect(a.tagName, el.id).toBe(el.tagName);
      expect(a.type, el.id).toBe(el.type);
      if (el.type === "checkbox") expect(a.checked, el.id).toBe(el.checked);
      else expect(a.value, el.id).toBe(el.value);
    }
    const refRadios = [...refDoc.querySelectorAll<HTMLInputElement>("input[name=bc]")].map(r => [r.value, r.checked]);
    const appRadios = [...appDoc.querySelectorAll<HTMLInputElement>("input[name=bc]")].map(r => [r.value, r.checked]);
    expect(appRadios).toEqual(refRadios);
    const opts = (d: Document, id: string) => [...(d.getElementById(id) as HTMLSelectElement).options].map(o => o.value);
    expect(opts(appDoc, "sec")).toEqual(opts(refDoc, "sec"));
    const seg = (d: Document, id: string) => [...d.querySelectorAll<HTMLElement>(`#${id} button`)].map(b => [b.dataset.v, b.classList.contains("on")]);
    expect(seg(appDoc, "segMethod")).toEqual(seg(refDoc, "segMethod"));
    expect(seg(appDoc, "segBC")).toEqual(seg(refDoc, "segBC"));
  });

  describe("tabs", () => {
    beforeEach(() => {
      document.body.innerHTML = new JSDOM(appSrc).window.document.body.innerHTML;
      initTabs();
    });

    it("has 4 accessible tabs", () => {
      const tabs = [...document.querySelectorAll('[role="tablist"] [role="tab"]')];
      expect(tabs.map(t => t.textContent!.replace(/^\d/, "").trim())).toEqual(["ข้อมูลนำเข้า", "พารามิเตอร์", "ผลลัพธ์", "สมการและทฤษฎี"]);
      for (const t of tabs) expect(document.getElementById(t.getAttribute("aria-controls")!)!.getAttribute("role")).toBe("tabpanel");
    });

    it("showTab hides other panels", () => {
      showTab("results");
      const vis = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')].filter(p => !p.hidden).map(p => p.id);
      expect(vis).toEqual(["panel-results"]);
      expect(document.getElementById("tab-results")!.getAttribute("aria-selected")).toBe("true");
    });

    it("arrow keys move between tabs", () => {
      document.getElementById("tab-input")!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      expect(document.getElementById("tab-params")!.getAttribute("aria-selected")).toBe("true");
      document.getElementById("tab-params")!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      expect(document.getElementById("tab-input")!.getAttribute("aria-selected")).toBe("true");
    });

    it("status bar is outside the tab panels", () => {
      expect(document.getElementById("status")!.closest('[role="tabpanel"]')).toBeNull();
    });

    it("run button is in the parameters tab, eqs in theory, toolbar in results", () => {
      expect(document.getElementById("run")!.closest('[role="tabpanel"]')!.id).toBe("panel-params");
      expect(document.getElementById("eqs")!.closest('[role="tabpanel"]')!.id).toBe("panel-theory");
      expect(document.getElementById("segMethod")!.closest('[role="tabpanel"]')!.id).toBe("panel-results");
      expect(document.getElementById("gtable")!.closest('[role="tabpanel"]')!.id).toBe("panel-input");
    });
  });
});
