import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import * as XLSX from "xlsx";
import type { Capture, Scenario } from "./types";
import { driveDom, installDownloadCapture, katexStub, newSinks, plotlyStub, type Sinks } from "./drive";

const REF_PATH = path.resolve(process.cwd(), "ref/index.html");

/** ref/index.html with CDN <script src> / <link> removed (libraries are injected instead). */
export function refHtml(): string {
  return fs.readFileSync(REF_PATH, "utf8")
    .replace(/<script\s+src="[^"]*"><\/script>/g, "")
    .replace(/<link[^>]*>/g, "");
}

export type RefHandle = {
  window: any;
  sinks: Sinks;
  /** evaluate an expression inside the Ref page's global scope */
  eval<T = any>(expr: string): T;
  /** run a scenario on a fresh Ref page (optionally with pre-seeded localStorage) */
  drive(s: Scenario, seed?: Record<string, string>): Promise<Capture>;
  /** a fresh Ref page plus its workbook loader, for step-by-step tests */
  fresh(seed?: Record<string, string>): { win: any; sinks: Sinks; loadFile: (name: string, data: Uint8Array) => void };
};

function makeWindow(seed?: Record<string, string>) {
  const sinks = newSinks();
  const dom = new JSDOM(refHtml(), {
    runScripts: "dangerously",
    url: "http://localhost/",
    pretendToBeVisual: true,
    beforeParse(win: any) {
      win.XLSX = XLSX;
      win.Plotly = plotlyStub(sinks);
      win.katex = katexStub(sinks);
      installDownloadCapture(win, sinks);
      if (seed) for (const [k, v] of Object.entries(seed)) win.localStorage.setItem(k, v);
    },
  });
  return { win: dom.window as any, sinks };
}

/** Load the Ref workbook exactly like its FileReader handler (ref/index.html:442-445). */
function refLoadFile(win: any) {
  return (name: string, data: Uint8Array) => {
    win.__bytes = data;
    win.__name = name;
    win.eval(`S.wb = XLSX.read(new Uint8Array(__bytes), { type:"array" });
      S.fileName = __name.replace(/\\.[^.]+$/, "");
      $("sheet").innerHTML = S.wb.SheetNames.map(n => \`<option>\${esc(n)}</option>\`).join("");
      selectSheet(S.wb.SheetNames[0]);`);
  };
}

export async function loadRef(): Promise<RefHandle> {
  const base = makeWindow();
  return {
    window: base.win,
    sinks: base.sinks,
    eval: (expr: string) => base.win.eval(expr),
    async drive(s: Scenario, seed?: Record<string, string>) {
      const { win, sinks } = makeWindow(seed);
      const cap = await driveDom(win, sinks, s, refLoadFile(win));
      cap.R = win.eval("S.R");
      cap.win = win;
      return cap;
    },
    fresh(seed?: Record<string, string>) {
      const { win, sinks } = makeWindow(seed);
      return { win, sinks, loadFile: refLoadFile(win) };
    },
  };
}
