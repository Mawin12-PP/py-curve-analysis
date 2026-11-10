/* Report sections 1–6: theory followed by the worked example with real numbers. Display only. */
import { BC_NAME, METHOD_NAME } from "../analysis/names";
import type { Profile } from "../analysis/types";
import type { Method } from "../core/types";
import { ppEval } from "../core/pp";
import { esc } from "../ui/dom";
import type { MethodResult, ReportData } from "./compute";
import { METHODS } from "./compute";
import { block, errorBox, heading, para, table } from "./dom";
import { EqCounter } from "./eq";
import { sig4Tex as T, sig4Text as X } from "./format";
import { cubicSteps, deflectionSteps, linearSteps, lvInternal, polySteps, strainSteps } from "./steps";

type Ok = Extract<MethodResult, { ok: true }>;

/** Substituted value in parentheses, e.g. (−3.2)(0.05), so adjacent factors never run together. */
const Pn = (v: number) => `\\left(${T(v)}\\right)`;
/** "+ 1.234z" / "- 1.234z" term */
const term = (v: number, s: string) => `${v < 0 ? "-" : "+"}${T(Math.abs(v))}${s}`;
const bm = (rows: number[][]) => `\\begin{bmatrix}${rows.map(r => r.map(T).join("&")).join("\\\\")}\\end{bmatrix}`;
const used = (b: boolean) => b ? "ใช้" : "ไม่ใช้";

export function firstOk(d: ReportData): Ok | undefined {
  return METHODS.map(m => d.methods[m]).find(r => r.ok) as Ok | undefined;
}
const profOf = (r: Ok, d: ReportData): Profile | undefined => r.R.prof[d.row];

/* ---------------------------------------------------------------- 1 */
function section1(d: ReportData, q: EqCounter): HTMLElement[] {
  const C = d.C, f = firstOk(d), pr = f && profOf(f, d);
  const date = new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
  const nRows = f ? f.R.rows.length : 0;
  const I = (tex: string) => q.inline(tex);
  const out: HTMLElement[] = [
    block(`<h1>รายงานการวิเคราะห์ p–y curve จากผลการวัด strain gauge</h1>
      <div class="rpt-meta">ไฟล์ข้อมูล: ${esc(d.fileName)} · ชีต: ${esc(d.sheetName)} · วันที่สร้าง: ${date}</div>`, "rpt-head"),
    heading("h2", "1. ข้อมูลทั่วไปและพารามิเตอร์"),
    para(`รายงานนี้แสดงขั้นตอนการคำนวณโมเมนต์ดัด (M) แรงเฉือน (V) แรงต้านของดิน (p) และการแอ่นตัว (y) ของเสาเข็มรับแรงด้านข้าง
      จากผลการวัด strain gauge ด้วยวิธี fit 3 วิธี ได้แก่ Polynomial degree 5, B-spline linear และ Cubic spline
      ภายใต้เงื่อนไขการแอ่นตัว ${esc(BC_NAME[d.bc])} ข้อมูลที่ผ่านการตรวจสอบมีทั้งหมด ${nRows} แถว
      ตัวอย่างการแทนค่าใช้แถวข้อมูล ${pr ? esc(d.rowChoices[d.row].label) : "–"}
      ความลึก z วัดลงจากผิวดินเป็นบวก`),
  ];
  const rows: string[][] = [
    ["ความยาวฝังของเสาเข็ม", I("L"), X(C.L), "m"],
    ["ระยะจุดให้แรงเหนือผิวดิน", I("e"), X(C.e), "m"],
    ["ความสูง LVDT เหนือผิวดิน", I("h"), X(C.h), "m"],
    ["โมดูลัสยืดหยุ่น", I("E_p"), X(C.E / 1e9), "GPa"],
    ["หน้าตัด", "–", esc(d.section) || "–", "–"],
    ["โมเมนต์ความเฉื่อย", I("I_p"), X(C.I), "m⁴"],
    ["สติฟเนสดัด", I("E_pI_p"), X(C.EI), "N·m²"],
    ["ค่าแปลง strain เป็นโมเมนต์", I("CF"), X(C.cf), "N·m/µε"],
    ["เครื่องหมายการแปลง", I("s"), C.flip ? "−1" : "+1", "–"],
    ["Tare strain / F / LVDT", "–", `${used(C.tareS)} / ${used(C.tareF)} / ${used(C.tareL)}`, "–"],
    ["กลับเครื่องหมาย LVDT / p / y", "–", `${used(C.flipL)} / ${used(C.flipP)} / ${used(C.flipY)}`, "–"],
    ["เงื่อนไข M(L) = 0 กับ Polynomial", "–", used(C.polyML), "–"],
    ["ระยะห่างความลึกของ profile", I("\\Delta z"), X(C.dz), "m"],
    ["ความลึกของ p–y curve", I("z"), C.pyZ.map(X).join(", ") || "–", "m"],
    ["ค่า F ของกราฟ profile", I("F"), C.fT.map(X).join(", ") || "–", "N"],
  ];
  out.push(table(q.tableCaption("พารามิเตอร์ที่ใช้ในการวิเคราะห์"), ["รายการ", "สัญลักษณ์", "ค่า", "หน่วย"], rows, { center: [1, 3] }));
  out.push(table(q.tableCaption("ตำแหน่ง strain gauge"), ["ลำดับ i", "คอลัมน์", I("z_i") + " (m)"],
    C.gs.map((g, i) => [String(i + 1), esc(g.name), X(g.z)]), { center: [0] }));
  return out;
}

/* ---------------------------------------------------------------- 2 */
function section2(d: ReportData, q: EqCounter): HTMLElement[] {
  const out: HTMLElement[] = [heading("h2", "2. ข้อมูลแถวตัวอย่างและการแปลง strain เป็นโมเมนต์", true)];
  const f = firstOk(d), pr = f && profOf(f, d);
  if (!f || !pr) { out.push(errorBox(METHODS.map(m => { const r = d.methods[m]; return r.ok ? "" : `${METHOD_NAME[m]}: ${r.error}`; }).filter(Boolean).join("\n") || "ไม่มีแถวข้อมูลสำหรับตัวอย่าง (ไม่ได้กรอกค่า F สำหรับกราฟ profile)")); return out; }
  const C = d.C, r = pr.r, st = strainSteps(r, C);
  out.push(para(`แถวตัวอย่างคือแถว Excel ที่ ${r.row} ซึ่งมีแรงที่หัวเสา F = ${X(r.F)} N (ใกล้ค่าเป้าหมาย ${X(pr.target)} N ที่สุด)
    และค่า LVDT = ${X(r.lv)} mm${C.tareS || C.tareF || C.tareL ? " ค่าทั้งหมดเป็นค่าหลังหัก tare ของแถวข้อมูลชุดแรกแล้ว" : ""}`));
  out.push(para("โมเมนต์ดัดที่ตำแหน่ง gauge แต่ละตัวคำนวณจากค่าความเครียดด้วยค่าแปลง CF:"));
  out.push(block(q.eq(String.raw`M_i = s\,\varepsilon_i\,CF,\qquad s=${C.flip ? "-1" : "+1"}`), "rpt-eq"));
  if (st.z.length) {
    out.push(para("ตัวอย่างการแทนค่าที่ gauge ตัวที่ 1:"));
    out.push(block(q.eq(String.raw`M_1 = ${Pn(st.sign)}${Pn(st.eps[0])}${Pn(C.cf)} = ${T(st.M[0])}\ \text{N}\cdot\text{m}`), "rpt-eq"));
  }
  out.push(table(q.tableCaption(`ค่าความเครียดและโมเมนต์ที่ตำแหน่ง gauge ของแถว ${r.row}`),
    ["i", "z<sub>i</sub> (m)", "ε<sub>i</sub> (µε)", "M<sub>i</sub> (N·m)"],
    st.z.map((z, i) => [String(i + 1), X(z), X(st.eps[i]), X(st.M[i])]), { center: [0] }));
  return out;
}

/** Fitted V and p at the gauge depths (display convention, after any sign flip). */
function gaugeTable(q: EqCounter, pr: Profile, title: string): HTMLElement {
  const fit = pr.A.fit;
  return table(q.tableCaption(title), ["z (m)", "M วัด (N·m)", "M fit (N·m)", "V (N)", "p (N/m)"],
    pr.A.z.map((z, i) => [X(z), X(pr.A.M[i]), X(evalM(pr, z)), X(fit.V(z)), X(fit.p(z))]));
}
const evalM = (pr: Profile, z: number): number => ppEval(pr.A.fit.Mpp, z);

function methodGuard(d: ReportData, m: Method): { ok: Ok; pr: Profile } | HTMLElement {
  const r = d.methods[m];
  if (!r.ok) return errorBox(r.error);
  const pr = profOf(r, d);
  if (!pr) return errorBox("ไม่มีแถวข้อมูลสำหรับตัวอย่าง (ไม่ได้กรอกค่า F สำหรับกราฟ profile)");
  return { ok: r, pr };
}

/* ---------------------------------------------------------------- 3 */
function section3(d: ReportData, q: EqCounter): HTMLElement[] {
  const C = d.C, sgn = C.flipP ? "+" : "-";
  const out: HTMLElement[] = [heading("h2", "3. วิธีที่ 1: Polynomial degree 5", true), heading("h3", "3.1 หลักการ")];
  out.push(para("ประมาณโมเมนต์ตลอดความยาวฝังด้วยพหุนามดีกรี 5 และบังคับเงื่อนไขขอบเขตที่ผิวดินผ่านสัมประสิทธิ์สามตัวแรก:"));
  out.push(block(q.eq(String.raw`M(z)=\sum_{j=0}^{5}a_j z^j`), "rpt-eq"));
  out.push(block(q.eq(String.raw`a_0=-Fe\;\;[M(0)=-Fe],\quad a_1=-F\;\;[V(0)=-F],\quad a_2=0\;\;[p(0)=0]`), "rpt-eq"));
  if (C.polyML) {
    out.push(para("เมื่อใช้เงื่อนไข M(L) = 0 จะได้ a₅ ในรูปของ a₃ และ a₄ เหลือตัวไม่ทราบค่า 2 ตัว:"));
    out.push(block(q.eq(String.raw`a_5=\frac{K-a_3L^3-a_4L^4}{L^5},\qquad K=Fe+FL`), "rpt-eq"));
    out.push(block(q.eq(String.raw`r_i=M_i+Fe+Fz_i,\quad \varphi_{1,i}=z_i^3-\frac{z_i^5}{L^2},\quad \varphi_{2,i}=z_i^4-\frac{z_i^5}{L},\quad \tilde r_i=r_i-\frac{K z_i^5}{L^5}`), "rpt-eq"));
  } else {
    out.push(block(q.eq(String.raw`r_i=M_i+Fe+Fz_i,\qquad \varphi_{1,i}=z_i^3,\ \varphi_{2,i}=z_i^4,\ \varphi_{3,i}=z_i^5`), "rpt-eq"));
  }
  out.push(para("หาสัมประสิทธิ์ที่เหลือด้วยวิธีกำลังสองน้อยที่สุด (least squares) ผ่านสมการปกติ (normal equations):"));
  out.push(block(q.eq(String.raw`\min\sum_i\Big[${C.polyML ? "\\tilde r_i-a_3\\varphi_{1,i}-a_4\\varphi_{2,i}" : "r_i-a_3\\varphi_{1,i}-a_4\\varphi_{2,i}-a_5\\varphi_{3,i}"}\Big]^2
    \;\Rightarrow\;\mathbf{A}\mathbf{a}=\mathbf{b},\quad A_{jk}=\sum_i\varphi_{j,i}\varphi_{k,i},\quad b_j=\sum_i\varphi_{j,i}${C.polyML ? "\\tilde r_i" : "r_i"}`), "rpt-eq"));
  out.push(block(q.eq(String.raw`V(z)=\frac{dM}{dz}=-F+3a_3z^2+4a_4z^3+5a_5z^4`), "rpt-eq"));
  out.push(block(q.eq(String.raw`p(z)=${sgn}\frac{d^2M}{dz^2}=${sgn}\left(6a_3z+12a_4z^2+20a_5z^3\right)`), "rpt-eq"));

  out.push(heading("h3", "3.2 การแทนค่า"));
  const g = methodGuard(d, "poly");
  if (g instanceof HTMLElement) { out.push(g); return out; }
  const { pr } = g, r = pr.r, P = pr.A.P, st = strainSteps(r, C), ps = polySteps(st.z, st.M, r.F, P), a = ps.a;
  out.push(block(q.eq(String.raw`a_0=-Fe=-${Pn(r.F)}${Pn(P.e)}=${T(a[0])},\qquad a_1=-F=${T(a[1])},\qquad a_2=0`), "rpt-eq"));
  if (ps.withML) out.push(block(q.eq(String.raw`K=Fe+FL=${Pn(r.F)}${Pn(P.e)}+${Pn(r.F)}${Pn(P.L)}=${T(ps.K!)}`), "rpt-eq"));
  const head = ps.withML ? ["i", "z<sub>i</sub>", "M<sub>i</sub>", "r<sub>i</sub>", "φ<sub>1,i</sub>", "φ<sub>2,i</sub>", "r̃<sub>i</sub>"]
                         : ["i", "z<sub>i</sub>", "M<sub>i</sub>", "r<sub>i</sub>", "φ<sub>1,i</sub>", "φ<sub>2,i</sub>", "φ<sub>3,i</sub>"];
  out.push(table(q.tableCaption("ค่าที่ใช้สร้างสมการปกติของ Polynomial"), head,
    st.z.map((z, i) => [String(i + 1), X(z), X(st.M[i]), X(ps.r[i]), ...ps.basis.map(b => X(b[i])), ...(ps.withML ? [X(ps.rr![i])] : [])]), { center: [0] }));
  out.push(block(q.eq(String.raw`${bm(ps.A)}${ps.withML ? "\\begin{bmatrix}a_3\\\\a_4\\end{bmatrix}" : "\\begin{bmatrix}a_3\\\\a_4\\\\a_5\\end{bmatrix}"}=${bm(ps.b.map(v => [v]))}`), "rpt-eq"));
  if (ps.withML) out.push(block(q.eq(String.raw`a_5=\frac{${T(ps.K!)}-${Pn(a[3])}${Pn(P.L)}^3-${Pn(a[4])}${Pn(P.L)}^4}{${Pn(P.L)}^5}=${T(a[5])}`), "rpt-eq"));
  out.push(table(q.tableCaption("สัมประสิทธิ์ของพหุนามที่ได้"), ["สัมประสิทธิ์", "ค่า", "หน่วย"],
    a.map((v, j) => [`a<sub>${j}</sub>`, X(v), j === 0 ? "N·m" : `N·m/m<sup>${j}</sup>`]), { center: [0, 2] }));
  out.push(block(q.eq(String.raw`M(z)=${T(a[0])}${term(a[1], "z")}${term(a[3], "z^3")}${term(a[4], "z^4")}${term(a[5], "z^5")}`), "rpt-eq"));
  out.push(block(q.eq(String.raw`V(z)=${T(a[1])}${term(3 * a[3], "z^2")}${term(4 * a[4], "z^3")}${term(5 * a[5], "z^4")}`), "rpt-eq"));
  const ps6 = C.flipP ? 1 : -1;
  out.push(block(q.eq(String.raw`p(z)=${T(ps6 * 6 * a[3])}z${term(ps6 * 12 * a[4], "z^2")}${term(ps6 * 20 * a[5], "z^3")}`), "rpt-eq"));
  out.push(para(`ความสอดคล้องกับค่าวัด: ${q.inline(`R^2=${T(ps.R2)}`)}, ${q.inline(`\\text{RMSE}=${T(ps.RMSE)}\\ \\text{N}\cdot\text{m}`)} (เส้นโค้งไม่จำเป็นต้องผ่านทุกจุดวัด)`));
  out.push(gaugeTable(q, pr, "ผลของ Polynomial ที่ตำแหน่ง gauge"));
  return out;
}

/* ---------------------------------------------------------------- 4 */
function section4(d: ReportData, q: EqCounter): HTMLElement[] {
  const C = d.C, sp = C.flipP ? -1 : 1;
  const out: HTMLElement[] = [heading("h2", "4. วิธีที่ 2: B-spline linear", true), heading("h3", "4.1 หลักการ")];
  out.push(para("ลากเส้นตรงผ่านทุกจุด (node) ได้แก่ (0, −F·e), ค่าวัด (z<sub>i</sub>, M<sub>i</sub>) ทุก gauge และ (L, 0):"));
  out.push(block(q.eq(String.raw`M(z)=M_i+\frac{M_{i+1}-M_i}{h_i}(z-z_i),\quad z_i\le z\le z_{i+1},\quad h_i=z_{i+1}-z_i`), "rpt-eq"));
  out.push(para("เนื่องจาก M″ ภายในแต่ละช่วงเป็นศูนย์ จึงประมาณ V และ p ที่ node ด้วยผลต่างสืบเนื่อง 3 จุดแบบระยะไม่เท่ากัน (h₁ = z<sub>i</sub> − z<sub>i−1</sub>, h₂ = z<sub>i+1</sub> − z<sub>i</sub>):"));
  out.push(block(q.eq(String.raw`V_i\approx-\frac{h_2}{h_1(h_1+h_2)}M_{i-1}+\frac{h_2-h_1}{h_1h_2}M_i+\frac{h_1}{h_2(h_1+h_2)}M_{i+1}`), "rpt-eq"));
  out.push(block(q.eq(String.raw`p_i\approx${sp === 1 ? "-" : "+"}2\left[\frac{M_{i-1}}{h_1(h_1+h_2)}-\frac{M_i}{h_1h_2}+\frac{M_{i+1}}{h_2(h_1+h_2)}\right]`), "rpt-eq"));
  out.push(block(q.eq(String.raw`z=0:\ V_0=-F,\ p_0=0;\qquad z=L:\ V_n\approx\frac{h_2}{h_1(h_1+h_2)}M_{n-2}-\frac{h_1+h_2}{h_1h_2}M_{n-1}+\frac{h_1+2h_2}{h_2(h_1+h_2)}M_n`), "rpt-eq"));

  out.push(heading("h3", "4.2 การแทนค่า"));
  const g = methodGuard(d, "lin");
  if (g instanceof HTMLElement) { out.push(g); return out; }
  const { pr } = g, r = pr.r, P = pr.A.P, st = strainSteps(r, C), ls = linearSteps(st.z, st.M, r.F, P), n = ls.Z.length - 1;
  out.push(table(q.tableCaption("node และความชันของแต่ละช่วงของ B-spline linear"), ["node i", "z<sub>i</sub> (m)", "M<sub>i</sub> (N·m)", "h<sub>i</sub> (m)", "ความชัน (N)"],
    ls.Z.map((z, i) => [String(i), X(z), X(ls.MM[i]), i < n ? X(ls.Z[i + 1] - z) : "–", i < n ? X(ls.slope[i]) : "–"]), { center: [0] }));
  const sub = (nd: typeof ls.nodes[number], i: number, end: boolean) => {
    const M0 = ls.MM[i - (end ? 2 : 1)], M1 = ls.MM[i - (end ? 1 : 0)], M2 = ls.MM[i + (end ? 0 : 1)], h1 = nd.h1, h2 = nd.h2;
    const V = end
      ? String.raw`V_{${i}}\approx\frac{${T(h2)}}{${T(h1)}(${T(h1)}+${T(h2)})}${Pn(M0)}-\frac{${T(h1)}+${T(h2)}}{${T(h1)}\cdot${T(h2)}}${Pn(M1)}+\frac{${T(h1)}+2(${T(h2)})}{${T(h2)}(${T(h1)}+${T(h2)})}${Pn(M2)}=${T(nd.V)}\ \text{N}`
      : String.raw`V_{${i}}\approx-\frac{${T(h2)}}{${T(h1)}(${T(h1)}+${T(h2)})}${Pn(M0)}+\frac{${T(h2)}-${T(h1)}}{${T(h1)}\cdot${T(h2)}}${Pn(M1)}+\frac{${T(h1)}}{${T(h2)}(${T(h1)}+${T(h2)})}${Pn(M2)}=${T(nd.V)}\ \text{N}`;
    const p = String.raw`p_{${i}}\approx${sp === 1 ? "-" : "+"}2\left[\frac{${T(M0)}}{${T(h1)}(${T(h1)}+${T(h2)})}-\frac{${T(M1)}}{${T(h1)}\cdot${T(h2)}}+\frac{${T(M2)}}{${T(h2)}(${T(h1)}+${T(h2)})}\right]=${T(sp * nd.p)}\ \text{N/m}`;
    return [V, p];
  };
  const central = ls.nodes.find(nd => nd.kind === "central");
  if (central) {
    out.push(para(`ตัวอย่างที่ node ${central.i} (ผลต่างกลาง): h₁ = ${X(central.h1)} m, h₂ = ${X(central.h2)} m`));
    for (const t of sub(central, central.i, false)) out.push(block(q.eq(t), "rpt-eq"));
  }
  const end = ls.nodes[ls.nodes.length - 1];
  out.push(para(`ที่ปลายเสาเข็ม node ${end.i} (ผลต่างด้านเดียวจาก 3 node สุดท้าย): h₁ = ${X(end.h1)} m, h₂ = ${X(end.h2)} m`));
  for (const t of sub(end, end.i, true)) out.push(block(q.eq(t), "rpt-eq"));
  const kind = { bc: "เงื่อนไขขอบเขต", central: "ผลต่างกลาง", end: "ผลต่างด้านเดียว" };
  out.push(table(q.tableCaption("แรงเฉือนและแรงต้านของดินที่ node ของ B-spline linear"), ["node i", "z<sub>i</sub> (m)", "วิธีคำนวณ", "V<sub>i</sub> (N)", "p<sub>i</sub> (N/m)"],
    ls.nodes.map(nd => [String(nd.i), X(ls.Z[nd.i]), kind[nd.kind], X(nd.V), X(sp * nd.p)]), { center: [0, 2] }));
  out.push(para("ค่า V และ p ที่ความลึกใด ๆ ระหว่าง node ใช้การประมาณค่าในช่วงแบบเส้นตรง"));
  return out;
}

/* ---------------------------------------------------------------- 5 */
function section5(d: ReportData, q: EqCounter): HTMLElement[] {
  const C = d.C, sgn = C.flipP ? "+" : "-";
  const out: HTMLElement[] = [heading("h2", "5. วิธีที่ 3: Cubic spline", true), heading("h3", "5.1 หลักการ")];
  out.push(para("ใช้ cubic spline แบบ interpolating (ต่อเนื่องถึงอนุพันธ์อันดับสอง) ผ่าน node: (0, −F·e), knot อิสระ (z<sub>k</sub> = z<sub>1</sub>/2, M<sub>k</sub>), ค่าวัดทุก gauge และ (L, 0) โดยให้ m<sub>i</sub> = M″(z<sub>i</sub>):"));
  out.push(block(q.eq(String.raw`S_i(z)=\frac{m_i(z_{i+1}-z)^3+m_{i+1}(z-z_i)^3}{6h_i}+\Big(\frac{M_i}{h_i}-\frac{m_ih_i}{6}\Big)(z_{i+1}-z)+\Big(\frac{M_{i+1}}{h_i}-\frac{m_{i+1}h_i}{6}\Big)(z-z_i)`), "rpt-eq"));
  out.push(block(q.eq(String.raw`h_{i-1}m_{i-1}+2(h_{i-1}+h_i)m_i+h_im_{i+1}=6\Big[\frac{M_{i+1}-M_i}{h_i}-\frac{M_i-M_{i-1}}{h_{i-1}}\Big],\quad i=1..n-1`), "rpt-eq"));
  out.push(block(q.eq(String.raw`m_0=0\ [p(0)=0],\qquad \frac{M_1-M_0}{h_0}-\frac{h_0(2m_0+m_1)}{6}=-F\ [V(0)=-F]`), "rpt-eq"));
  out.push(para("ระบบสมการข้างต้นเป็นเชิงเส้นใน M<sub>k</sub> จึงเขียนคำตอบได้ในรูป m = u + M<sub>k</sub> w โดย u คือคำตอบเมื่อ M<sub>k</sub> = 0 และ w = m(M<sub>k</sub> = 1) − u แล้วเลือก M<sub>k</sub> ให้เส้นโค้งเรียบที่สุด:"));
  out.push(block(q.eq(String.raw`M_k=\arg\min\int_0^L\big(S''\big)^2dz=-\frac{\langle u,w\rangle}{\langle w,w\rangle},\qquad \langle a,b\rangle=\sum_{i=0}^{n-1}\frac{h_i}{6}\left(2a_ib_i+a_ib_{i+1}+a_{i+1}b_i+2a_{i+1}b_{i+1}\right)`), "rpt-eq"));
  out.push(block(q.eq(String.raw`V(z)=S'(z),\qquad p(z)=${sgn}S''(z)`), "rpt-eq"));

  out.push(heading("h3", "5.2 การแทนค่า"));
  const g = methodGuard(d, "cub");
  if (g instanceof HTMLElement) { out.push(g); return out; }
  const { pr } = g, r = pr.r, P = pr.A.P, st = strainSteps(r, C), cs = cubicSteps(st.z, st.M, r.F, P), n = cs.Z.length - 1;
  out.push(block(q.eq(String.raw`z_k=\frac{z_1}{2}=\frac{${T(cs.Z[2])}}{2}=${T(cs.zk)}\ \text{m}`), "rpt-eq"));
  out.push(table(q.tableCaption("node, ช่วง h และผลเฉลยส่วนประกอบ u, w ของ Cubic spline"),
    ["node i", "z<sub>i</sub> (m)", "h<sub>i</sub> (m)", "u<sub>i</sub>", "w<sub>i</sub>"],
    cs.Z.map((z, i) => [String(i), X(z), i < n ? X(cs.h[i]) : "–", X(cs.u[i]), X(cs.w[i])]), { center: [0] }));
  out.push(block(q.eq(String.raw`\langle u,w\rangle=${T(cs.ipUW)},\qquad \langle w,w\rangle=${T(cs.ipWW)}`), "rpt-eq"));
  out.push(block(q.eq(String.raw`M_k=-\frac{${T(cs.ipUW)}}{${T(cs.ipWW)}}=${T(cs.Mk)}\ \text{N}\cdot\text{m}`), "rpt-eq"));
  out.push(table(q.tableCaption("ค่าโมเมนต์และ M″ ที่ node ของ Cubic spline"), ["node i", "z<sub>i</sub> (m)", "M<sub>i</sub> (N·m)", "m<sub>i</sub> = u<sub>i</sub> + M<sub>k</sub>w<sub>i</sub> (N/m)"],
    cs.Z.map((z, i) => [String(i), X(z), X(cs.MM[i]), X(cs.m[i])]), { center: [0] }));
  out.push(table(q.tableCaption("สัมประสิทธิ์ของแต่ละช่วง S(z) = c₀ + c₁t + c₂t² + c₃t³, t = z − zᵢ"),
    ["ช่วง i", "z<sub>i</sub> – z<sub>i+1</sub> (m)", "c<sub>0</sub>", "c<sub>1</sub>", "c<sub>2</sub>", "c<sub>3</sub>"],
    cs.coef.map((c, i) => [String(i), `${X(cs.Z[i])} – ${X(cs.Z[i + 1])}`, ...c.map(X)]), { center: [0] }));
  out.push(gaugeTable(q, pr, "ผลของ Cubic spline ที่ตำแหน่ง gauge"));
  return out;
}

/* ---------------------------------------------------------------- 6 */
function section6(d: ReportData, q: EqCounter): HTMLElement[] {
  const C = d.C, bc = d.bc;
  const out: HTMLElement[] = [heading("h2", `6. การแอ่นตัวตาม ${BC_NAME[bc]}`, true), heading("h3", "6.1 หลักการ")];
  out.push(para(`อินทิเกรตสมการคาน E<sub>p</sub>I<sub>p</sub>y″ = M แบบแม่นตรงทีละช่วงของเส้นโค้งโมเมนต์ (สมการในหัวข้อนี้เขียนในรูปก่อนกลับเครื่องหมาย y${C.flipY ? " — ผลลัพธ์ที่แสดงในตารางกลับเครื่องหมายแล้ว" : ""})`));
  out.push(block(q.eq(String.raw`\theta(z)=\theta_0+\Theta_p(z),\quad y(z)=y_0+\theta_0z+Y_p(z),\qquad \Theta_p(z)=\frac{1}{E_pI_p}\int_0^zM\,d\zeta,\quad Y_p(z)=\int_0^z\Theta_p\,d\zeta`), "rpt-eq"));
  if (bc === 1) out.push(block(q.eq(String.raw`y(L)=0,\ \theta(L)=0\ \Rightarrow\ \theta_0=-\Theta_p(L),\quad y_0=-Y_p(L)-\theta_0L`), "rpt-eq"));
  else if (bc === 2) {
    out.push(block(q.eq(String.raw`y(L)=0,\quad y(-h)=y_0-\theta_0h+A=y_{LVDT}\ \Rightarrow\ \theta_0=\frac{-Y_p(L)-y_{LVDT}+A}{L+h},\quad y_0=-Y_p(L)-\theta_0L`), "rpt-eq"));
    out.push(block(q.eq(String.raw`A=-\frac{F}{E_pI_p}\Big(\frac{eh^2}{2}-\frac{h^3}{6}\Big)\ (h\le e),\qquad A=-\frac{Fe^3}{3E_pI_p}-\frac{Fe^2}{2E_pI_p}(h-e)\ (h>e)`), "rpt-eq"));
  } else out.push(block(q.eq(String.raw`y(0)=y_0=y_{LVDT},\quad y(L)=0\ \Rightarrow\ \theta_0=-\frac{Y_p(L)+y_0}{L}`), "rpt-eq"));

  METHODS.forEach((m, idx) => {
    out.push(heading("h3", `6.${idx + 2} ${METHOD_NAME[m]}`));
    const g = methodGuard(d, m);
    if (g instanceof HTMLElement) { out.push(g); return; }
    const { pr } = g, r = pr.r, P = pr.A.P, ds = deflectionSteps(pr.A.fit.Mpp, r.F, P, bc, lvInternal(r, C));
    out.push(block(q.eq(String.raw`E_pI_p=${T(ds.EI)}\ \text{N}\cdot\text{m}^2,\quad Y_p(L)=${T(ds.YL)}\ \text{m},\quad \Theta_p(L)=${T(ds.TL)}\ \text{rad}`), "rpt-eq"));
    if (bc === 1) {
      out.push(block(q.eq(String.raw`\theta_0=-${Pn(ds.TL)}=${T(ds.C2)}\ \text{rad},\qquad y_0=-${Pn(ds.YL)}-${Pn(ds.C2)}${Pn(P.L)}=${T(ds.C1)}\ \text{m}`), "rpt-eq"));
    } else if (bc === 2) {
      out.push(block(q.eq(String.raw`A=${T(ds.A!)}\ \text{m},\quad y_{LVDT}=${T(ds.lv)}\ \text{m},\quad \theta_0=\frac{-${Pn(ds.YL)}-${Pn(ds.lv)}+${Pn(ds.A!)}}{${T(P.L)}+${T(P.h)}}=${T(ds.C2)}\ \text{rad}`), "rpt-eq"));
      out.push(block(q.eq(String.raw`y_0=-${Pn(ds.YL)}-${Pn(ds.C2)}${Pn(P.L)}=${T(ds.C1)}\ \text{m}`), "rpt-eq"));
    } else {
      out.push(block(q.eq(String.raw`y_0=y_{LVDT}=${T(ds.C1)}\ \text{m},\qquad \theta_0=-\frac{${T(ds.YL)}+${Pn(ds.C1)}}{${T(P.L)}}=${T(ds.C2)}\ \text{rad}`), "rpt-eq"));
    }
    const zs = [0, ...C.pyZ.filter(z => z !== 0)];
    out.push(table(q.tableCaption(`การแอ่นตัวและมุมหมุนของ ${METHOD_NAME[m]}`), ["z (m)", "y (mm)", "θ (rad)"],
      zs.map(z => [X(z), X(pr.A.d.y(z) * 1000), X(pr.A.d.th(z))])));
  });
  return out;
}

export function sectionBlocks(d: ReportData, q: EqCounter): HTMLElement[] {
  return [...section1(d, q), ...section2(d, q), ...section3(d, q), ...section4(d, q), ...section5(d, q), ...section6(d, q)];
}
