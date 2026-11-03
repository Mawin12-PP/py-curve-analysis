import {
  ColInfo,
  GaugeInfo,
  SheetGroup,
  SheetData,
  Direction,
  DirectionMap,
  AnalysisParams,
  LoadStepResult,
  ActiveGauge,
  CalculationResults,
  HyperbolicFit,
  PowerFit,
  PyDataItem
} from '../types';

export const depthRe = /(\d*\.?\d+)\s*m\b(?!m)/ig;

export function num(v: any): number {
  if (typeof v === 'number') return v;
  if (v === null || v === undefined) return NaN;
  const s = String(v).trim().replace(/,/g, '');
  const n = parseFloat(s);
  return isFinite(n) ? n : NaN;
}

export function letter(j: number): string {
  let s = '';
  j++;
  while (j > 0) {
    const m = (j - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    j = Math.floor((j - m) / 26);
  }
  return s;
}

export function gaugeInfo(name: any, isNumHeader: boolean): GaugeInfo | null {
  if (isNumHeader) {
    const d = num(name);
    return isFinite(d) && d >= 0 && d < 50 ? { depth: d, dir: '?' } : null;
  }
  const s = String(name);
  if (!/SG|gauge|strain|\bε|µε|ue\b|^\s*\d*\.?\d+\s*m?\s*$/i.test(s)) return null;
  let m: RegExpExecArray | null;
  let last: string | null = null;
  depthRe.lastIndex = 0;
  while ((m = depthRe.exec(s))) last = m[1];
  if (last === null) {
    const t = s.trim().match(/^(\d*\.?\d+)$/);
    if (t) last = t[1];
  }
  if (last === null) return null;
  let d: 'NS' | 'EW' | '?' = '?';
  if (/N\s*-?\s*S\b|\bS\s*-?\s*N\b|N-S|S-N/i.test(s)) d = 'NS';
  else if (/E\s*-?\s*W|W\s*-?\s*E/i.test(s)) d = 'EW';
  return { depth: parseFloat(last), dir: d };
}

export function parseSheet(rows: any[][]): SheetData {
  const cleanRows = rows.filter(r => r);
  let best = 0;
  let bestSc = -1;
  for (let r = 0; r < Math.min(cleanRows.length, 40); r++) {
    const row = cleanRows[r] || [];
    let sc = 0;
    for (const c of row) {
      if (typeof c === 'string' && c.trim()) {
        sc += 1;
        if (gaugeInfo(c, false)) sc += 1.5;
      }
    }
    if (sc > bestSc + 0.01) {
      bestSc = sc;
      best = r;
    }
  }
  const hdr = cleanRows[best] || [];
  let start = best + 1;
  for (; start < cleanRows.length; start++) {
    const row = cleanRows[start] || [];
    const ne = row.filter(c => c !== null && c !== undefined && c !== '');
    if (!ne.length) continue;
    const first = ne[0];
    const nn = ne.filter(c => typeof c === 'number' || isFinite(parseFloat(c))).length;
    if ((typeof first === 'number' || (typeof first === 'string' && isFinite(parseFloat(first)) && /^\s*-?\d/.test(first))) && nn >= ne.length * 0.6) break;
  }
  let end = cleanRows.length;
  while (end > start) {
    const r = cleanRows[end - 1] || [];
    if (r.some(c => typeof c === 'number' || (typeof c === 'string' && isFinite(parseFloat(c))))) break;
    end--;
  }
  const ncol = Math.max(hdr.length, ...cleanRows.slice(start, Math.min(end, start + 50)).map(r => (r || []).length));
  const n = end - start;
  const cols: ColInfo[] = [];
  const seen: Record<string, number> = {};
  for (let j = 0; j < ncol; j++) {
    const h = hdr[j];
    const isNum = typeof h === 'number';
    let name = (h === null || h === undefined || h === '') ? '' : String(h).trim();
    const vals = new Float64Array(n);
    let any = false;
    let nz = false;
    for (let i = 0; i < n; i++) {
      const c = (cleanRows[start + i] || [])[j];
      const v = typeof c === 'number' ? c : num(c);
      vals[i] = v;
      if (isFinite(v)) {
        any = true;
        if (v !== 0) nz = true;
      }
    }
    if (!any) continue;
    const L = letter(j);
    const disp = name || ('คอลัมน์ ' + L);
    seen[disp] = (seen[disp] || 0) + 1;
    cols.push({ j, L, name: disp, vals, nz, g: name ? gaugeInfo(name, isNum) : null });
  }

  const groups: SheetGroup[] = [];
  let cur: SheetGroup | null = null;
  cols.forEach((c, k) => {
    if (c.g) {
      if (cur && cur.dir === c.g.dir && c.j - cur.lastJ <= 1) {
        cur.items.push(k);
        cur.lastJ = c.j;
      } else {
        cur = { dir: c.g.dir, items: [k], lastJ: c.j, label: '' };
        groups.push(cur);
      }
    } else cur = null;
  });
  groups.forEach(g => {
    const a = cols[g.items[0]];
    const b = cols[g.items[g.items.length - 1]];
    g.label = (g.dir === 'NS' ? 'N-S' : g.dir === 'EW' ? 'E-W' : 'gauge') + ' · คอลัมน์ ' + a.L + '–' + b.L + ' (' + g.items.length + ' ตัว)';
  });
  return { cols, n, hdrRow: best + 1, dataRow: start + 1, groups };
}

export function scoreCol(c: ColInfo, kind: 'F' | 'Y', d: Direction): number {
  const s = c.name.toLowerCase();
  let sc = 0;
  if (c.g) return -9;
  if (kind === 'F') {
    if (/load|force|f_?n\b|^f$|แรง/.test(s)) sc += 5;
    if (/cell/.test(s)) sc += 1;
    if (/lvdt|disp|defl/.test(s)) sc -= 6;
  } else {
    if (/lvdt|disp|defl|yh|^y_?mm|การเคลื่อน/.test(s)) sc += 5;
    if (/load|force/.test(s)) sc -= 6;
  }
  if (/step|index|time|^no\.?$|^ch name|ลำดับ|เวลา/.test(s)) sc -= 8;
  const ax = d === 'NS' ? 'y' : 'x';
  const other = d === 'NS' ? 'x' : 'y';
  if (new RegExp('\\b' + ax + '\\b|' + ax + '-dir').test(s)) sc += 2;
  if (new RegExp('\\b' + other + '\\b|' + other + '-dir').test(s)) sc -= 2;
  if (!c.nz) sc -= 3;
  return sc;
}

export function defaultMap(cs: ColInfo[], groups: SheetGroup[], d: Direction): DirectionMap {
  const pick = (k: 'F' | 'Y') => {
    let bi = -1;
    let bs = -1e9;
    cs.forEach((c, i) => {
      const sc = scoreCol(c, k, d);
      if (sc > bs) {
        bs = sc;
        bi = i;
      }
    });
    return bi;
  };
  let gi = groups.findIndex(g => g.dir === d);
  if (gi < 0) gi = groups.findIndex(g => g.dir === '?');
  if (gi < 0) gi = groups.length ? 0 : -1;
  const m: DirectionMap = { F: pick('F'), Y: pick('Y'), grp: gi, gauges: {} };
  groups.forEach(g => g.items.forEach(k => {
    m.gauges[k] = { on: cs[k].nz, depth: cs[k].g ? cs[k].g.depth : 0 };
  }));
  return m;
}

export function solve(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  const M = A.map((r, i) => r.concat([b[i]]));
  for (let k = 0; k < n; k++) {
    let p = k;
    let max = Math.abs(M[k][k]);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(M[i][k]);
      if (v > max) {
        max = v;
        p = i;
      }
    }
    if (max < 1e-12) return null;
    if (p !== k) {
      const tmp = M[k];
      M[k] = M[p];
      M[p] = tmp;
    }
    const d = M[k][k];
    for (let j = k; j <= n; j++) M[k][j] /= d;
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const c = M[i][k];
      for (let j = k; j <= n; j++) M[i][j] -= c * M[k][j];
    }
  }
  return M.map(r => r[n]);
}

export const pv = (a: number[], z: number): number => {
  let s = 0;
  for (let i = a.length - 1; i >= 0; i--) s = s * z + a[i];
  return s;
};

export const der = (a: number[]): number[] => a.slice(1).map((v, i) => v * (i + 1));

export function fitM(zs: number[], Ms: number[], d: Direction, p: AnalysisParams, F: number) {
  const deg = p.deg;
  const rows: { r: number[]; v: number; w: number }[] = [];
  zs.forEach((z, i) => {
    const r: number[] = [];
    for (let k = 0; k <= deg; k++) r.push(Math.pow(z, k));
    rows.push({ r, v: Ms[i], w: 1 });
  });
  if (p.bcM) {
    const r: number[] = new Array(deg + 1).fill(0);
    r[0] = 1;
    rows.push({ r, v: -F * p.e, w: 10 });
  }
  if (p.bcV) {
    const r: number[] = new Array(deg + 1).fill(0);
    if (deg >= 1) r[1] = 1;
    rows.push({ r, v: F, w: 10 });
  }
  if (p.bcTip) {
    const r: number[] = new Array(deg + 1).fill(0);
    if (deg >= 2) r[2] = 2;
    rows.push({ r, v: 0, w: 10 });
  }
  const K = deg + 1;
  const ATA: number[][] = Array.from({ length: K }, () => new Array(K).fill(0));
  const ATb: number[] = new Array(K).fill(0);
  rows.forEach(({ r, v, w }) => {
    for (let i = 0; i < K; i++) {
      for (let j = 0; j < K; j++) ATA[i][j] += r[i] * r[j] * w;
      ATb[i] += r[i] * v * w;
    }
  });
  const a = solve(ATA, ATb);
  if (!a) return null;
  const a1 = der(a);
  const a2 = der(a1);
  const fitV = zs.map(z => pv(a, z));
  const mean = Ms.reduce((x, y) => x + y, 0) / (Ms.length || 1);
  const sst = Ms.reduce((x, y) => x + (y - mean) * (y - mean), 0);
  const ssr = zs.reduce((x, z, i) => x + Math.pow(Ms[i] - fitV[i], 2), 0);
  return {
    a,
    M0: a[0],
    V0: a[1] || 0,
    Mb: (z: number) => pv(a, z),
    Vb: (z: number) => pv(a1, z),
    pb: (z: number) => -pv(a2, z),
    R2: sst > 0 ? 1 - ssr / sst : NaN
  };
}

export function deflection(Mb: (z: number) => number, p: AnalysisParams, F: number, yh: number, L: number) {
  const EI = p.E * p.I;
  const z0 = p.z0;
  const hL = p.hL;
  const N = 200;
  const step = z0 / N;
  let I1 = 0;
  let I2 = 0;
  for (let i = 0; i < N; i++) {
    const zA = i * step;
    const zB = (i + 1) * step;
    const zM = (zA + zB) / 2;
    const m = Mb(zM);
    I1 += m * step;
    I2 += m * (z0 - zM) * step;
  }
  const yH = yh * 0.001;
  const C1 = ((-I2 / EI) - yH) / (z0 + hL);
  const C2 = -C1 * z0 - (I2 / EI);
  return {
    Y0: C2,
    T0: C1,
    yAt: (z: number) => {
      let i2 = 0;
      const n = 80;
      const st = z / n;
      for (let j = 0; j < n; j++) {
        const zm = (j + 0.5) * st;
        i2 += Mb(zm) * (z - zm) * st;
      }
      return ((i2 / EI) + C1 * z + C2) * 1000;
    }
  };
}

export function toCSV(rows: (string | number)[][]): string {
  return rows.map(r => r.map(v => typeof v === 'number' ? (isFinite(v) ? +v.toPrecision(7) : '') : v).join(',')).join('\n');
}

export function toOriginPY(R: CalculationResults): string {
  if (!R || !R.dense || !R.dense.length) return '';
  const depths = R.pyD;
  const colNames: string[] = [];
  const colUnits: string[] = [];
  const colComments: string[] = [];
  depths.forEach(z => {
    colNames.push(`y_${Math.round(z * 100)}cm`, `p_${Math.round(z * 100)}cm`);
    colUnits.push('mm', 'kN/m');
    colComments.push(`Pile Deflection y at depth z=${z.toFixed(2)}m`, `Soil Reaction p at depth z=${z.toFixed(2)}m`);
  });
  const lines = [colNames.join(','), colUnits.join(','), colComments.join(',')];
  R.dense.forEach(r => {
    const row: string[] = [];
    depths.forEach(z => {
      const yVal = r.Yz(z);
      const pVal = r.Pz(z) / 1000;
      row.push(isFinite(yVal) ? yVal.toFixed(4) : '');
      row.push(isFinite(pVal) ? pVal.toFixed(4) : '');
    });
    lines.push(row.join(','));
  });
  return lines.join('\n');
}

export function toOriginProf(R: CalculationResults): string {
  if (!R || !R.sel || !R.sel.length) return '';
  const colNames = ['Depth_z'];
  const colUnits = ['m'];
  const colComments = ['Pile depth z (0 = ground surface)'];
  R.sel.forEach(r => {
    const fStr = `${Math.round(r.F)}N`;
    colNames.push(`M_${fStr}`, `V_${fStr}`, `p_${fStr}`, `y_${fStr}`);
    colUnits.push('N.m', 'N', 'N/m', 'mm');
    colComments.push(
      `Bending Moment at F=${r.F.toFixed(1)}N`,
      `Shear Force at F=${r.F.toFixed(1)}N`,
      `Soil Reaction at F=${r.F.toFixed(1)}N`,
      `Pile Deflection at F=${r.F.toFixed(1)}N`
    );
  });
  const lines = [colNames.join(','), colUnits.join(','), colComments.join(',')];
  const zmax = Math.max(R.p.L, R.p.z0, ...R.gs.map(g => g.z));
  const top = -Math.max(R.p.e, R.p.hL);
  const nPts = 120;
  for (let k = 0; k <= nPts; k++) {
    const z = top + (zmax - top) * k / nPts;
    const row = [z.toFixed(4)];
    R.sel.forEach(r => {
      row.push(r.Mz(z).toFixed(4));
      row.push(r.Vz(z).toFixed(4));
      row.push(r.Pz(z).toFixed(4));
      row.push(r.Yz(z).toFixed(4));
    });
    lines.push(row.join(','));
  }
  return lines.join('\n');
}

export function toOriginParams(R: CalculationResults): string {
  if (!R || !R.pyData) return '';
  const depthKeys = Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b));
  const lines = [
    'Depth,k_ini,p_u,R2_Hyperbolic,Power_A,Power_n,R2_Power',
    'm,kN/m/mm,kN/m,fraction,dimensionless,dimensionless,fraction',
    'Depth coordinate,Initial Subgrade Reaction,Ultimate Resistance,Hyperbolic R-Square,Power Law Coefficient,Power Law Exponent,Power Law R-Square'
  ];
  depthKeys.forEach(zStr => {
    const z = Number(zStr);
    const it = R.pyData[z];
    lines.push([
      z.toFixed(2),
      it?.hyp ? it.hyp.k.toFixed(4) : '',
      it?.hyp ? it.hyp.pu.toFixed(4) : '',
      it?.hyp ? it.hyp.R2.toFixed(4) : '',
      it?.pow ? it.pow.A.toFixed(4) : '',
      it?.pow ? it.pow.n.toFixed(4) : '',
      it?.pow ? it.pow.R2.toFixed(4) : ''
    ].join(','));
  });
  return lines.join('\n');
}

export function fitHyp(Y: number[], P: number[]): HyperbolicFit | null {
  const pts = Y.map((y, i) => [y, P[i]]).filter(([y, q]) => isFinite(y) && isFinite(q) && y > 1e-9 && q > 1e-12);
  if (pts.length < 3) return null;
  const n = pts.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  pts.forEach(([y, q]) => { const t = y / q; sx += y; sy += t; sxx += y * y; sxy += y * t; });
  let b = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), a = (sy - b * sx) / n;
  if (!(a > 0)) a = Math.max(1e-6, sy / n);
  if (!isFinite(b)) b = 0;
  const sse = (a: number, b: number) => pts.reduce((s, [y, q]) => { const d = a + b * y; return s + (d > 0 ? Math.pow(q - y / d, 2) : 1e30); }, 0);
  let cur = sse(a, b), lam = 1e-3;
  for (let it = 0; it < 80; it++) {
    let A11 = 0, A12 = 0, A22 = 0, g1 = 0, g2 = 0;
    pts.forEach(([y, q]) => {
      const d = a + b * y, f = y / d, r = q - f, ja = y / (d * d), jb = y * y / (d * d);
      A11 += ja * ja; A12 += ja * jb; A22 += jb * jb; g1 += ja * r; g2 += jb * r;
    });
    const det = (A11 + lam) * (A22 + lam) - A12 * A12;
    if (det <= 0) { lam *= 10; continue; }
    const da = ((A22 + lam) * g1 - A12 * g2) / det, db = (-A12 * g1 + (A11 + lam) * g2) / det;
    const na = a + da, nb = b + db;
    if (na <= 0) { lam *= 5; continue; }
    const ns = sse(na, nb);
    if (ns < cur) {
      a = na; b = nb; cur = ns; lam /= 3;
      if (Math.abs(da) < 1e-12 * Math.abs(a) && Math.abs(db) < 1e-12 * (Math.abs(b) + 1e-12)) break;
    } else lam *= 5;
  }
  const m = pts.reduce((s, [, q]) => s + q, 0) / n, sst = pts.reduce((s, [, q]) => s + Math.pow(q - m, 2), 0);
  return {
    a,
    b,
    k: 1 / a,
    pu: b > 0 ? 1 / b : Infinity,
    R2: sst > 0 ? 1 - cur / sst : NaN,
    f: (y: number) => { const d = a + b * y; return d > 0 ? y / d : NaN; }
  };
}

export function fitPow(Y: number[], P: number[]): PowerFit | null {
  const pts = Y.map((y, i) => [y, P[i]]).filter(([y, q]) => isFinite(y) && isFinite(q) && y > 1e-9 && q > 1e-12);
  if (pts.length < 3) return null;
  const n = pts.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  pts.forEach(([y, q]) => { const X = Math.log(y), L = Math.log(q); sx += X; sy += L; sxx += X * X; sxy += X * L; });
  const nn = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), A = Math.exp((sy - nn * sx) / n);
  const m = pts.reduce((s, [, q]) => s + q, 0) / n, sst = pts.reduce((s, [, q]) => s + Math.pow(q - m, 2), 0);
  const sse = pts.reduce((s, [y, q]) => s + Math.pow(q - A * Math.pow(y, nn), 2), 0);
  return {
    A,
    n: nn,
    R2: sst > 0 ? 1 - sse / sst : NaN,
    f: (y: number) => A * Math.pow(y, nn)
  };
}
