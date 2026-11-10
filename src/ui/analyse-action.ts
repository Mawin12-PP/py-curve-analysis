/* Ported from ref/index.html:702-766, 796-811, 971-992 — run analysis, render, export. */
import { collect } from "../analysis/collect";
import { profileCsv, pyCsv } from "../analysis/csv";
import { runAnalysis } from "../analysis/run";
import { S } from "../state";
import { saveInputs } from "../storage";
import { COLORS } from "./chart-theme";
import { CHARTS_HTML, renderCharts, resizeCharts } from "./charts";
import { $, esc } from "./dom";
import { EQS_PLACEHOLDER, renderEqs } from "./equations";
import { readForm } from "./form";
import { renderTable } from "./result-table";
import { clearReport, renderReport, sectionText } from "./report-panel";
import { setStatus } from "./status";
import { onTabShown, showTab } from "./tabs";
import { syncToggles } from "./toggles";

/**
 * Ref analyse(). `fromRunButton`: a successful run started from the Run button
 * switches to the results tab; errors leave the current tab as it is.
 */
export function analyse(opts: { fromRunButton: boolean }): void {
  saveInputs();
  const C = collect(readForm(), S.sheet, S.gauges);
  const out = runAnalysis(C, S.sheet, $("lastRow").value, S.method, S.bc, COLORS);
  if (out.stage === "input" || out.stage === "rows"){ setStatus("err", out.text); return; }
  if (out.stage === "method"){
    setStatus("err", out.text);
    $("resBody").innerHTML = `<div class="empty">${out.methodErrors.map(esc).join("<br>")}</div>`;
    $("eqs").innerHTML = EQS_PLACEHOLDER;
    clearReport();
    return;
  }
  S.R = out.R;
  S.report = { C, sheet: S.sheet, lastRow: $("lastRow").value, sheetName: $<HTMLSelectElement>("sheet").value, section: sectionText() };
  setStatus(out.kind, out.text);
  if (opts.fromRunButton){ showTab("results"); window.scrollTo({ top: 0 }); }
  render();
}

function render(): void {
  $("resBody").innerHTML = CHARTS_HTML +
    `<div class="tablewrap"><h3 class="tablewrap__title">ตารางสรุปผลตามค่า F ที่เลือก</h3><div id="tbl"></div></div>`;
  renderCharts(); renderTable(); renderEqs();
  void renderReport();
}

/* ---------- CSV export ---------- */
export function download(name: string, text: string): void {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Ref toggle handler tail: `syncToggles(); saveInputs(); if (S.R) analyse();` */
export function onToggleChanged(): void {
  syncToggles(); saveInputs(); if (S.R) analyse({ fromRunButton: false });
}

export function initAnalyseActions(): void {
  $("run").onclick = () => analyse({ fromRunButton: true });
  $("expProf").onclick = () => { const R = S.R; if (!R) return; const f = profileCsv(R, S.fileName); download(f.name, f.text); };
  $("expPy").onclick = () => { const R = S.R; if (!R) return; const f = pyCsv(R, S.fileName); download(f.name, f.text); };
  onTabShown("results", resizeCharts);
}
