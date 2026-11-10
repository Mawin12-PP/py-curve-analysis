# รายงานวิชาการในแท็บ "สมการและทฤษฎี" — Implementation Plan

> แผนก่อนหน้า (ปรับหน้าตา 8 task) ทำเสร็จแล้วและอยู่ใน git history (`git show 042d05a:docs/plan.md`)

**Goal:** เพิ่มรายงานวิชาการขนาด A4 ต่อท้ายเนื้อหาสมการเดิมในแท็บ "สมการและทฤษฎี" แสดงวิธีคิดทุกขั้นแบบแทนตัวเลขจริงของแถวตัวอย่าง เทียบ 3 วิธี fit (ตาราง + กราฟวางคู่) ส่งออกเป็น PDF (ภาพ) และพิมพ์ (vector) ได้

**Architecture:** แยกเป็น 3 ชั้น: `src/report/compute.ts` เรียก `runAnalysis()` เดิมครบ 3 วิธี; `src/report/steps.ts` คำนวณค่ากลาง (ค่าในเมทริกซ์, u, w, M_k, C₁, C₂ ฯลฯ) ด้วยนิพจน์เดียวกับ `src/core/` แล้ว test ยืนยันว่าผลลัพธ์สุดท้ายตรงกับ core ทุกบิต; `src/report/*.ts` สร้าง HTML ของรายงาน จากนั้นแบ่งหน้า A4 ด้วย paginator ที่วัดความสูงทีละ block ภาพกราฟสร้างด้วย `Plotly.toImage(figure)` โดยไม่วาดลง DOM ส่วน PDF ได้จากการแปลงแต่ละหน้าเป็นภาพด้วย `html-to-image` (ใช้ตัว render ของเบราว์เซอร์เอง ภาษาไทยและ KaTeX จึงตรงกับหน้าจอ) แล้วรวมด้วย `jsPDF`

**Tech Stack:** โปรเจกต์เดิม (Vite + Vanilla TS + Vitest/jsdom, Plotly 2.35.2, KaTeX 0.16.11) + `html-to-image@1.11.11` + `jspdf` (3.x เวอร์ชันล่าสุดที่ `npm audit` ไม่มี advisory ตอนติดตั้ง pin แบบ exact)

**Spec:** ภาคผนวก A ท้ายไฟล์ (21 ข้อที่ยืนยันแล้ว)

## Global Constraints

- ห้ามแก้ `src/core/**`, `src/analysis/**` และ `ref/index.html` รายงานคำนวณผ่าน `runAnalysis()` เท่านั้น ค่ากลางที่คำนวณซ้ำใน `steps.ts` ต้องตรงกับ core ทุกบิต (มี test บังคับ)
- เนื้อหา `#eqs` เดิมต้องเหมือนเดิมทุกสตริง TeX และต้อง render ก่อนรายงานเสมอ (`renderEqs()` ก่อน `renderReport()`)
- ตัวเลขที่แสดงในรายงานใช้เลขนัยสำคัญ 4 ตัว ปัดเฉพาะตอนแสดง: `≥ 1e4` หรือ `< 1e-3` (ไม่ใช่ 0) ใช้รูป `a.bcd × 10ⁿ`; ไม่ finite แสดง `–`; ลบใช้ `−` (U+2212) ในข้อความ และ `-` ใน TeX
- หน้า A4 แนวตั้ง กว้าง 794 px × สูง 1123 px (96 dpi) ขอบ 72 px ทุกด้าน พื้นที่เนื้อหา 650 × 979 px รวมแถบท้ายหน้า; ท้ายหน้าเขียน `หน้า x / y`
- เลขสมการใช้ `\tag{n}` ของ KaTeX เริ่ม 1 ใหม่ทุกครั้งที่ render รายงาน
- ข้อความในภาพกราฟของรายงานต้องเป็น ASCII ล้วน (ชื่อแกน, ชื่อเส้น, title) เพราะภาพ SVG→PNG ไม่โหลด web font ภาษาไทย; คำอธิบายภาษาไทยเขียนใน `<figcaption>` HTML ใต้ภาพ
- หัวรายงานใช้ข้อมูลอัตโนมัติเท่านั้น ไม่มีช่องชื่อผู้จัดทำ ชื่อรายงาน: `รายงานการวิเคราะห์ p–y curve จากผลการวัด strain gauge`
- วันที่สร้างใช้ `new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" })`
- แถบเครื่องมือรายงาน (`#rptBar`: `#rptRow`, `#rptPdf`, `#rptPrint`) อยู่บนสุดของ `#panel-theory` และไม่อยู่ในภาพ PDF หรือหน้าพิมพ์
- ชื่อไฟล์ PDF: `${S.fileName}_report_bc${S.bc}.pdf`; ภาพหน้า PDF ใช้ `pixelRatio: 2`, JPEG quality `0.92`, วางเต็มหน้า A4 210 × 297 mm
- บนจอแคบ ย่อทั้งหน้า A4 ด้วย `transform: scale(k)` โดย `k = min(1, ความกว้าง container / 794)` ห้ามจัดเนื้อหาใหม่ (reflow)

## Review Focus

1. **บางวิธีคำนวณไม่ได้** (เช่น gauge ที่ z = 0 ทำให้ B-spline และ Cubic ใช้ไม่ได้ แต่ Polynomial ใช้ได้): หัวข้อ 4–5 และคอลัมน์/ภาพของวิธีนั้นต้องแสดงข้อความ error เดิม ส่วนวิธีอื่นแสดงครบ — test ใน Task 4
2. **เปลี่ยน BC, วิธี fit หรือแถวตัวอย่างหลังสร้างรายงานแล้ว**: รายงานต้องสร้างใหม่ทันทีและตรงกับ BC ปัจจุบัน — test ใน Task 6
3. **ข้อความภาษาไทยในภาพกราฟกลายเป็นกล่องสี่เหลี่ยม**: ทุกสตริงใน figure ของรายงานต้องเป็น ASCII — test ใน Task 5
4. **block ที่สูงเกินหนึ่งหน้า** (gauge จำนวนมาก, ค่า F หลายค่า): ต้องถูกย่อให้พอดีหน้า ไม่ล้นหรือถูกตัด — test ใน Task 3
5. **กด PDF ก่อนมีรายงาน หรือกดซ้ำระหว่างกำลังสร้าง**: ปุ่มต้อง disabled และไม่สร้างไฟล์ซ้ำ — test ใน Task 7

---

## File Structure

```
src/report/format.ts      sig4Text, sig4Tex
src/report/compute.ts     computeReport — รัน 3 วิธี + เลือกแถวตัวอย่าง
src/report/steps.ts       ค่ากลางของแต่ละวิธีและการแอ่นตัว (สำหรับแสดงผล)
src/report/eq.ts          ตัวนับเลขสมการ + render KaTeX
src/report/sections.ts    HTML ของหัวข้อ 1–6
src/report/compare.ts     หัวข้อ 7: ตารางเทียบ + figure spec ของกราฟวางคู่
src/report/figures.ts     สร้างภาพจาก figure spec ด้วย Plotly.toImage
src/report/paginate.ts    แบ่ง block ลงหน้า A4 + ย่อ block ที่สูงเกิน
src/report/pdf.ts         exportPdf, printReport
src/ui/report-panel.ts    แถบเครื่องมือ, renderReport, ย่อหน้าบนจอแคบ
src/styles/report.css     หน้า A4, ตาราง, figure, @media print
index.html                เพิ่ม #rptBar และ #report ใน #panel-theory
src/ui/analyse-action.ts  เรียก renderReport หลัง renderEqs / ล้างรายงานเมื่อ error
tests/report.*.test.ts
```

---

### Task 1: รูปแบบตัวเลข + คำนวณ 3 วิธี

**Files:**
- Create: `src/report/format.ts`, `src/report/compute.ts`
- Test: `tests/report.compute.test.ts`

**Interfaces:**
- Consumes: `collect`, `runAnalysis` (`src/analysis/*`), `COLORS` (`src/ui/chart-theme.ts`), `Scenario`/`driveApp` test helpers
- Produces:
  - `sig4Text(v: number): string`, `sig4Tex(v: number): string`
  - `type MethodResult = { method: Method; ok: true; R: AnalysisResult } | { method: Method; ok: false; error: string }`
  - `type ReportData = { C: Collected; bc: BC; fileName: string; sheetName: string; methods: Record<Method, MethodResult>; rowChoices: { k: number; label: string }[]; row: number /* index into rowChoices */ }`
  - `computeReport(C: Collected, sheet: SheetView, lastRow: string, bc: BC, meta: { fileName: string; sheetName: string }, rowChoice: number): ReportData | null` — คืน `null` เมื่อ `runAnalysis` ล้มด้วย stage `"input"` หรือ `"rows"` (ไม่ขึ้นกับวิธี); `rowChoices` มาจาก `R.prof` ของวิธีแรกที่สำเร็จตามลำดับ `poly, lin, cub` label = `F = ${F.toFixed(1)} N (row ${row})`; ถ้าไม่มีวิธีใดสำเร็จ `rowChoices = []`

- [ ] **Step 1: test** `report.compute.test.ts`:
  - `"sig4Text"`: `−12.35` จาก `-12.3456`; `"0.1000"` จาก `0.1`; `"4.380 × 10⁴"` จาก `43800`; `"1.235 × 10⁻⁴"` จาก `0.00012345`; `"0"` จาก `0`; `"–"` จาก `NaN`
  - `"sig4Tex"`: `"-12.35"`, `"4.380\\times10^{4}"`, `"1.235\\times10^{-4}"`
  - `"each method equals runAnalysis"`: ทุก `OK_SCENARIOS` แต่ละวิธี `MethodResult.R` ต้อง `expectBitEqual` กับ `runAnalysis(...)` ของวิธีนั้นโดยตรง (ignore `color`) หรือ `error` เท่ากับ `out.text` ของ stage `"method"`
  - `"gauge at z=0"`: scenario `poly-gauge-at-0` → `poly.ok === true`, `lin.ok === false`, `cub.ok === false`, `lin.error` มี `"มี gauge ที่ z = 0"`
  - `"input error returns null"`: scenario `err-no-F` → `null`
- [ ] **Step 2:** รัน `npx vitest run tests/report.compute.test.ts` — คาดว่า FAIL (ไม่พบโมดูล)
- [ ] **Step 3:** เขียน `format.ts` และ `compute.ts` ตาม Interfaces
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS
- [ ] **Step 5:** commit `feat(report): number formatting and three-method computation`

### Task 2: ค่ากลางแสดงวิธีคิด (steps)

**Files:**
- Create: `src/report/steps.ts`
- Test: `tests/report.steps.test.ts`

**Interfaces:**
- Consumes: `DataRow`, `Collected`, `FitParams`, `ppEval`, `ppInteg`, `ppScale` (import ได้ ห้ามแก้)
- Produces:
  - `strainSteps(r: DataRow, C: Collected): { z: number[]; eps: number[]; sign: 1 | -1; M: number[] }`
  - `polySteps(z, M, F, P): { r: number[]; withML: boolean; b3?: number[]; b4?: number[]; rr?: number[]; K?: number; A: number[][]; b: number[]; a: number[]; Mfit: number[]; R2: number; RMSE: number }` — `A`, `b` คือ normal equations ที่ `lsq()` สร้าง (2×2 หรือ 3×3)
  - `linearSteps(z, M, F, P): { Z: number[]; MM: number[]; slope: number[]; nodes: { i: number; h1: number; h2: number; V: number; p: number }[] }`
  - `cubicSteps(z, M, F, P): { Z: number[]; h: number[]; zk: number; u: number[]; w: number[]; ipUW: number; ipWW: number; Mk: number; m: number[]; coef: number[][] }`
  - `deflectionSteps(Mpp: PP, F: number, P: FitParams, bc: BC, lv: number): { EI: number; YL: number; TL: number; A?: number; C1: number; C2: number }`

- [ ] **Step 1: test** `report.steps.test.ts` — ทุก `OK_SCENARIOS` × แถว `R.prof[0]` × 3 วิธี (ข้ามวิธีที่ error):
  - `polySteps(...).a` `expectBitEqual` กับ `fit.coef`; `R2`, `RMSE` เท่ากับ `fit.R2`, `fit.RMSE`; `lsq` ซ้ำจาก `A`,`b` ด้วย `solve(A, b)` ได้ `[a3,a4]` หรือ `[a3,a4,a5]` ตรงบิต
  - `linearSteps(...).nodes[*].V/p` เท่ากับ `fit.nodes.Vn/pn` ที่ `i` เดียวกัน (ก่อนกลับเครื่องหมาย p: ใช้ scenario ที่ `flipP` ปิด หรือเทียบกับ `-pn` เมื่อเปิด)
  - `cubicSteps(...).Mk` เท่ากับ `fit.knot.M`; `.m` เท่ากับ `fit.m`; `.coef` เท่ากับ `fit.Mpp.c`
  - `deflectionSteps(...).C1/C2` เท่ากับ `d0.y0/d0.th0` ของ `deflection()` ภายใน (คำนวณ `deflection()` ซ้ำใน test ด้วยอินพุตเดียวกับ `analyseRow`)
  - `strainSteps(...).M` เท่ากับ `analyseRow(...).M`
- [ ] **Step 2:** รัน `npx vitest run tests/report.steps.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `steps.ts` ด้วยนิพจน์และลำดับเดียวกับ `src/core/fit.ts`, `src/core/deflection.ts`, `src/analysis/run.ts` (ระบุบรรทัดต้นทางในคอมเมนต์ทุกฟังก์ชัน)
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS ทุกกรณี
- [ ] **Step 5:** commit `feat(report): intermediate calculation steps matching core bit-for-bit`

### Task 3: Paginator หน้า A4

**Files:**
- Create: `src/report/paginate.ts`, `src/styles/report.css`
- Test: `tests/report.paginate.test.ts`

**Interfaces:**
- Produces:
  - `PAGE = { w: 794, h: 1123, margin: 72, footer: 28 }`; ความสูงเนื้อหาต่อหน้า `CONTENT_H = PAGE.h - 2*PAGE.margin - PAGE.footer` (= 951)
  - `paginate(blocks: HTMLElement[], measure: (el: HTMLElement) => number): HTMLElement[]` — คืน `.rpt-page` ตามลำดับ แต่ละหน้ามี `.rpt-page__body` และ `.rpt-page__foot` (`หน้า x / y`); block ที่มี `data-break="before"` ขึ้นหน้าใหม่เสมอ (ใช้กับหัวข้อระดับ 1); block ที่สูงกว่า `CONTENT_H` ถูกห่อด้วย `.rpt-fit` และ `style.transform = scale(CONTENT_H / h)` พร้อมกำหนด `height` เป็น `CONTENT_H`px; หัวข้อ (`h2`, `h3`) ที่เป็น block สุดท้ายของหน้าให้ย้ายไปหน้าถัดไปพร้อม block ถัดไป (ห้ามหัวข้อค้างท้ายหน้า)

- [ ] **Step 1: test** `report.paginate.test.ts` (ใช้ `measure` ปลอมที่อ่าน `data-h`):
  - `"packs blocks"`: block สูง `[400, 400, 400]` → 2 หน้า (2 + 1 block)
  - `"break before"`: block ที่ 2 มี `data-break="before"` → 2 หน้า แม้รวมกันไม่เกิน
  - `"oversize block is scaled"` (Review Focus 4): block สูง `1902` → อยู่หน้าเดียว, มี `.rpt-fit`, `transform` เท่ากับ `scale(0.5)`
  - `"no orphan heading"`: `[h2 50, p 880, h3 30, table 300]` → `h3` อยู่หน้า 2 คู่กับ table
  - `"footer"`: ข้อความท้ายหน้า `หน้า 1 / 2`, `หน้า 2 / 2`
- [ ] **Step 2:** รัน `npx vitest run tests/report.paginate.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `paginate.ts`; `report.css` กำหนด `.rpt-page` = 794×1123 px พื้นขาว เงา, ฟอนต์ IBM Plex Sans Thai 11pt (= 14.67px) line-height 1.6, ตาราง border บาง หัวตารางพื้น `--thead`, `figcaption` ตัวเอียงกึ่งกลาง, `@media print { @page { size: A4; margin: 0 } body > *:not(main), .tabs, .statusbar, #rptBar, #eqs, .appfoot { display:none } .rpt-page { break-after: page; box-shadow: none; transform: none } }` และซ่อน panel อื่นนอกจาก `#panel-theory`
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS
- [ ] **Step 5:** commit `feat(report): A4 paginator and report styles`

### Task 4: เนื้อหาหัวข้อ 1–6

**Files:**
- Create: `src/report/eq.ts`, `src/report/sections.ts`
- Test: `tests/report.sections.test.ts`

**Interfaces:**
- Consumes: `ReportData`, `*Steps`, `sig4Text`, `sig4Tex`, `lib.katex`
- Produces:
  - `class EqCounter { n: number; tables: number; figs: number; eq(tex: string): string; tableCaption(text: string): string; figCaption(text: string): string }` — `eq` = `renderToString(tex + "\\tag{n}", { displayMode: true, throwOnError: false })`; `tableCaption` คืน `ตารางที่ ${++tables} ${text}`; `figCaption` คืน `รูปที่ ${++figs} ${text}` (ตัวนับเดียวกันใช้ต่อใน Task 5)
  - `sectionBlocks(d: ReportData, eq: EqCounter): HTMLElement[]` — block ระดับบนสุดของหัวข้อ 1–6 ตามลำดับ (หัวข้อระดับ 1 มี `data-break="before"` ยกเว้นหัวข้อ 1)

**เนื้อหาที่ต้องมี (หัวข้อระดับ 1 ใช้ `h2`, ย่อยใช้ `h3`):**
1. `1. ข้อมูลทั่วไปและพารามิเตอร์` — หัวรายงาน (ชื่อ, ไฟล์, ชีต, วันที่, วิธี fit ทั้ง 3, `BC_NAME[bc]`, จำนวนแถวที่วิเคราะห์) + ตาราง `ตารางที่ 1` พารามิเตอร์: L, e, E_p, หน้าตัด (+ D, t หรือ I), I, E_pI_p, CF, ตัวเลือกกลับเครื่องหมาย/tare ที่เปิด, h, Δz, ความลึก p–y, ค่า F ของ profile, gauge (คอลัมน์ + z)
2. `2. ข้อมูลแถวตัวอย่างและการแปลง strain เป็นโมเมนต์` — แถว Excel, F, LVDT; สมการ `M_i = s\,\varepsilon_i\,CF` แล้วแทนค่า gauge แรกเต็มบรรทัด; ตารางทุก gauge (z, ε, M)
3. `3. วิธีที่ 1: Polynomial degree 5` — ทฤษฎี (สมการ M(z), BC, เป้าหมาย least squares, normal equations รูปสัญลักษณ์ `\mathbf{A}\mathbf{a}=\mathbf{b}` และนิยามสมาชิก); ตาราง r_i (และ b₃, b₄, rr เมื่อใช้ M(L)=0); ตารางคำตอบ a₀…a₅; สมการ M(z), V(z), p(z) ที่แทนสัมประสิทธิ์จริงแล้ว; R², RMSE; ตาราง M วัด / M fit / V / p ที่ความลึก gauge
4. `4. วิธีที่ 2: B-spline linear` — ทฤษฎี; ตาราง node (Z, M, h, ความชัน); แทนตัวเลข finite difference ที่ node i = 1 ครบทุกพจน์ทั้ง V และ p; ตาราง V, p ทุก node
5. `5. วิธีที่ 3: Cubic spline` — ทฤษฎี (ระบบสมการ, BC, เกณฑ์ ∫(S″)²); ตาราง h_i; ตาราง u, w ราย node; แทนตัวเลข `M_k = -\langle u,w\rangle/\langle w,w\rangle`; ตาราง m_i สุดท้าย; ตารางสัมประสิทธิ์ 4 ตัวต่อช่วง
6. `6. การแอ่นตัวตาม {BC_NAME[bc]}` — สมการอินทิเกรต; สำหรับแต่ละวิธี: E_pI_p, Y_p(L), Θ_p(L), (A เมื่อ BC 2), แทนค่าหา C₁ = y₀ และ C₂ = θ₀; ตาราง y และ θ ที่ความลึก p–y
- วิธีที่ error: หัวข้อนั้นแสดงทฤษฎีตามปกติ แล้วแทนตัวอย่างด้วยกล่อง `.rpt-error` ที่มีข้อความ `MethodResult.error`
- ทุกตารางมีคำบรรยายจาก `EqCounter.tableCaption()` ด้านบน เรียงเลขต่อเนื่องทั้งรายงาน

- [ ] **Step 1: test** `report.sections.test.ts` (ใช้ katex stub ของ harness):
  - `"headings"`: ข้อความ `h2` = 6 หัวข้อตามรายการด้านบน (หัวข้อ 6 ลงท้ายด้วย `BC_NAME[bc]`)
  - `"equation numbers"`: ทุก TeX ที่ส่งเข้า stub ลงท้ายด้วย `\tag{1}`, `\tag{2}`, … ต่อเนื่องไม่ซ้ำ
  - `"numbers use 4 significant digits"`: ค่า a₃ ในตารางคำตอบเท่ากับ `sig4Text(R.prof[row].A.fit.coef[3])`
  - `"worked row follows choice"`: `row = 1` ทำให้ข้อความแถว Excel ในหัวข้อ 2 เป็น `rowChoices[1]` ของแถวนั้น
  - `"failed method shows error"` (Review Focus 1): scenario `poly-gauge-at-0` → หัวข้อ 4 และ 5 มี `.rpt-error` ที่ข้อความเท่ากับ `methods.lin.error`/`methods.cub.error`; หัวข้อ 3 ไม่มี `.rpt-error`
  - `"no author field"`: ไม่มีคำว่า `ผู้จัดทำ`
- [ ] **Step 2:** รัน `npx vitest run tests/report.sections.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `eq.ts`, `sections.ts` ตาม Interfaces และรายการเนื้อหา
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS
- [ ] **Step 5:** commit `feat(report): worked-example sections 1–6`

### Task 5: หัวข้อ 7 — เทียบ 3 วิธี (ตาราง + ภาพกราฟวางคู่)

**Files:**
- Create: `src/report/compare.ts`, `src/report/figures.ts`
- Modify: `tests/helpers/drive.ts` (เพิ่ม `toImage` ใน `plotlyStub` เก็บ figure ลง `sinks.images` และคืน `"data:image/png;base64,AA=="`)
- Test: `tests/report.compare.test.ts`

**Interfaces:**
- Produces:
  - `type FigureSpec = { key: string; method: Method; data: object[]; layout: object }`
  - `compareTable(d: ReportData, eq: EqCounter): HTMLElement` — แถว: M วัดและ M fit ที่แต่ละ gauge, M_max, z ที่ M_max (grid L/4000 แบบเดียวกับ `result-table.ts`), y(0), θ(0), p และ y ที่แต่ละความลึก p–y; คอลัมน์: ปริมาณ, หน่วย, Polynomial, B-spline linear, Cubic spline (ช่องของวิธีที่ error แสดง `–` และหมายเหตุใต้ตาราง)
  - `figureSpecs(d: ReportData): FigureSpec[][]` — 5 แถว × 3 วิธี: `M`, `V`, `p`, `y`, `py`; แถว M/V/p/y ใช้ทุกค่า F ใน `R.prof` (ข้อมูลเดียวกับกราฟแท็บผลลัพธ์), แถว `py` ใช้ `R.pyPts` ทุกความลึก; ชื่อแกนเหมือนแท็บผลลัพธ์ ชื่อเส้น `F = 109.8 N (row 46)` / `z = 0.1 m`; ไม่มีคำไทย
  - `renderFigure(spec: FigureSpec): Promise<string>` — `lib.Plotly.toImage({ data, layout }, { format: "png", width: 600, height: 760, scale: 2 })`
  - `compareBlocks(d: ReportData, eq: EqCounter): Promise<HTMLElement[]>` — `h2` `7. ผลการเปรียบเทียบ 3 วิธี` (`data-break="before"`), ตาราง, แล้ว 5 block `figure.rpt-fig3` (3 ภาพวางคู่ในแถวเดียว กว้างภาพละ 1/3 หน้า) พร้อม `figcaption` `รูปที่ n …` ภาษาไทย; วิธีที่ error แสดงกล่อง `.rpt-error` แทนภาพ

- [ ] **Step 1: test** `report.compare.test.ts`:
  - `"table matches results"`: ค่า M_max ของ Polynomial ในตารางเท่ากับ `sig4Text` ของค่าที่ `result-table.ts` คำนวณ (ทำซ้ำในแท็บผลลัพธ์ด้วยวิธี `poly` แล้วอ่านคอลัมน์ M_max)
  - `"5 rows x 3 figures"`: `figureSpecs` ได้ 5 แถว แถวละ 3 spec เรียง `poly, lin, cub`
  - `"figure data equals results tab"`: แถว M ของวิธี `cub` มี `x` ของเส้นแรก `expectBitEqual` กับ `R.prof[0].M`
  - `"ascii only"` (Review Focus 3): ทุก string ใน `data` และ `layout` ของทุก spec ตรง `/^[\x20-\x7E]*$/`
  - `"failed method"`: scenario `poly-gauge-at-0` → แต่ละ `figure.rpt-fig3` มี `img` 1 รูป และ `.rpt-error` 2 กล่อง
- [ ] **Step 2:** รัน `npx vitest run tests/report.compare.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `compare.ts`, `figures.ts`; ธีมสีใช้ `COLORS`/`THEME` จาก `chart-theme.ts`, layout ขนาดคงที่ ไม่มี modebar
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS
- [ ] **Step 5:** commit `feat(report): three-method comparison table and side-by-side figures`

### Task 6: ประกอบรายงานในแท็บ + แถบเครื่องมือ + ย่อบนมือถือ

**Files:**
- Create: `src/ui/report-panel.ts`
- Modify: `index.html` (ใน `#panel-theory` ก่อน `#eqs`: `<div class="rpt-bar" id="rptBar">` มี `<select id="rptRow">`, `<button id="rptPdf">ดาวน์โหลด PDF</button>`, `<button id="rptPrint">พิมพ์</button>`; หลัง `#eqs`: `<div class="rpt-wrap" id="report">`), `src/ui/analyse-action.ts`, `src/main.ts`, `tests/flow.test.ts`, `tests/render.parity.test.ts`
- Test: `tests/report.panel.test.ts`

**Interfaces:**
- Consumes: `computeReport`, `sectionBlocks`, `compareBlocks`, `paginate`, `EqCounter`, `readForm`, `S`
- Produces:
  - `renderReport(): Promise<void>` — สร้าง `ReportData` จาก `S`, ใส่ option ของ `#rptRow` (คงค่าเลือกเดิมถ้ายังมี index นั้น), สร้าง block, วัดความสูงด้วย `el.getBoundingClientRect().height` ใน container ซ่อนที่กว้าง 650 px (`#report` ต้องมองเห็นได้ทาง layout: ใช้ `visibility:hidden; position:absolute` ระหว่างวัด), แล้ว `paginate()` ลง `#report`; ระหว่างทำ `#rptPdf`/`#rptPrint` disabled
  - `clearReport(): void` — `#report` ว่าง, `#rptRow` ว่าง, ปุ่ม disabled
  - `fitReportToWidth(): void` — ตั้ง `--rpt-scale` บน `#report` = `min(1, clientWidth / 794)` และความสูง wrapper ให้เท่ากับความสูงหลังย่อ; เรียกตอน `onTabShown("theory")` และ `resize` ของ window
  - `analyse()` เรียก `renderEqs()` แล้ว `void renderReport()`; stage `"method"` ของวิธีที่เลือกเรียก `clearReport()` ด้วย
- Test harness: `driveApp` รอ `renderReport` เสร็จ (export promise `lastReport` จาก `report-panel.ts`)

- [ ] **Step 1: test** `report.panel.test.ts`:
  - `"report after analyse"`: หลัง `driveApp(OK_SCENARIOS[0])` มี `.rpt-page` ≥ 1 ใน `#report`, ปุ่มสองปุ่ม enabled, `#rptRow` มี option เท่ากับจำนวน `S.R.prof`
  - `"eqs unchanged and first"`: TeX ที่ `#eqs` ใช้ยังเท่ากับ Ref (เทียบ `cap.tex.slice(0, refTex.length)`)
  - `"toolbar change regenerates"` (Review Focus 2): คลิก `#segBC button[data-v="3"]` → หัวข้อ 6 ลงท้ายด้วย `BC_NAME[3]`; เปลี่ยน `#rptRow` เป็น option 2 → หัวข้อ 2 แสดงแถว Excel ของ option นั้น
  - `"method error clears report"`: ตั้ง gauge z = 0 แล้วเลือกวิธี `lin` จากแถบผลลัพธ์ → `#report` ว่าง, ปุ่ม disabled
  - `"scale on narrow screen"`: mock `clientWidth = 343` → `--rpt-scale` = `343/794` (เทียบทศนิยม 4 ตำแหน่ง)
- [ ] **Step 2:** แก้ test เดิม: `flow.test.ts` และ `render.parity.test.ts` เทียบ `a.tex.slice(0, r.tex.length)` กับ `r.tex` และเทียบเฉพาะ `plotOrder` ของ 7 กราฟแท็บผลลัพธ์ (รายงานใช้ `toImage` ไม่เรียก `newPlot`)
- [ ] **Step 3:** รัน `npx vitest run tests/report.panel.test.ts` — คาดว่า FAIL
- [ ] **Step 4:** เขียน `report-panel.ts`, แก้ `index.html`, `analyse-action.ts`, `main.ts`
- [ ] **Step 5:** รัน `npm test` ทั้งชุด — คาดว่า PASS ทั้งหมด (รวม parity เดิม 160 ตัว)
- [ ] **Step 6:** commit `feat(report): report panel in theory tab with row selector and mobile scaling`

### Task 7: ส่งออก PDF และพิมพ์

**Files:**
- Create: `src/report/pdf.ts`
- Modify: `package.json` (เพิ่ม `html-to-image@1.11.11`, `jspdf@<3.x ที่ audit สะอาด>`), `src/ui/report-panel.ts`, `tests/setup.ts` (mock `html-to-image` และ `jspdf`)
- Test: `tests/report.pdf.test.ts`

**Interfaces:**
- Produces:
  - `exportPdf(pages: HTMLElement[], fileName: string): Promise<void>` — รอ `document.fonts.ready`; ต่อหน้า: ล้าง transform ชั่วคราว, `toJpeg(page, { pixelRatio: 2, quality: 0.92, backgroundColor: "#ffffff", width: 794, height: 1123 })`, `pdf.addImage(img, "JPEG", 0, 0, 210, 297)`; หน้าที่ 2 เป็นต้นไปเรียก `pdf.addPage("a4", "portrait")` ก่อน; จบด้วย `pdf.save(fileName)`
  - `printReport(): void` — `window.print()`
  - ใน `report-panel.ts`: คลิก `#rptPdf` → disabled + ข้อความ `กำลังสร้าง PDF…` จนเสร็จ แล้วคืนข้อความเดิม; error → `setStatus("err", "สร้าง PDF ไม่สำเร็จ: " + message)`

- [ ] **Step 1: test** `report.pdf.test.ts` (mock `toJpeg`, `jsPDF`):
  - `"one image per page"`: รายงาน 3 หน้า → `toJpeg` 3 ครั้ง, `addPage` 2 ครั้ง, `addImage` อาร์กิวเมนต์ `("…", "JPEG", 0, 0, 210, 297)`, `save` ด้วย `${fileName}_report_bc${bc}.pdf`
  - `"waits for fonts"`: `document.fonts.ready` ถูก await ก่อน `toJpeg` ครั้งแรก
  - `"button guards"` (Review Focus 5): ก่อนวิเคราะห์ `#rptPdf.disabled === true`; คลิกสองครั้งติดกันระหว่างสร้าง → `save` ครั้งเดียว
  - `"failure reported"`: `toJpeg` reject → `#status .msg.err` มี `สร้าง PDF ไม่สำเร็จ`, ปุ่ม enabled อีกครั้ง
  - `"print"`: คลิก `#rptPrint` → `window.print` ถูกเรียก 1 ครั้ง
- [ ] **Step 2:** รัน `npx vitest run tests/report.pdf.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** ติดตั้ง dependency (`npm install --save-exact html-to-image@1.11.11 jspdf@…` แล้ว `npm audit --omit=dev` ต้องไม่มี advisory ใหม่จากสองแพ็กเกจนี้) แล้วเขียน `pdf.ts` + ผูกปุ่ม
- [ ] **Step 4:** รัน `npm test` และ `npm run build` — คาดว่า PASS และ build ไม่มี error
- [ ] **Step 5: ตรวจในเบราว์เซอร์จริง** (`npm run dev`, ไฟล์ตัวอย่างใน `.tmp/`):
  - จอ 1280 px: หน้า A4 เรียงกัน เลขสมการชิดขวา เลขหน้าถูก ไม่มีหัวข้อค้างท้ายหน้า
  - จอ 375 px: หน้าย่อพอดีความกว้าง ไม่มี horizontal scroll ระดับหน้า สูตรไม่เพี้ยน
  - ดาวน์โหลด PDF: เปิดไฟล์แล้วภาษาไทย (สระ/วรรณยุกต์) และสูตร KaTeX ตรงกับหน้าจอ จำนวนหน้าเท่ากับบนจอ
  - พิมพ์ → Save as PDF: ไม่มีแถบเครื่องมือ แท็บ หรือ `#eqs` เดิม; หนึ่งหน้ารายงานต่อหนึ่งหน้ากระดาษ
- [ ] **Step 6:** commit `feat(report): PDF download and print`

---

## ภาคผนวก A — สเปกที่ยืนยันแล้ว

1. เนื้อหาสูตรเดิมของวิธีที่เลือกอยู่คงไว้ และเพิ่มรายงานวิชาการฉบับเต็มต่อจากนั้น
2. การคำนวณทุกอย่างใช้ฟังก์ชันเดิม ห้ามเปลี่ยนผลแม้แต่บิตเดียว
3. คำนวณครบ 3 วิธี fit จากข้อมูลและพารามิเตอร์ชุดเดียวกัน การแอ่นตัวใช้เฉพาะ BC ที่เลือกอยู่
4. วิธีที่คำนวณไม่ได้ แสดงข้อความ error เดิมในช่อง/กราฟของวิธีนั้น วิธีอื่นแสดงตามปกติ
5. หัวข้อ 1: ข้อมูลทั่วไปและพารามิเตอร์ (อัตโนมัติเท่านั้น: ชื่อรายงาน, ไฟล์, ชีต, วันที่, ตารางพารามิเตอร์ ไม่มีชื่อผู้จัดทำ)
6. หัวข้อ 2: ข้อมูลแถวตัวอย่างและการแปลง strain → M
7. หัวข้อ 3: Polynomial degree 5 (ทฤษฎี + แทนตัวเลขจริงทุกขั้น)
8. หัวข้อ 4: B-spline linear (ทฤษฎี + แทนตัวเลขจริงทุกขั้น)
9. หัวข้อ 5: Cubic spline (ทฤษฎี + แทนตัวเลขจริงทุกขั้น)
10. หัวข้อ 6: การแอ่นตัวตาม BC ที่เลือก แทนตัวเลขครบ 3 วิธี
11. หัวข้อ 7: ผลเทียบ 3 วิธี — ตารางตัวเลข; กราฟ M, V, p, y วางคู่กัน 3 วิธี (ไม่ซ้อน) แสดงทุกค่า F ที่เลือก; p–y curve วางคู่กัน 3 วิธี
12. ตัวอย่างการคำนวณใช้แถวเดียว เลือกจาก dropdown ของค่า F ที่ใช้ทำ profile
13. เมทริกซ์แสดงเป็นสูตรสัญลักษณ์ + ตารางคำตอบราย node
14. ตัวเลขแสดงเลขนัยสำคัญ 4 ตัว ปัดเฉพาะตอนแสดง
15. มีเลขสมการ (1), (2), … และเลขหน้าท้ายกระดาษ
16. หน้า A4 แนวตั้ง บนมือถือย่อทั้งหน้าให้พอดีจอ
17. กราฟเป็นภาพนิ่ง หน้าจอกับ PDF ตรงกัน
18. ตัวอักษรไทยและสูตรไม่เพี้ยนทั้งคอมและมือถือ
19. ปุ่ม "ดาวน์โหลด PDF" ได้ไฟล์ .pdf ทันที (หน้าเป็นภาพความละเอียดสูง ยอมรับว่าคัดลอกข้อความไม่ได้และไฟล์ใหญ่)
20. ปุ่ม "พิมพ์" สำหรับ PDF แบบ vector ผ่าน Save as PDF
21. Dropdown แถวตัวอย่าง, ปุ่ม PDF และปุ่มพิมพ์ อยู่แถบบนสุดของแท็บสมการ และไม่อยู่ใน PDF

## ภาคผนวก B — ความเสี่ยง

- `html-to-image` ใช้ SVG `foreignObject` ซึ่ง Safari บน iOS รองรับไม่สมบูรณ์ ภาพ PDF อาจเพี้ยนบน iPhone/iPad; ปุ่ม "พิมพ์" ยังใช้ได้เป็นทางเลือก ต้องตรวจใน Step 5 ของ Task 7 และแจ้งผลตามจริง
- `html-to-image` ต้องดึง CSS ของ Google Fonts มาฝังในภาพ ถ้าไม่มีอินเทอร์เน็ตตอนกด PDF ตัวอักษรไทยในภาพจะใช้ฟอนต์สำรอง
- จำนวนหน้ารายงานเพิ่มตามจำนวน gauge และค่า F; block ที่ยาวเกินหน้าจะถูกย่อ ทำให้ตัวอักษรในตารางนั้นเล็กลง
