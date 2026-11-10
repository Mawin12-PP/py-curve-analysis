/* Ported verbatim from ref/index.html:256-283 — do not change. */

/* Gaussian elimination with partial pivoting: solves A x = b (A n×n) */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r,i) => [...r, b[i]]);
  for (let c = 0; c < n; c++){
    let p = c;
    for (let r = c+1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) throw new Error("ระบบสมการเอกฐาน (singular)");
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c+1; r < n; r++){
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n-1; r >= 0; r--){
    let s = M[r][n];
    for (let k = r+1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}
/* Least squares: minimise Σ (y_i − Σ_k c_k B_k(i))²  via normal equations */
export function lsq(basis: number[][], y: number[]): number[] {
  const m = basis.length;
  const A = Array.from({length:m}, (_,i) => Array.from({length:m}, (_,j) => basis[i].reduce((s,v,k) => s + v*basis[j][k], 0)));
  const b = basis.map(Bi => Bi.reduce((s,v,k) => s + v*y[k], 0));
  return solve(A, b);
}
