// Synthetic lateral-load test for the model pile of Phatsak (2025) PhD dissertation.
// Pile: Al 6061-T6, OD 30.5 mm, t 3.1 mm, E 65 GPa, embedded 0.9 m, load 35 mm above ground.
// Soil: KMUTT sand Dr~90 %, hyperbolic p-y: p = y / (1/kini + y/pu),
//   kini = 4426 (z/D)^0.67 kPa (Eq. 4.8), pu = Kp^2 * gamma * z * D (Eq. 4.7, Kp=5.55, gamma=15.06 kN/m3).
// Strain = M / CF (CF = 0.07353 N·m/µε, N–S axis). Output is synthetic, not measured data.
import * as XLSX from "xlsx";
import { writeFileSync } from "node:fs";

const E = 65e9, D = 0.0305, t = 0.0031, L = 0.9, e = 0.035, CF = 0.07353, h = 0.035;
const I = Math.PI / 64 * (D ** 4 - (D - 2 * t) ** 4), EI = E * I;
const dz = 0.01, N = Math.round(L / dz);
const kini = z => 4426e3 * (z / D) ** 0.67;                 // N/m2
const pu = z => 5.55 ** 2 * 15.06e3 * z * D;                // N/m

function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}

function pile(F, ks) {
  const n = N + 1, c = EI / dz ** 4;
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  const add = (i, j, v, row) => {   // coefficient of y_j in row i; j outside → ghost substitution
    if (j >= 0 && j < n) { A[row][j] += v; return; }
    if (j === -1) { A[row][0] += 2 * v; A[row][1] -= v; b[row] -= v * dz ** 2 * F * e / EI; return; }
    if (j === -2) { // y-2 = y2 - 2y1 + 2y-1 - 2dz^3 F/EI
      A[row][2] += v; A[row][1] -= 2 * v; add(i, -1, 2 * v, row); b[row] += v * 2 * dz ** 3 * F / EI; return; }
    if (j === n) { A[row][n - 1] += 2 * v; A[row][n - 2] -= v; return; }
    if (j === n + 1) { add(i, n, 2 * v, row); A[row][n - 2] -= 2 * v; A[row][n - 3] += v; return; }
  };
  for (let i = 0; i < n; i++) {
    const st = [1, -4, 6, -4, 1];
    st.forEach((w, k) => add(i, i - 2 + k, c * w, i));
    A[i][i] += ks[i];
  }
  return solve(A, b);
}

function response(F) {
  let ks = Array.from({ length: N + 1 }, (_, i) => kini(i * dz) || 0), y = null;
  for (let it = 0; it < 80; it++) {
    y = pile(F, ks);
    const nk = ks.map((_, i) => { const z = i * dz; if (z === 0) return 0; const a = Math.abs(y[i]); return 1 / (1 / kini(z) + a / pu(z)); });
    const d = Math.max(...nk.map((v, i) => Math.abs(v - ks[i]) / (ks[i] + 1)));
    ks = ks.map((v, i) => 0.5 * v + 0.5 * nk[i]); if (d < 1e-9) break;
  }
  const M = y.map((_, i) => { const a = i === 0 ? y[1] : y[i - 1], b = i === N ? y[N - 1] : y[i + 1]; return i === 0 ? F * e : i === N ? 0 : EI * (a - 2 * y[i] + b) / dz ** 2; });
  const slope = (y[1] - y[0]) / dz;   // y'(0) forward (rough); use 2nd order
  const th = (-3 * y[0] + 4 * y[1] - y[2]) / (2 * dz);
  return { y, M, headY: y[0] + th * h };
}

// gauge depths below ground (10 levels, 5/5/10×8 cm from the tip)
// the 10th gauge sits at the ground surface (z = 0); omitted because the app already imposes M(0) = -F·e there
const depths = [0.85, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1];
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32 - 0.5;
const header = ["Time (s)", "Load (N)", "LVDT (mm)", ...depths.map((z, k) => `SG${k + 1} ${z}m`)];
const rows = [header]; const n = 120;
for (let i = 0; i <= n; i++) {
  const F = 450 * i / n, r = F > 0 ? response(F) : { M: new Array(N + 1).fill(0), headY: 0 };
  rows.push([i * 0.5, +(F + 0.3 * rnd()).toFixed(2), +(r.headY * 1e3 + 0.005 * rnd()).toFixed(4),
    ...depths.map(z => +(r.M[Math.round(z / dz)] / CF + 0.6 * rnd()).toFixed(2))]);
}
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Data");
writeFileSync(new URL("./phatsak2025_synthetic.xlsx", import.meta.url), XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
const last = rows[rows.length - 1];
console.log("EI", EI.toFixed(1), "I", I.toExponential(4)); console.log(header.join(" | ")); console.log(last.join(" | "));
