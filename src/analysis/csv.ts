/* Ported from ref/index.html:970-992 — returns the exact file name and text (BOM included) instead of downloading. */
import { BC_NAME, METHOD_NAME } from "./names";
import type { AnalysisResult } from "./types";

export type CsvFile = { name: string; text: string };

export function profileCsv(R: AnalysisResult, fileName: string): CsvFile {
  const head = ["z (m)"]; R.prof.forEach(s => { const t = `F=${s.r.F.toFixed(2)}N row${s.r.row}`; head.push(`M ${t} (N·m)`, `V ${t} (N)`, `p ${t} (N/m)`, `y ${t} (mm)`); });
  const lines = [`# ${fileName} · ${METHOD_NAME[R.method]} · ${BC_NAME[R.bc]}`, head.join(",")];
  if (R.method === "lin"){
    lines.push("# V และ p ของ B-spline linear เป็นค่าที่ interpolate เชิงเส้นจากค่าที่ node");
  }
  R.zg.forEach((z,i) => { const row: unknown[] = [z.toFixed(5)]; R.prof.forEach(s => row.push(s.M[i], s.V[i], s.p[i], s.y[i])); lines.push(row.join(",")); });
  return { name: `${fileName}_profile_${R.method}_bc${R.bc}.csv`, text: "﻿" + lines.join("\n") };
}

export function pyCsv(R: AnalysisResult, fileName: string): CsvFile {
  const head = ["F target (N)", "row", "F (N)"]; R.C.pyZ.forEach(z => head.push(`y z=${z}m (mm)`, `p z=${z}m (N/m)`));
  const lines = [`# ${fileName} · ${METHOD_NAME[R.method]} · ${BC_NAME[R.bc]}`, head.join(",")];
  R.pyPts.forEach(q => { const a = q.a, row: unknown[] = [Number.isFinite(q.target) ? q.target : "", a.r.row, a.r.F]; R.C.pyZ.forEach((z,k) => row.push(a.y[k], a.p[k])); lines.push(row.join(",")); });
  return { name: `${fileName}_py_${R.method}_bc${R.bc}.csv`, text: "﻿" + lines.join("\n") };
}
