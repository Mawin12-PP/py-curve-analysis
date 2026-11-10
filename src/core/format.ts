/* Ported verbatim from ref/index.html:248-250 — do not change. */
export const num = (v: unknown): number => (v === null || v === undefined || v === "") ? NaN : (typeof v === "number" ? v : Number(String(v).trim()));
export const fmt = (v: number, d = 3): string => Number.isFinite(v) ? (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(d) : v.toFixed(d)) : "–";
export const parseList = (s: unknown): number[] => String(s||"").split(/[,;\s]+/).map(Number).filter(Number.isFinite);
