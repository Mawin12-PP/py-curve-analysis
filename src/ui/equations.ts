/* Ported from ref/index.html:926-968 — every TeX string is verbatim. */
import { BC_NAME } from "../analysis/names";
import { S } from "../state";
import { $ } from "./dom";
import { lib } from "./libs";

function tex(s: string): string { return lib.katex.renderToString(s, { displayMode: true, throwOnError: false }); }

export const EQS_PLACEHOLDER = `<div class="empty">สมการจะแสดงตามวิธี fit และเงื่อนไขขอบเขตที่ใช้ หลังจากกด <b>วิเคราะห์</b></div>`;

export function renderEqs(): void {
  const R = S.R!, C = R.C;
  let h = `<h3>นิยามและการแปลงค่า</h3>
  ${tex(String.raw`M_i = ${C.flip ? "-" : ""}\varepsilon_i \times CF,\qquad V=\frac{dM}{dz},\qquad p=${C.flipP ? "+" : "-"}\frac{dV}{dz}=${C.flipP ? "+" : "-"}\frac{d^2M}{dz^2},\qquad M = ${C.flipY ? "-" : ""}E_pI_p\,\frac{d^2y}{dz^2}`)}
  ${C.flipP || C.flipY ? `<p>กลับเครื่องหมายผลลัพธ์: ${[C.flipP ? "soil reaction" : "", C.flipY ? "deflection (y, θ) — ค่า LVDT ใน BC เทียบกับ y หลังกลับเครื่องหมาย" : ""].filter(Boolean).join(" · ")} · สมการด้านล่างเขียนในรูปก่อนกลับเครื่องหมาย${C.flipY ? " (y<sub>LVDT</sub> ในสมการ BC จึงเท่ากับ −ค่า LVDT)" : ""}</p>` : ""}
  <p>z วัดลงจากผิวดิน · หน่วย: M (N·m), V (N), p (N/m), y (mm), z (m) · F ของแต่ละแถวอ่านจาก load cell</p>`;
  if (R.method === "poly"){
    h += `<h3>Polynomial degree 5 (constrained least squares)</h3>
    ${tex(String.raw`M(z)=\sum_{j=0}^{5}a_j z^j,\qquad a_0=-Fe\;\;[M(0)=-Fe],\quad a_1=-F\;\;[V(0)=-F],\quad a_2=0\;\;[p(0)=0]`)}
    ${C.polyML ? tex(String.raw`M(L)=0:\quad a_5=\frac{Fe+FL-a_3L^3-a_4L^4}{L^5}`) : ""}
    ${tex(String.raw`\min_{${C.polyML ? "a_3,a_4" : "a_3,a_4,a_5"}}\ \sum_{i}\big[M_i-M(z_i)\big]^2`)}
    ${tex(String.raw`V(z)=-F+3a_3z^2+4a_4z^3+5a_5z^4,\qquad p(z)=-\left(6a_3z+12a_4z^2+20a_5z^3\right)`)}
    <p>เส้นโค้ง M ไม่จำเป็นต้องผ่านทุกจุดวัด (เป็น least squares) · ค่า R² และ RMSE แสดงอยู่ในตารางผลลัพธ์</p>`;
  } else if (R.method === "lin"){
    h += `<h3>B-spline linear (degree 1) — ผ่านทุกจุดวัด</h3>
    <p>จุด (node): (0, −F·e), (z<sub>i</sub>, M<sub>i</sub>) ทุก gauge และ (L, 0)</p>
    ${tex(String.raw`M(z)=M_i+\frac{M_{i+1}-M_i}{h_i}(z-z_i),\quad z_i\le z\le z_{i+1},\quad h_i=z_{i+1}-z_i`)}
    <p>M″ ภายในแต่ละช่วงเป็นศูนย์ จึงประมาณ V และ p ที่ node ด้วย finite difference 3 จุดแบบระยะไม่เท่ากัน (h₁ = z<sub>i</sub> − z<sub>i−1</sub>, h₂ = z<sub>i+1</sub> − z<sub>i</sub>):</p>
    ${tex(String.raw`V_i\approx-\frac{h_2}{h_1(h_1+h_2)}M_{i-1}+\frac{h_2-h_1}{h_1h_2}M_i+\frac{h_1}{h_2(h_1+h_2)}M_{i+1}`)}
    ${tex(String.raw`p_i\approx-2\left[\frac{M_{i-1}}{h_1(h_1+h_2)}-\frac{M_i}{h_1h_2}+\frac{M_{i+1}}{h_2(h_1+h_2)}\right]`)}
    ${tex(String.raw`z=0:\ V_0=-F,\ p_0=0\ \text{(BC)}\qquad z=L:\ V_n\approx\frac{h_2}{h_1(h_1+h_2)}M_{n-2}-\frac{h_1+h_2}{h_1h_2}M_{n-1}+\frac{h_1+2h_2}{h_2(h_1+h_2)}M_n,\ \ p_n=p\text{ ของ 3 node สุดท้าย}`)}
    <p>กราฟ V และ p แสดงค่าที่ node และเชื่อมด้วยเส้นตรง · ค่า p ที่ความลึกใด ๆ (p–y) ใช้การ interpolate เชิงเส้นระหว่าง node</p>`;
  } else {
    h += `<h3>Cubic spline (interpolating, C²) + knot อิสระ 1 จุด — ผ่านทุกจุดวัด</h3>
    <p>จุด (node): (0, −F·e), knot อิสระ (z<sub>k</sub> = z<sub>1</sub>/2, M<sub>k</sub>), (z<sub>i</sub>, M<sub>i</sub>) ทุก gauge และ (L, 0) · ตัวแปร m<sub>i</sub> = M″(z<sub>i</sub>)</p>
    ${tex(String.raw`S_i(z)=\frac{m_i(z_{i+1}-z)^3+m_{i+1}(z-z_i)^3}{6h_i}+\Big(\frac{M_i}{h_i}-\frac{m_ih_i}{6}\Big)(z_{i+1}-z)+\Big(\frac{M_{i+1}}{h_i}-\frac{m_{i+1}h_i}{6}\Big)(z-z_i)`)}
    ${tex(String.raw`h_{i-1}m_{i-1}+2(h_{i-1}+h_i)m_i+h_im_{i+1}=6\Big[\frac{M_{i+1}-M_i}{h_i}-\frac{M_i-M_{i-1}}{h_{i-1}}\Big],\quad i=1..n-1`)}
    ${tex(String.raw`\text{BC: }m_0=0\ [p(0)=0],\qquad S'(0)=\frac{M_1-M_0}{h_0}-\frac{h_0(2m_0+m_1)}{6}=-F\ [V(0)=-F]`)}
    ${tex(String.raw`M_k=\arg\min\int_0^L\big(S''(z)\big)^2dz=\arg\min\int_0^L p(z)^2\,dz\quad(\text{m เป็นเชิงเส้นใน }M_k\Rightarrow\text{ หาคำตอบแบบปิด})`)}
    <p>เกณฑ์ “เส้นเรียบที่สุด” ใช้กำหนดค่า M<sub>k</sub> เท่านั้น มิใช่เงื่อนไขขอบเขตเพิ่มเติม · ผลทางคณิตศาสตร์ของการหาค่าต่ำสุดนี้ทำให้ p(L) = 0 โดยอัตโนมัติ · ค่า M<sub>k</sub> แสดงเป็นจุด △ ในกราฟโมเมนต์</p>
    ${tex(String.raw`V(z)=S'(z),\qquad p(z)=-S''(z)`)}`;
  }
  h += `<h3>การแอ่นตัว — ${BC_NAME[R.bc]}</h3>
  ${tex(String.raw`\theta(z)=\theta_0+\frac{1}{E_pI_p}\int_0^z M\,d\zeta,\qquad y(z)=y_0+\theta_0 z+\frac{1}{E_pI_p}\int_0^z\!\!\int_0^{\zeta} M\,ds\,d\zeta\quad\text{(อินทิเกรตแม่นตรงทีละช่วง)}`)}`;
  if (R.bc === 1) h += tex(String.raw`y(L)=0,\ \ \theta(L)=0\ \Rightarrow\ \theta_0=-\Theta_p(L),\ \ y_0=-Y_p(L)-\theta_0L`);
  else if (R.bc === 2) h += tex(String.raw`y(L)=0,\quad y(-h)=y_0-\theta_0h-\frac{F}{E_pI_p}\Big(\frac{eh^2}{2}-\frac{h^3}{6}\Big)=y_{LVDT}\ \ (h\le e)`) +
      `<p>ช่วงเหนือผิวดินเป็นคานยื่นที่ไม่มีดิน M = −F(e + z), V = −F สำหรับ −e ≤ z ≤ 0 และ M = 0 เหนือจุดให้แรง (กรณี h > e: y เป็นเส้นตรงต่อจาก z = −e)</p>`;
  else h += tex(String.raw`y(0)=y_0=y_{LVDT},\qquad y(L)=0\ \Rightarrow\ \theta_0=-\frac{Y_p(L)+y_0}{L}`);
  h += `<p>Θ<sub>p</sub>, Y<sub>p</sub> = ผลการอินทิเกรตชั้นที่ 1 และ 2 ของ M/E<sub>p</sub>I<sub>p</sub> จาก z = 0 (ค่าเริ่มต้นเท่ากับศูนย์)</p>`;
  $("eqs").innerHTML = h;
}
