import fs from "node:fs";
import { JSDOM } from "jsdom";
import { vi } from "vitest";
import type { Capture, Scenario } from "./types";
import { driveDom, installDownloadCapture, katexStub, newSinks, plotlyStub, type Sinks } from "./drive";

const APP_BODY = new JSDOM(fs.readFileSync("index.html", "utf8")).window.document.body.innerHTML;

export type AppHandle = {
  sinks: Sinks;
  mod: {
    S: typeof import("../../src/state").S;
    loadWorkbookBytes: typeof import("../../src/ui/file-panel").loadWorkbookBytes;
    tabs: typeof import("../../src/ui/tabs");
    lib: typeof import("../../src/ui/libs").lib;
    report: typeof import("../../src/ui/report-panel");
  };
};

/** Fresh copy of the new app in the vitest jsdom document (fresh modules, fresh DOM, optional seeded storage). */
export async function loadApp(seed?: Record<string, string>): Promise<AppHandle> {
  vi.resetModules();
  localStorage.clear();
  if (seed) for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
  document.body.innerHTML = APP_BODY.replace(/<script[\s\S]*?<\/script>/g, "");
  const sinks = newSinks();
  installDownloadCapture(window, sinks);
  const libs = await import("../../src/ui/libs");
  libs.lib.Plotly = plotlyStub(sinks);
  libs.lib.katex = katexStub(sinks);
  await import("../../src/main");
  const { S } = await import("../../src/state");
  const { loadWorkbookBytes } = await import("../../src/ui/file-panel");
  const tabs = await import("../../src/ui/tabs");
  const report = await import("../../src/ui/report-panel");
  return { sinks, mod: { S, loadWorkbookBytes, tabs, lib: libs.lib, report } };
}

export async function driveApp(s: Scenario, seed?: Record<string, string>): Promise<Capture & { app: AppHandle }> {
  const app = await loadApp(seed);
  const cap = await driveDom(window, app.sinks, s, app.mod.loadWorkbookBytes);
  await app.mod.report.lastReport;
  cap.R = app.mod.S.R;
  cap.win = window;
  return { ...cap, app };
}
