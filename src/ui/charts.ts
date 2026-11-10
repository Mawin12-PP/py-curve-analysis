/* Ported from ref/index.html:794-905 — trace data, names, hover text and titles are verbatim; only colours/fonts are themed. */
import { BC_NAME, METHOD_NAME } from "../analysis/names";
import type { Profile } from "../analysis/types";
import { S } from "../state";
import { COLORS, PCFG, THEME, depthAxis, layout } from "./chart-theme";
import { lib } from "./libs";
import { esc } from "./dom";

export const PLOT_IDS = ["pM", "pV", "pP", "pY", "pPY", "pS", "pH"] as const;

const lbl = (s: Profile) => `F = ${s.r.F.toFixed(1)} N (row ${s.r.row})`;

/** Chart grid markup placed in #resBody (Ref render(), minus #tbl/#eqs which have their own homes). */
export const CHARTS_HTML = `
    <div class="charts">
      <div class="chart"><div class="plot" id="pM"></div></div>
      <div class="chart"><div class="plot" id="pV"></div></div>
      <div class="chart"><div class="plot" id="pP"></div></div>
      <div class="chart"><div class="plot" id="pY"></div></div>
      <div class="chart wide"><div class="plot" id="pPY"></div></div>
      <div class="chart"><div class="plot" id="pS"></div></div>
      <div class="chart"><div class="plot" id="pH"></div></div>
    </div>`;

export function renderCharts(): void {
  const Plotly = lib.Plotly;
  const R = S.R!, C = R.C;
  const sub = `${METHOD_NAME[R.method]} · ${BC_NAME[R.bc]}`;
  const prof = R.prof, zg = R.zg;

  // ---- Moment
  const tM: any[] = [];
  prof.forEach(s => {
    tM.push({ x: s.M, y: zg, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s), legendgroup: s.r.row,
              hovertemplate: "z = %{y:.3f} m<br>M = %{x:.3f} N·m<extra>" + lbl(s) + "</extra>" });
    tM.push({ x: s.A.M, y: s.A.z, mode: "markers", marker: { color: s.color, size: 8, symbol: "circle-open", line: { width: 2 } },
              name: "measured", legendgroup: s.r.row, showlegend: false, hovertemplate: "gauge z = %{y:.3f} m<br>M = %{x:.3f} N·m<extra>measured</extra>" });
    tM.push({ x: [-s.r.F*C.e, ...(R.method === "poly" && !C.polyML ? [] : [0])], y: [0, ...(R.method === "poly" && !C.polyML ? [] : [C.L])],
              mode: "markers", marker: { color: s.color, size: 9, symbol: "square-open", line: { width: 1.5 } }, showlegend: false, legendgroup: s.r.row,
              hovertemplate: "BC z = %{y:.3f} m<br>M = %{x:.3f} N·m<extra>BC</extra>" });
    if (s.A.fit.knot) tM.push({ x: [s.A.fit.knot.M], y: [s.A.fit.knot.z], mode: "markers", marker: { color: s.color, size: 9, symbol: "triangle-up-open", line: { width: 1.5 } },
              showlegend: false, legendgroup: s.r.row, hovertemplate: "knot อิสระ z = %{y:.4f} m<br>M_k = %{x:.3f} N·m<extra></extra>" });
  });
  if (R.method === "cub") tM.push({ x: [null], y: [null], mode: "markers", marker: { color: THEME.neutral, size: 9, symbol: "triangle-up-open" }, name: "△ knot อิสระ (M_k)" });
  tM.push({ x: [null], y: [null], mode: "markers", marker: { color: THEME.neutral, size: 8, symbol: "circle-open", line: { width: 2 } }, name: "○ ค่าวัด (strain × CF)" });
  tM.push({ x: [null], y: [null], mode: "markers", marker: { color: THEME.neutral, size: 9, symbol: "square-open" }, name: "□ จุด BC" });
  Plotly.newPlot("pM", tM, layout(`Bending moment — ${sub}`, "Bending moment, M (N·m)", "", { yaxis: depthAxis(C, R.bc) }), PCFG("moment"));

  // ---- Shear / soil reaction (linear method: nodal values)
  const nodal = R.method === "lin";
  const tV: any[] = [], tP: any[] = [];
  prof.forEach(s => {
    if (nodal){
      const n = s.A.fit.nodes!;
      tV.push({ x: n.Vn, y: n.Z, mode: "lines+markers", line: { color: s.color, width: 2 }, marker: { size: 6 }, name: lbl(s), hovertemplate: "z = %{y:.3f} m<br>V = %{x:.2f} N<extra></extra>" });
      tP.push({ x: n.pn, y: n.Z, mode: "lines+markers", line: { color: s.color, width: 2 }, marker: { size: 6 }, name: lbl(s), hovertemplate: "z = %{y:.3f} m<br>p = %{x:.1f} N/m<extra></extra>" });
    } else {
      tV.push({ x: s.V, y: zg, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s), hovertemplate: "z = %{y:.3f} m<br>V = %{x:.2f} N<extra></extra>" });
      tP.push({ x: s.p, y: zg, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s), hovertemplate: "z = %{y:.3f} m<br>p = %{x:.1f} N/m<extra></extra>" });
    }
  });
  Plotly.newPlot("pV", tV, layout(`Shear force — ${sub}`, "Shear force, V (N)", "", { yaxis: depthAxis(C, R.bc) }), PCFG("shear"));
  Plotly.newPlot("pP", tP, layout(`Soil reaction — ${sub}`, "Soil reaction, p (N/m)", "", { yaxis: depthAxis(C, R.bc) }), PCFG("soil_reaction"));

  // ---- Deflection (extend above ground for BC 2)
  const tY: any[] = [];
  prof.forEach(s => {
    let zz = zg, yy = s.y;
    if (R.bc === 2 && C.h > 0){
      const za = Array.from({length:21}, (_,i) => -C.h + C.h*i/20);
      zz = [...za, ...zg.slice(1)]; yy = [...za.map(z => s.A.d.y(z)*1000), ...s.y.slice(1)];
    }
    tY.push({ x: yy, y: zz, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s), hovertemplate: "z = %{y:.3f} m<br>y = %{x:.3f} mm<extra></extra>" });
    if (R.bc !== 1 && Number.isFinite(s.r.lv)){
      const zm = R.bc === 2 ? -C.h : 0;
      tY.push({ x: [(C.flipL?-1:1)*s.r.lv], y: [zm], mode: "markers", marker: { color: s.color, size: 10, symbol: "diamond-open", line: { width: 2 } }, showlegend: false,
                hovertemplate: "LVDT = %{x:.3f} mm @ z = %{y:.3f} m<extra></extra>" });
    }
  });
  if (R.bc !== 1) tY.push({ x: [null], y: [null], mode: "markers", marker: { color: THEME.neutral, size: 10, symbol: "diamond-open" }, name: "◇ ค่า LVDT (BC)" });
  const yl = layout(`Deflection — ${sub}`, "Deflection, y (mm)", "", { yaxis: depthAxis(C, R.bc) });
  yl.shapes = [{ type: "line", xref: "paper", x0: 0, x1: 1, y0: 0, y1: 0, line: { color: THEME.ground, width: 1, dash: "dot" } }];
  yl.annotations = [{ xref: "paper", x: 0.01, y: 0, yanchor: "bottom", text: "ผิวดิน", showarrow: false, font: { size: 10, color: THEME.ground } }];
  Plotly.newPlot("pY", tY, yl, PCFG("deflection"));

  // ---- p–y curves
  const tPY: any[] = [];
  C.pyZ.forEach((z, k) => {
    const col = COLORS[k % COLORS.length];
    const pts = R.pyPts;
    tPY.push({ x: pts.map(q => q.a.y[k]), y: pts.map(q => q.a.p[k]), type: "scattergl", mode: C.pyT ? "lines+markers" : "lines",
               line: { color: col, width: 1.8 }, marker: { color: col, size: 5 },
               name: `z = ${z} m`, legendgroup: "z"+k, customdata: pts.map(q => [q.a.r.row, q.a.r.F, q.target]),
               hovertemplate: `z = ${z} m<br>y = %{x:.4f} mm<br>p = %{y:.2f} N/m<br>row %{customdata[0]} · F = %{customdata[1]:.1f} N` + (C.pyT ? ` (เป้าหมาย %{customdata[2]} N)` : "") + `<extra></extra>` });
  });
  prof.forEach(s => {
    const a = R.all.find(q => q.r.row === s.r.row); if (!a) return;
    tPY.push({ x: a.y, y: a.p, mode: "markers", marker: { color: s.color, size: 9, symbol: "x", line: { width: 1 } }, name: lbl(s), legendgroup: "s",
               text: C.pyZ.map(z => `z = ${z} m`), hovertemplate: "%{text}<br>y = %{x:.4f} mm<br>p = %{y:.2f} N/m<extra>" + lbl(s) + "</extra>" });
  });
  Plotly.newPlot("pPY", tPY, layout(`p–y curves — ${sub}  (${C.pyT ? `F = ${C.pyT[0]}–${C.pyT[C.pyT.length-1]} N, ${C.pyT.length} จุด` : `ทุกแถวข้อมูล ${R.all.length} แถว`}; × = แถวที่เลือกใน profile)`, "Deflection, y (mm)", "Soil reaction, p (N/m)",
    { legend: { orientation: "v", x: 0.01, xanchor: "left", y: 0.99, yanchor: "top", bgcolor: THEME.legendBg, bordercolor: THEME.legendLine, borderwidth: 1 } }), PCFG("p-y"));

  // ---- Strain profile
  const tS: any[] = [];
  prof.forEach(s => {
    tS.push({ x: s.r.eps, y: s.A.z, mode: "markers+lines", line: { color: s.color, width: 1, dash: "dot" }, marker: { color: s.color, size: 7 }, name: lbl(s),
              hovertemplate: "z = %{y:.3f} m<br>ε = %{x:.1f} µε<extra>measured</extra>" });
    tS.push({ x: s.epsFit, y: zg, mode: "lines", line: { color: s.color, width: 2 }, showlegend: false, hovertemplate: "z = %{y:.3f} m<br>ε = %{x:.1f} µε<extra>fit (M/CF)</extra>" });
  });
  Plotly.newPlot("pS", tS, layout(`Strain — ค่าวัด (จุด) และ M_fit/CF (เส้น)`, "Strain, ε (µε)", "", { yaxis: depthAxis(C, 1) }), PCFG("strain"));

  // ---- Pile-head response
  const tH: any[] = [];
  if (C.lc >= 0) tH.push({ x: R.all.map(a => (C.flipL?-1:1)*a.r.lv), y: R.all.map(a => a.r.F), type: "scattergl", mode: "lines", line: { color: THEME.lvdt, width: 2 }, name: "LVDT (วัด)" });
  tH.push({ x: R.all.map(a => a.y0), y: R.all.map(a => a.r.F), type: "scattergl", mode: "lines", line: { color: THEME.y0, width: 1.8, dash: "dash" }, name: "y(0) คำนวณ" });
  if (Number.isFinite(C.h) && C.h > 0) tH.push({ x: R.all.map(a => a.yh), y: R.all.map(a => a.r.F), type: "scattergl", mode: "lines", line: { color: THEME.yh, width: 1.8, dash: "dot" }, name: `y(z = −h) คำนวณ` });
  Plotly.newPlot("pH", tH, layout(`Pile-head: F – displacement — ${sub}`, "Displacement (mm)", "Lateral load, F (N)"), PCFG("head"));
  tidyLegends();
}

/** Replace Plotly's in-plot legend with an HTML legend under each chart, so it never covers a curve.
 *  Display only: runs after newPlot, the figure data and the layout handed to newPlot are untouched. */
type Tr = { name?: string; showlegend?: boolean; mode?: string; line?: { color?: string; dash?: string }; marker?: { color?: string; symbol?: string } };
const SYM: Record<string, string> = { circle: "●", "circle-open": "○", "square-open": "□", square: "■", x: "✕", "triangle-up-open": "△", "diamond-open": "◇" };

function legendItem(t: Tr): string | null {
  if (t.showlegend === false || !t.name) return null;
  const lines = !!t.mode && t.mode.includes("lines");
  const col = t.line?.color ?? t.marker?.color ?? "#555";
  const dash = t.line?.dash === "dash" ? "dashed" : t.line?.dash === "dot" ? "dotted" : "solid";
  const sw = lines
    ? `<span class="plegend__line" style="border-top:2px ${dash} ${col}"></span>`
    : `<span class="plegend__sym" style="color:${col}">${SYM[t.marker?.symbol ?? "circle"] ?? "●"}</span>`;
  const name = t.name.replace(/^[○□]\s*/, "");
  return `<span class="plegend__it">${sw}${esc(name)}</span>`;
}

function tidyLegends(): void {
  const Plotly = lib.Plotly;
  if (typeof Plotly?.relayout !== "function") return;
  for (const id of PLOT_IDS) {
    const el = document.getElementById(id) as (HTMLElement & { data?: Tr[] }) | null;
    if (!el?.parentElement) continue;
    el.parentElement.querySelector(".plegend")?.remove();
    const items = (el.data ?? []).map(legendItem).filter((x): x is string => x !== null);
    Plotly.relayout(id, { showlegend: false });
    if (!items.length) continue;
    const box = document.createElement("div");
    box.className = "plegend";
    box.innerHTML = items.join("");
    el.after(box);
  }
}

/** Re-fit every chart to its container (needed after the results tab becomes visible). */
export function resizeCharts(): void {
  for (const id of PLOT_IDS) {
    const el = document.getElementById(id);
    if (el && lib.Plotly?.Plots?.resize) lib.Plotly.Plots.resize(el);
  }
}
