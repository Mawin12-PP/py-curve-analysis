/* Ported from ref/index.html:498-539 — column selects, gauge table, range selection and depth filling. */
import { num } from "../core/format";
import { S } from "../state";
import { store } from "../storage";
import { colLetter, gaugeKey, headerOf, aoaIdx } from "../sheet/workbook";
import type { GaugeSel } from "../analysis/types";
import { $, esc } from "./dom";
import { hdrRow } from "./form";
import { setStatus } from "./status";

const hOf = (j: number) => headerOf(S.sheet, hdrRow(), j);
const gKey = (j: number) => gaugeKey(S.sheet, hdrRow(), j);

export function renderColumns(): void {
  const V = S.sheet;
  const opts = ['<option value="">— ไม่ใช้ —</option>'];
  const letters: string[] = [];
  for (let j = 0; j < V.ncol; j++){ opts.push(`<option value="${j}">${colLetter(V, j)} — ${esc(hOf(j)).slice(0,40)}</option>`); letters.push(`<option value="${j}">${colLetter(V, j)}</option>`); }
  for (const id of ["fCol","lvCol"]){
    const sel = $<HTMLSelectElement>(id), prev = sel.value || store.get(id + ":" + S.fileName) || "";
    sel.innerHTML = opts.join("");
    if (prev !== "" && +prev < V.ncol) sel.value = prev;
  }
  $("rgFrom").innerHTML = letters.join(""); $("rgTo").innerHTML = letters.join("");
  if (!V.ncol){ $("gtable").innerHTML = '<div class="hint pad">ไม่มีคอลัมน์</div>'; return; }
  const d1 = V.aoa[aoaIdx(V, +$("d1Row").value)] || [];
  let h = '<table class="gt"><thead><tr><th><span class="visually-hidden">เลือก</span></th><th>คอลัมน์</th><th>ชื่อ</th><th>ค่าแถวแรก</th><th>z (m)</th></tr></thead><tbody>';
  for (let j = 0; j < V.ncol; j++){
    const g: GaugeSel = S.gauges[gKey(j)] || {};
    const d1v = d1[j];
    h += `<tr class="${g.on?"on":""}"><td><input type="checkbox" data-j="${j}" class="gOn" aria-label="เลือกคอลัมน์ ${colLetter(V, j)}" ${g.on?"checked":""}></td>
      <td class="mono">${colLetter(V, j)}</td><td class="name" title="${esc(hOf(j))}">${esc(hOf(j))}</td>
      <td class="mono">${esc(typeof d1v==="number" ? +d1v.toPrecision(6) : d1v)}</td>
      <td><input type="number" step="any" class="gZ" data-j="${j}" aria-label="ความลึก z ของคอลัมน์ ${colLetter(V, j)}" value="${g.z ?? ""}"></td></tr>`;
  }
  $("gtable").innerHTML = h + "</tbody></table>";
  $("gtable").querySelectorAll<HTMLInputElement>(".gOn").forEach(el => el.onchange = () => { setG(+el.dataset.j!, { on: el.checked }); el.closest("tr")!.classList.toggle("on", el.checked); });
  $("gtable").querySelectorAll<HTMLInputElement>(".gZ").forEach(el => el.onchange = () => setG(+el.dataset.j!, { z: el.value === "" ? undefined : +el.value }));
}

export function setG(j: number, patch: GaugeSel): void { const k = gKey(j); S.gauges[k] = { ...(S.gauges[k]||{}), ...patch }; store.set("gauges", JSON.stringify(S.gauges)); }

export function initColumnsPanel(): void {
  $("rgApply").onclick = () => {
    let a = +$("rgFrom").value, b = +$("rgTo").value; if (a > b) [a,b] = [b,a];
    for (let j = a; j <= b; j++) setG(j, { on: true });
    renderColumns();
  };
  $("rgClear").onclick = () => { for (let j = 0; j < S.sheet.ncol; j++) setG(j, { on: false }); renderColumns(); };
  $("fillDepth").onclick = () => {
    const off = num($("depthOffset").value) || 0; const miss: string[] = [];
    for (let j = 0; j < S.sheet.ncol; j++){
      const g = S.gauges[gKey(j)]; if (!g || !g.on) continue;
      const m = [...hOf(j).matchAll(/(-?\d+(?:\.\d+)?)\s*m(?![a-z])/gi)];
      if (m.length) setG(j, { z: +(+m[m.length-1][1] + off).toFixed(6) }); else miss.push(colLetter(S.sheet, j));
    }
    renderColumns();
    if (miss.length) setStatus("warn", "หาความลึกจากชื่อคอลัมน์ไม่ได้: " + miss.join(", ") + " — กรุณากรอกเอง");
  };
  ["fCol","lvCol"].forEach(id => $(id).addEventListener("change", () => store.set(id + ":" + S.fileName, $(id).value)));
}
