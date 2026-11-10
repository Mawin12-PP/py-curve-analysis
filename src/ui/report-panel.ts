/* Report panel in the "สมการและทฤษฎี" tab: row selector, page assembly, mobile scaling. */
import { S } from "../state";
import { computeReport } from "../report/compute";
import { compareBlocks } from "../report/compare";
import { EqCounter, shrinkWideEquations } from "../report/eq";
import { PAGE, paginate } from "../report/paginate";
import { sectionBlocks } from "../report/sections";
import { exportPdf, printReport } from "../report/pdf";
import { $, esc } from "./dom";
import { setStatus } from "./status";
import { onTabShown } from "./tabs";

let gen = 0;
/** Promise of the most recent renderReport() call (tests await it). */
export let lastReport: Promise<void> = Promise.resolve();

const REPORT_TITLE = "รายงานการคำนวณฉบับเต็ม (เทียบ 3 วิธี fit)";

const SEC_NAME: Record<string, string> = { hollow: "ท่อกลม", solid: "กลมตัน", custom: "กรอก I เอง" };

/** Human-readable section description from the current form. */
export function sectionText(): string {
  const sec = $<HTMLSelectElement>("sec").value, D = $("D").value, t = $("t").value;
  if (sec === "hollow") return `${SEC_NAME[sec]} D = ${D} mm, t = ${t} mm`;
  if (sec === "solid") return `${SEC_NAME[sec]} D = ${D} mm`;
  return SEC_NAME[sec] ?? sec;
}

export function setReportButtons(enabled: boolean): void {
  ($("rptPrint") as unknown as HTMLButtonElement).disabled = !enabled;
  if (!pdfBusy) ($("rptPdf") as unknown as HTMLButtonElement).disabled = !enabled;
}

export function clearReport(): void {
  gen++;
  $("report").replaceChildren();
  $("report").style.height = "";
  const sel = $<HTMLSelectElement>("rptRow");
  sel.innerHTML = ""; sel.disabled = true;
  $("rptTitle").hidden = true;
  setReportButtons(false);
}

function measure(el: HTMLElement): number {
  const cs = getComputedStyle(el);
  return el.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
}

export function renderReport(): Promise<void> {
  lastReport = build();
  return lastReport;
}

async function build(): Promise<void> {
  const my = ++gen;
  setReportButtons(false);
  const inp = S.report;
  if (!S.R || !inp) { clearReport(); return; }
  const sel = $<HTMLSelectElement>("rptRow");
  const want = sel.selectedIndex >= 0 ? sel.selectedIndex : 0;
  const d = computeReport(inp.C, inp.sheet, inp.lastRow, S.R.bc,
    { fileName: S.fileName, sheetName: inp.sheetName, section: inp.section }, want);
  if (!d) { clearReport(); return; }
  sel.innerHTML = d.rowChoices.map((c, i) => `<option value="${i}">${c.label}</option>`).join("");
  sel.selectedIndex = d.rowChoices.length ? d.row : -1;
  sel.disabled = d.rowChoices.length < 2;
  const title = $("rptTitle");
  title.hidden = false;
  title.textContent = "กำลังสร้างรายงาน…";

  const q = new EqCounter();
  const blocks = sectionBlocks(d, q);
  const more = await compareBlocks(d, q);
  if (my !== gen) return;
  blocks.push(...more);

  const host = document.createElement("div");
  host.className = "rpt-page rpt-measure";
  document.body.appendChild(host);
  for (const b of blocks) host.appendChild(b);
  await Promise.all([...host.querySelectorAll("img")].map(img => img.decode?.().catch(() => undefined)));
  shrinkWideEquations(host);
  const pages = paginate(blocks, measure);
  host.remove();
  if (my !== gen) return;

  const stack = document.createElement("div");
  stack.className = "rpt-stack";
  stack.append(...pages);
  $("report").replaceChildren(stack);
  title.textContent = REPORT_TITLE;
  fitReportToWidth();
  setReportButtons(pages.length > 0);
}

/** Scale the fixed-width A4 stack down to the available width (never up). */
export function fitReportToWidth(): void {
  const wrap = $("report"), stack = wrap.firstElementChild as HTMLElement | null;
  const w = wrap.clientWidth;
  if (!stack || !w) return;
  const k = Math.min(1, w / PAGE.w);
  wrap.style.setProperty("--rpt-scale", String(k));
  wrap.style.height = `${Math.ceil(stack.scrollHeight * k)}px`;
}

let pdfBusy = false;
/** Promise of the most recent PDF export (tests await it). */
export let lastPdf: Promise<void> = Promise.resolve();

async function onPdf(): Promise<void> {
  if (pdfBusy || !S.R) return;
  const b = $("rptPdf") as unknown as HTMLButtonElement, label = b.textContent;
  pdfBusy = true; b.disabled = true; b.textContent = "กำลังสร้าง PDF…";
  try {
    const pages = [...document.querySelectorAll<HTMLElement>("#report .rpt-page")];
    await exportPdf(pages, `${S.fileName}_report_bc${S.R.bc}.pdf`);
  } catch (e) {
    setStatus("err", "สร้าง PDF ไม่สำเร็จ: " + esc((e as Error).message));
  } finally {
    pdfBusy = false; b.textContent = label;
    b.disabled = !document.querySelector("#report .rpt-page");
  }
}

export function initReportPanel(): void {
  $("rptRow").addEventListener("change", () => { void renderReport(); });
  $("rptPdf").addEventListener("click", () => { if (!pdfBusy) lastPdf = onPdf(); });
  $("rptPrint").addEventListener("click", () => printReport());
  onTabShown("theory", fitReportToWidth);
  window.addEventListener("resize", fitReportToWidth);
}
