/* Section 7: three-method comparison — numbers table and side-by-side figures. */
import { METHOD_NAME } from "../analysis/names";
import type { Profile } from "../analysis/types";
import { ppEval } from "../core/pp";
import { esc } from "../ui/dom";
import { METHODS, type ReportData } from "./compute";
import { block, heading, para, table } from "./dom";
import { EqCounter } from "./eq";
import { FIGURE_KEYS, figureSpecs, renderFigure, type FigureKey, type FigureSpec } from "./figures";
import { sig4Text as X } from "./format";

/** M_max on the fixed grid L/4000 — same rule as the results table (src/ui/result-table.ts). */
export function mMax(pr: Profile, L: number): { M: number; z: number } {
  let Mmax = 0, zMax = 0;
  for (let i = 0; i <= 4000; i++){ const zq = L*i/4000, v = ppEval(pr.A.fit.Mpp, zq); if (Math.abs(v) > Math.abs(Mmax)){ Mmax = v; zMax = zq; } }
  return { M: Mmax, z: zMax };
}

export function compareTable(d: ReportData, q: EqCounter): HTMLElement {
  const C = d.C;
  const prs = METHODS.map(m => { const r = d.methods[m]; return r.ok ? r.R.prof[d.row] : undefined; });
  const ref = prs.find(Boolean);
  const cell = (f: (pr: Profile) => number) => prs.map(pr => pr ? X(f(pr)) : "–");
  const rows: string[][] = [];
  (ref ? ref.A.z : []).forEach((z, i) => rows.push([`M ที่ z = ${X(z)} m (ค่าวัด ${X(ref!.A.M[i])})`, "N·m", ...cell(pr => ppEval(pr.A.fit.Mpp, z))]));
  rows.push(["M<sub>max</sub>", "N·m", ...cell(pr => mMax(pr, C.L).M)]);
  rows.push(["z ที่ M<sub>max</sub>", "m", ...cell(pr => mMax(pr, C.L).z)]);
  rows.push(["y(0)", "mm", ...cell(pr => pr.A.d.y0 * 1000)]);
  rows.push(["θ(0)", "rad", ...cell(pr => pr.A.d.th0)]);
  for (const z of C.pyZ) {
    rows.push([`p ที่ z = ${X(z)} m`, "N/m", ...cell(pr => pr.A.fit.p(z))]);
    rows.push([`y ที่ z = ${X(z)} m`, "mm", ...cell(pr => pr.A.d.y(z) * 1000)]);
  }
  const errs = METHODS.filter(m => !d.methods[m].ok).map(m => { const r = d.methods[m]; return r.ok ? "" : `${METHOD_NAME[m]}: ${esc(r.error)}`; });
  const label = d.rowChoices[d.row]?.label ?? "–";
  return table(q.tableCaption(`เปรียบเทียบผลการคำนวณของ 3 วิธี ที่แถวตัวอย่าง ${label}`),
    ["ปริมาณ", "หน่วย", ...METHODS.map(m => METHOD_NAME[m])], rows,
    { center: [1], note: errs.length ? "– คำนวณไม่ได้: " + errs.join(" · ") : undefined });
}

const CAPTION: Record<FigureKey, string> = {
  M: "โมเมนต์ดัด M ตามความลึก ของ 3 วิธี (ทุกค่า F ที่เลือก; วงกลม = ค่าวัด)",
  V: "แรงเฉือน V ตามความลึก ของ 3 วิธี (ทุกค่า F ที่เลือก)",
  p: "แรงต้านของดิน p ตามความลึก ของ 3 วิธี (ทุกค่า F ที่เลือก)",
  y: "การแอ่นตัว y ตามความลึก ของ 3 วิธี (ทุกค่า F ที่เลือก)",
  py: "p–y curve ที่ความลึกที่กำหนด ของ 3 วิธี",
};

export async function compareBlocks(d: ReportData, q: EqCounter): Promise<HTMLElement[]> {
  const out: HTMLElement[] = [heading("h2", "7. ผลการเปรียบเทียบ 3 วิธี", true)];
  out.push(para("ตารางและรูปในหัวข้อนี้คำนวณจากข้อมูลและพารามิเตอร์ชุดเดียวกัน ต่างกันเฉพาะวิธี fit โมเมนต์ รูป M, V, p และ y วางเรียง 3 วิธีจากซ้ายไปขวา (Polynomial degree 5, B-spline linear, Cubic spline) ส่วน p–y curve วางเรียงจากบนลงล่างทีละวิธี เพื่อให้เห็นรูปร่างของเส้นชัดเจน"));
  out.push(compareTable(d, q));
  const specs = figureSpecs(d);
  const imgs = await Promise.all(specs.map(row => Promise.all(row.map(s => s.error ? Promise.resolve("") : renderFigure(s)))));
  specs.forEach((row, i) => {
    if (FIGURE_KEYS[i] === "py") { pyBlocks(row, imgs[i], q).forEach(b => out.push(b)); return; }
    const cells = row.map((s, j) => s.error
      ? `<div class="rpt-fig3__cell"><div class="rpt-fig3__label">${METHOD_NAME[s.method]}</div><div class="rpt-error">${esc(s.error)}</div></div>`
      : `<div class="rpt-fig3__cell"><img src="${imgs[i][j]}" alt="${esc(`${FIGURE_KEYS[i]} — ${METHOD_NAME[s.method]}`)}"></div>`).join("");
    const f = block(`<div class="rpt-fig3__row">${cells}</div><figcaption>${esc(q.figCaption(CAPTION[FIGURE_KEYS[i]]))}</figcaption>`, "rpt-fig3");
    out.push(f);
  });
  return out;
}

/** p–y: one full-width figure per method (stacked), the caption goes under the last one. */
function pyBlocks(row: FigureSpec[], imgs: string[], q: EqCounter): HTMLElement[] {
  return row.map((s, j) => {
    const body = s.error
      ? `<div class="rpt-fig3__label">${METHOD_NAME[s.method]}</div><div class="rpt-error">${esc(s.error)}</div>`
      : `<img class="rpt-py" src="${imgs[j]}" alt="${esc(`p–y — ${METHOD_NAME[s.method]}`)}">`;
    const cap = j === row.length - 1 ? `<figcaption>${esc(q.figCaption(CAPTION.py))}</figcaption>` : "";
    const b = block(`<div class="rpt-fig1">${body}</div>${cap}`, "rpt-fig3");
    if (j === 0) b.dataset.break = "before";   // start on a fresh page so all three fit together
    return b;
  });
}
