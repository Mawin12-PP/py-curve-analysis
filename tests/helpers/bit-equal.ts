/**
 * Deep comparison where every number must be identical bit-for-bit (Object.is:
 * NaN === NaN, +0 !== -0). Works across realms (jsdom window vs Node).
 * Functions are skipped: callers compare their evaluated values instead.
 */
export function bitDiff(a: unknown, b: unknown, path = "$", ignore?: (path: string, key: string) => boolean): string | null {
  if (typeof a === "function" && typeof b === "function") return null;
  if (typeof a === "number" || typeof b === "number") {
    return Object.is(a, b) ? null : `${path}: ${fmtv(a)} !== ${fmtv(b)}`;
  }
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return Object.is(a, b) ? null : `${path}: ${fmtv(a)} !== ${fmtv(b)}`;
  }
  const aa = Array.isArray(a), ba = Array.isArray(b);
  if (aa !== ba) return `${path}: array vs non-array`;
  if (aa) {
    const x = a as unknown[], y = b as unknown[];
    if (x.length !== y.length) return `${path}: length ${x.length} !== ${y.length}`;
    for (let i = 0; i < x.length; i++) {
      const d = bitDiff(x[i], y[i], `${path}[${i}]`, ignore);
      if (d) return d;
    }
    return null;
  }
  const xo = a as Record<string, unknown>, yo = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(xo), ...Object.keys(yo)]);
  for (const k of keys) {
    if (ignore && ignore(path, k)) continue;
    const xf = typeof xo[k] === "function", yf = typeof yo[k] === "function";
    if (xf || yf) {
      if (xf !== yf) return `${path}.${k}: function vs non-function`;
      continue;
    }
    if (!(k in xo)) return `${path}.${k}: missing on left`;
    if (!(k in yo)) return `${path}.${k}: missing on right`;
    const d = bitDiff(xo[k], yo[k], `${path}.${k}`, ignore);
    if (d) return d;
  }
  return null;
}

export function expectBitEqual(a: unknown, b: unknown, path = "$", ignore?: (path: string, key: string) => boolean): void {
  const d = bitDiff(a, b, path, ignore);
  if (d) throw new Error("bit mismatch at " + d);
}

/** Keys the new theme may change (spec 17): colours and fonts only. */
export const STYLE_KEYS = new Set(["color", "font", "gridcolor", "linecolor", "zerolinecolor", "paper_bgcolor", "plot_bgcolor", "bgcolor", "bordercolor"]);
export const ignoreStyle = (_p: string, k: string): boolean => STYLE_KEYS.has(k);

function fmtv(v: unknown): string {
  if (typeof v === "number") return Object.is(v, -0) ? "-0" : String(v);
  if (typeof v === "string") return JSON.stringify(v.length > 120 ? v.slice(0, 120) + "…" : v);
  return String(v);
}
