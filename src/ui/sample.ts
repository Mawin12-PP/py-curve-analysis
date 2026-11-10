/* "โหลดตัวอย่าง": fills the form with the Phatsak (2025) model-pile values and a synthetic workbook (see samples/README.md). */
import { $ } from "./dom";
import { setStatus } from "./status";
import { loadWorkbookBytes } from "./file-panel";

const VALUES: Record<string, string> = {
  cf: "0.07353", L: "0.9", e: "0.035", Ep: "65", sec: "hollow", D: "30.5", t: "3.1", h: "0.035",
  fTargets: "110, 220, 330, 440", pyDepths: "0.1, 0.2, 0.3, 0.4",
};
const CHECKS: Record<string, boolean> = { flip: true, flipP: true, flipY: true, flipL: false };

function fire(el: HTMLElement): void {
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}
function setOption(id: string, prefix: string): void {
  const sel = $<HTMLSelectElement>(id), o = [...sel.options].find(x => x.text.startsWith(prefix));
  if (o) { sel.value = o.value; fire(sel); }
}

async function loadSample(): Promise<void> {
  try {
    const res = await fetch(import.meta.env.BASE_URL + "phatsak2025_synthetic.xlsx");
    if (!res.ok) throw new Error("HTTP " + res.status);
    loadWorkbookBytes("phatsak2025_synthetic.xlsx", new Uint8Array(await res.arrayBuffer()));
    setOption("fCol", "B —"); setOption("lvCol", "C —");
    $("rgClear").click(); setOption("rgFrom", "D"); setOption("rgTo", "L"); $("rgApply").click(); $("fillDepth").click();
    for (const [id, v] of Object.entries(VALUES)) { const el = $(id) as HTMLInputElement; el.value = v; fire(el); }
    for (const [id, v] of Object.entries(CHECKS)) { const el = $(id) as HTMLInputElement; el.checked = v; fire(el); }
    setStatus("ok", "โหลดข้อมูลตัวอย่าง (สังเคราะห์จากวิทยานิพนธ์ Phatsak 2025) และกรอกพารามิเตอร์แล้ว — กด <b>วิเคราะห์</b>");
  } catch (err) {
    setStatus("err", "โหลดตัวอย่างไม่สำเร็จ: " + (err as Error).message);
  }
}

export function initSamplePanel(): void { $("loadSample").addEventListener("click", () => { void loadSample(); }); }
