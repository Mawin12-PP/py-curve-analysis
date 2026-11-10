/* Static figures for the report: Plotly figure specs rendered to PNG with Plotly.toImage (never drawn in the DOM).
   All text inside a figure is ASCII — web fonts are not available inside the rasterised SVG. */
import { METHOD_NAME } from "../analysis/names";
import type { AnalysisResult, Profile } from "../analysis/types";
import type { Method } from "../core/types";
import { COLORS, THEME, axis } from "../ui/chart-theme";
import { lib } from "../ui/libs";
import { METHODS, type ReportData } from "./compute";

export type FigureKey = "M" | "V" | "p" | "y" | "py";
export const FIGURE_KEYS: FigureKey[] = ["M", "V", "p", "y", "py"];
export type FigureSpec = { key: FigureKey; method: Method; data: object[]; layout: object; error?: string };

export const FIG_SIZE = { width: 400, height: 520, scale: 3 };
/** p–y figures are stacked one per row (full width), so they are wider than tall. */
export const PY_SIZE = { width: 560, height: 270, scale: 3 };

const lbl = (s: Profile) => `F = ${s.r.F.toFixed(1)} N (row ${s.r.row})`;

function baseLayout(title: string, xTitle: string, yTitle: string, extra: object, showlegend: boolean): object {
  return {
    title: { text: title, font: { size: 17, color: THEME.ink }, x: 0.03, xanchor: "left" },
    font: { family: "Arial, Helvetica, sans-serif", size: 14, color: THEME.ink },
    margin: { l: 62, r: 14, t: 44, b: 56 }, paper_bgcolor: "#fff", plot_bgcolor: "#fff",
    xaxis: axis(xTitle), yaxis: axis(yTitle),
    showlegend,
    legend: { orientation: "v", x: 1, xanchor: "right", y: 0, yanchor: "bottom", bgcolor: THEME.legendBg, bordercolor: THEME.legendLine, borderwidth: 1, font: { size: 11 } },
    ...extra,
  };
}

function depthAxis(R: AnalysisResult) {
  const C = R.C;
  const top = (R.bc === 2 && C.h > 0) ? -C.h - 0.02 * C.L : -0.02 * C.L;
  return axis("Depth, z (m)", { range: [C.L * 1.02, top] });
}

function profileData(key: Exclude<FigureKey, "py">, R: AnalysisResult): object[] {
  const zg = R.zg, C = R.C, out: object[] = [];
  for (const s of R.prof) {
    if (key === "M") {
      out.push({ type: "scatter", x: s.M, y: zg, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s) });
      out.push({ type: "scatter", x: s.A.M, y: s.A.z, mode: "markers", marker: { color: s.color, size: 7, symbol: "circle-open", line: { width: 2 } }, showlegend: false, name: "measured" });
    } else if ((key === "V" || key === "p") && R.method === "lin") {
      const n = s.A.fit.nodes!;
      out.push({ type: "scatter", x: key === "V" ? n.Vn : n.pn, y: n.Z, mode: "lines+markers", line: { color: s.color, width: 2 }, marker: { size: 5 }, name: lbl(s) });
    } else if (key === "V" || key === "p") {
      out.push({ type: "scatter", x: key === "V" ? s.V : s.p, y: zg, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s) });
    } else {
      let zz = zg, yy = s.y;
      if (R.bc === 2 && C.h > 0) {
        const za = Array.from({ length: 21 }, (_, i) => -C.h + C.h * i / 20);
        zz = [...za, ...zg.slice(1)]; yy = [...za.map(z => s.A.d.y(z) * 1000), ...s.y.slice(1)];
      }
      out.push({ type: "scatter", x: yy, y: zz, mode: "lines", line: { color: s.color, width: 2 }, name: lbl(s) });
    }
  }
  return out;
}

function pyData(R: AnalysisResult): object[] {
  return R.C.pyZ.map((z, k) => ({
    type: "scatter", x: R.pyPts.map(q => q.a.y[k]), y: R.pyPts.map(q => q.a.p[k]),
    mode: R.C.pyT ? "lines+markers" : "lines", line: { color: COLORS[k % COLORS.length], width: 1.8 }, marker: { color: COLORS[k % COLORS.length], size: 4 },
    name: `z = ${z} m`,
  }));
}

const AXES: Record<FigureKey, [string, string]> = {
  M: ["Bending moment, M (N-m)", ""], V: ["Shear force, V (N)", ""], p: ["Soil reaction, p (N/m)", ""],
  y: ["Deflection, y (mm)", ""], py: ["Deflection, y (mm)", "Soil reaction, p (N/m)"],
};

/** 5 rows (M, V, p, y, p–y) × 3 methods (poly, lin, cub). The legend is shown on the first successful method only. */
export function figureSpecs(d: ReportData): FigureSpec[][] {
  const legendOn = METHODS.find(m => d.methods[m].ok);
  return FIGURE_KEYS.map(key => shareAxes(key, METHODS.map(m => {
    const r = d.methods[m];
    if (!r.ok) return { key, method: m, data: [], layout: {}, error: r.error };
    const R = r.R, [xT, yT] = AXES[key];
    const data = key === "py" ? pyData(R) : profileData(key, R);
    const extra = key === "py" ? {} : { yaxis: depthAxis(R) };
    const layout = baseLayout(METHOD_NAME[m], xT, yT, extra, key === "py" || m === legendOn);
    if (key === "y") Object.assign(layout, { shapes: [{ type: "line", xref: "paper", x0: 0, x1: 1, y0: 0, y1: 0, line: { color: THEME.ground, width: 1, dash: "dot" } }] });
    return { key, method: m, data, layout };
  })));
}

function extent(specs: FigureSpec[], k: "x" | "y"): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (const s of specs) for (const tr of s.data as { x?: unknown[]; y?: unknown[] }[])
    for (const v of tr[k] ?? []) if (typeof v === "number" && Number.isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!(hi >= lo)) return null;
  const pad = (hi - lo) * 0.05 || Math.abs(hi) * 0.05 || 1;
  return [lo - pad, hi + pad];
}

/** Same value-axis range for the three methods of one row, so the panels compare directly. */
function shareAxes(key: FigureKey, row: FigureSpec[]): FigureSpec[] {
  const ok = row.filter(s => !s.error);
  const xr = extent(ok, "x"), yr = key === "py" ? extent(ok, "y") : null;
  for (const s of ok) {
    const L = s.layout as { xaxis: object; yaxis: object };
    if (xr) L.xaxis = { ...L.xaxis, range: xr };
    if (yr) L.yaxis = { ...L.yaxis, range: yr };
  }
  return row;
}

export function renderFigure(spec: FigureSpec): Promise<string> {
  return lib.Plotly.toImage({ data: spec.data, layout: spec.layout }, { format: "png", ...(spec.key === "py" ? PY_SIZE : FIG_SIZE) });
}
