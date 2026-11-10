/* Chart look & feel. Ported from ref/index.html:247, 773-793 — only colours/fonts differ from Ref. */
import { S } from "../state";
import type { Collected } from "../analysis/types";

/** Profile series palette (display only). */
export const COLORS = ["#B4530E","#1F4E79","#2E7D4F","#6B3FA0","#A3261B","#0F6E78","#8A6A12","#9C2F6B","#2B2F36","#5A7A1F"];

export const THEME = {
  ink: "#2B2F36",
  neutral: "#4A4F57",       // legend-only marker swatches
  axis: "#4A4F57",
  grid: "#E6E8EB",
  zero: "#9AA0A8",
  ground: "#8A6A12",
  lvdt: "#2B2F36",
  y0: "#1F4E79",
  yh: "#B4530E",
  legendBg: "rgba(255,255,255,0.9)",
  legendLine: "#D9DCE1",
  font: "IBM Plex Sans Thai, system-ui, sans-serif",
};

export const PCFG = (name: string) => ({ responsive: true, displaylogo: false,
  toImageButtonOptions: { format: "png", scale: 3, filename: `${S.fileName || "pile"}_${name}_${S.R!.method}_bc${S.R!.bc}` },
  modeBarButtonsToRemove: ["lasso2d","select2d"] });

export function axis(title: string, extra: object = {}) {
  return Object.assign({ title: { text: title, standoff: 8 }, showline: true, mirror: true, linecolor: THEME.axis, linewidth: 1,
    ticks: "outside", ticklen: 5, gridcolor: THEME.grid, zeroline: true, zerolinecolor: THEME.zero, zerolinewidth: 1, exponentformat: "power" }, extra);
}

export function layout(title: string, xTitle: string, yTitle: string, extra: object = {}): any {
  return Object.assign({
    title: { text: title, font: { size: 14, color: THEME.ink }, x: 0.02, xanchor: "left" },
    font: { family: THEME.font, size: 12, color: THEME.ink },
    margin: { l: 66, r: 18, t: 40, b: 56 }, paper_bgcolor: "#fff", plot_bgcolor: "#fff",
    xaxis: axis(xTitle), yaxis: axis(yTitle),
    legend: { orientation: "v", x: 1, xanchor: "right", y: 0, yanchor: "bottom", bgcolor: THEME.legendBg, bordercolor: THEME.legendLine, borderwidth: 1, font: { size: 11 } },
    hovermode: "closest"
  }, extra);
}

export function depthAxis(C: Collected, bc: number) {
  const top = (bc === 2 && C.h > 0) ? -C.h - 0.02*C.L : -0.02*C.L;
  return axis("Depth, z (m)", { range: [C.L*1.02, top] });
}
