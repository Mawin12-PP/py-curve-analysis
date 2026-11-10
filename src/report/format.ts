/* Display-only number formatting for the report: 4 significant digits. Never used in calculations. */

const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };

type Parts = { kind: "none" } | { kind: "zero" } | { kind: "fixed"; s: string } | { kind: "sci"; m: string; e: number };

function parts(v: number): Parts {
  if (!Number.isFinite(v)) return { kind: "none" };
  if (v === 0) return { kind: "zero" };
  const a = Math.abs(v);
  if (a < 1e4 && a >= 1e-3) {
    const s = v.toPrecision(4);
    if (!s.includes("e")) return { kind: "fixed", s };
  }
  const [m, e] = v.toExponential(3).split("e");
  return { kind: "sci", m, e: Number(e) };
}

/** Plain text: "−12.35", "4.380 × 10⁴", "–" for non-finite. */
export function sig4Text(v: number): string {
  const p = parts(v);
  switch (p.kind) {
    case "none": return "–";
    case "zero": return "0";
    case "fixed": return p.s.replace("-", "−");
    case "sci": return `${p.m.replace("-", "−")} × 10${String(p.e).split("").map(c => SUP[c]).join("")}`;
  }
}

/** TeX: "-12.35", "4.380\times10^{4}". */
export function sig4Tex(v: number): string {
  const p = parts(v);
  switch (p.kind) {
    case "none": return "\\text{--}";
    case "zero": return "0";
    case "fixed": return p.s;
    case "sci": return `${p.m}\\times10^{${p.e}}`;
  }
}
