/* Ported from ref/index.html:437-490 — file loading, sheet selection and row preview. */
import { S } from "../state";
import { saveInputs } from "../storage";
import { colLetter, excelRow, loadSheet, readWorkbook } from "../sheet/workbook";
import { $, esc } from "./dom";
import { setStatus } from "./status";
import { renderColumns } from "./columns-panel";

/** What Ref's FileReader onload does once the bytes are available. */
export function loadWorkbookBytes(name: string, data: Uint8Array): void {
  S.wb = readWorkbook(data);
  S.fileName = name.replace(/\.[^.]+$/, "");
  $("fileName").textContent = name;
  $("sheet").innerHTML = S.wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join("");
  selectSheet(S.wb.SheetNames[0]);
}

export function selectSheet(name: string): void {
  const ws = S.wb!.Sheets[name];
  if (!ws || !ws["!ref"]){ S.sheet = loadSheet(S.wb!, name, S.sheet); renderPreview(); renderColumns(); return; }
  S.sheet = loadSheet(S.wb!, name, S.sheet);
  renderPreview(); renderColumns();
  setStatus("ok", `โหลด "${esc(S.fileName)}" ชีต ${name}: ${S.sheet.aoa.length} แถว × ${S.sheet.ncol} คอลัมน์`);
}

export function renderPreview(): void {
  const box = $<HTMLDivElement>("preview"), V = S.sheet;
  if (!V.aoa.length){ box.innerHTML = '<div class="hint pad">ไม่มีข้อมูล</div>'; return; }
  const hr = +$("hdrRow").value, dr = +$("d1Row").value;
  const nShow = Math.min(V.aoa.length, Math.max(60, dr + 15));
  let h = '<table class="pv"><thead><tr><th>แถว</th><th title="แถวชื่อคอลัมน์">H</th><th title="แถวข้อมูลชุดแรก">D1</th>';
  for (let j = 0; j < V.ncol; j++) h += `<th>${colLetter(V, j)}</th>`;
  h += "</tr></thead><tbody>";
  for (let i = 0; i < nShow; i++){
    const r = excelRow(V, i), cls = r === hr ? "hdr" : r === dr ? "d1" : (r > hr && r < dr ? "skip" : "");
    h += `<tr class="${cls}"><td class="rn">${r}</td><td><input type="radio" name="pvH" data-r="${r}" aria-label="ใช้แถว ${r} เป็นแถวชื่อคอลัมน์" ${r===hr?"checked":""}></td><td><input type="radio" name="pvD" data-r="${r}" aria-label="ใช้แถว ${r} เป็นแถวข้อมูลชุดแรก" ${r===dr?"checked":""}></td>`;
    const row = V.aoa[i] || [];
    for (let j = 0; j < V.ncol; j++){ const v = row[j]; h += `<td title="${esc(v)}">${esc(typeof v === "number" ? +v.toPrecision(7) : v)}</td>`; }
    h += "</tr>";
  }
  h += "</tbody></table>";
  if (nShow < V.aoa.length) h += `<div class="hint pad">แสดง ${nShow} จาก ${V.aoa.length} แถว</div>`;
  const st = box.scrollTop, sl = box.scrollLeft;
  box.innerHTML = h; box.scrollTop = st; box.scrollLeft = sl;
  box.querySelectorAll<HTMLInputElement>('input[name=pvH]').forEach(el => el.onchange = () => { $("hdrRow").value = el.dataset.r!; onRowsChanged(); });
  box.querySelectorAll<HTMLInputElement>('input[name=pvD]').forEach(el => el.onchange = () => { $("d1Row").value = el.dataset.r!; onRowsChanged(); });
}

function onRowsChanged(): void { saveInputs(); renderPreview(); renderColumns(); }

export function initFilePanel(): void {
  $("file").addEventListener("change", ev => {
    const f = (ev.target as HTMLInputElement).files![0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = e => {
      try {
        loadWorkbookBytes(f.name, new Uint8Array(e.target!.result as ArrayBuffer));
      } catch(err){ setStatus("err", "อ่านไฟล์ไม่สำเร็จ: " + (err as Error).message); }
    };
    rd.readAsArrayBuffer(f);
  });
  $("sheet").addEventListener("change", e => selectSheet((e.target as HTMLSelectElement).value));
  ["hdrRow","d1Row"].forEach(id => $(id).addEventListener("change", onRowsChanged));
}
