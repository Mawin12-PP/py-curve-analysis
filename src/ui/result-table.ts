/* Ported from ref/index.html:907-924 */
import { fmt } from "../core/format";
import { ppEval } from "../core/pp";
import { colLetter } from "../sheet/workbook";
import { S } from "../state";
import { $ } from "./dom";

export function renderTable(): void {
  const R = S.R!, C = R.C;
  const poly = R.method === "poly";
  let h = `<table class="res"><thead><tr><th>F เป้าหมาย (N)</th><th>F ที่ใช้ (N)</th><th>แถว Excel</th><th>LVDT (mm)</th><th>y(0) คำนวณ (mm)</th><th>θ(0) (rad)</th><th>M<sub>max</sub> (N·m)</th><th>z ที่ M<sub>max</sub> (m)</th>`;
  if (poly) h += `<th>a₃</th><th>a₄</th><th>a₅</th><th>R²</th><th>RMSE (N·m)</th>`;
  h += `</tr></thead><tbody>`;
  R.prof.forEach(s => {
    // M_max on a fixed fine grid (L/4000), independent of the plotting step Δz
    let Mmax = 0, zMax = 0;
    for (let i = 0; i <= 4000; i++){ const zq = C.L*i/4000, v = ppEval(s.A.fit.Mpp, zq); if (Math.abs(v) > Math.abs(Mmax)){ Mmax = v; zMax = zq; } }
    h += `<tr><td><span class="sw" style="background:${s.color}"></span>${s.target}</td><td>${s.r.F.toFixed(2)}</td><td>${s.r.row}</td>
      <td>${fmt((C.flipL?-1:1)*s.r.lv,3)}</td><td>${fmt(s.A.d.y0*1000,3)}</td><td>${fmt(s.A.d.th0,5)}</td><td>${fmt(Mmax,3)}</td><td>${zMax.toFixed(4)}</td>`;
    if (poly){ const a = s.A.fit.coef!; h += `<td>${fmt(a[3],4)}</td><td>${fmt(a[4],4)}</td><td>${fmt(a[5],4)}</td><td>${fmt(s.A.fit.R2!,4)}</td><td>${fmt(s.A.fit.RMSE!,4)}</td>`; }
    h += `</tr>`;
  });
  h += `</tbody></table><p class="hint">Gauge ที่ใช้: ${C.gs.map(g => `${colLetter(S.sheet, g.j)} (z = ${g.z} m)`).join(", ")} · E<sub>p</sub>I<sub>p</sub> = ${fmt(C.EI,3)} N·m² · CF = ${C.cf} N·m/µε${C.flip?" (กลับเครื่องหมาย)":""} · L = ${C.L} m · e = ${C.e} m${Number.isFinite(C.h)?` · h = ${C.h} m`:""}</p>`;
  $("tbl").innerHTML = h;
}
