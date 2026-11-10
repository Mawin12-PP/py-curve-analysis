# Pile p–y Analyzer (ปรับหน้าตา) — Implementation Plan

**Goal:** สร้าง Pile p–y Analyzer ใหม่เป็น web app แบบหลายไฟล์ (Vite + Vanilla TypeScript) หน้าตาทางการ ธีมส้ม KMUTT + เทาเข้ม 4 แท็บ โดยผลคำนวณ, CSV, ข้อมูลกราฟ และค่าที่บันทึก ตรงกับ `ref/index.html` ทุกบิต

**Architecture:** แยกโค้ด Ref เป็น 3 ชั้น — `src/core/` (คณิตศาสตร์ล้วน ย้ายบรรทัดต่อบรรทัด), `src/analysis/` (pipeline ที่รับค่าเป็น string ดิบเหมือน DOM แล้วคืนผล ไม่แตะ DOM), `src/ui/` (DOM, แท็บ, กราฟ, ธีม) ความถูกต้องพิสูจน์ด้วย parity test ที่โหลด `ref/index.html` จริงใน jsdom แล้วเทียบทุกค่ากับโค้ดใหม่ด้วย `Object.is`

**Tech Stack:** Vite, TypeScript (strict), Vitest + jsdom, `xlsx@0.18.5`, `plotly.js-dist-min@2.35.2`, `katex@0.16.11` (เวอร์ชันเดียวกับ Ref), Google Fonts: IBM Plex Sans Thai + IBM Plex Mono

**Spec:** ภาคผนวก A ท้ายไฟล์นี้ (สเปก 21 ข้อที่ยืนยันแล้ว)

## Global Constraints

- ห้ามแก้ `ref/index.html` ทุกกรณี
- โค้ดคำนวณใน `src/core/` และ `src/analysis/` ย้ายจาก Ref บรรทัดต่อบรรทัด: ห้ามเปลี่ยนลำดับการคำนวณ, ห้ามรวม/แยกนิพจน์, ห้ามเปลี่ยน `**` เป็น `Math.pow`, ห้ามเปลี่ยนค่าคงที่ (`1e-300`, `1e-9`, `1e-10`, `toFixed(10)`, `toFixed(6)`, `4000`, `200000`, `100000`, `3*mx`) เพิ่มได้แค่ type annotation และ `export`
- ไลบรารีเวอร์ชันตรงกับ Ref: `xlsx@0.18.5`, `plotly.js-dist-min@2.35.2`, `katex@0.16.11` (ติดตั้งผ่าน npm แล้ว bundle; สเปกข้อ 6 อนุญาต CDN แต่ไม่ได้บังคับ) ฟอนต์โหลดจาก Google Fonts
- element `id` ทุกตัวใน Ref คงชื่อเดิม (key ที่บันทึกคือ `"pya:" + el.id`) รวมถึง `data-persist`, `name="bc"`, `pvH`, `pvD`, class `gOn`, `gZ`
- localStorage key เดิมทั้งหมด: `pya:<id>` ของทุก `[data-persist]`, `pya:gauges`, `pya:bc`, `pya:method`, `pya:fCol:<fileName>`, `pya:lvCol:<fileName>` ค่าเดิมทุกรูปแบบ (`"1"`/`"0"` สำหรับ checkbox, JSON ของ gauges)
- คงข้อความตามตัวอักษร: เนื้อหา CSV ทั้งไฟล์ (รวม BOM `\ufeff`, บรรทัด `#`, หัวคอลัมน์), ชื่อไฟล์ CSV/PNG, ชื่อแกน, หน่วย, ชื่อกราฟ, ชื่อ legend, hovertemplate, สตริง TeX ทุกสมการ, `METHOD_NAME`, `BC_NAME`
- ข้อความไทยส่วน label / hint / error / warning / คำอธิบายในแท็บสมการ เรียบเรียงให้ทางการขึ้นได้ แต่ความหมายและตัวเลขในข้อความต้องเหมือนเดิม
- ธีมสว่างอย่างเดียว ไม่มี dark mode ใช้บนมือถือได้ (ความกว้าง ≥ 360px ไม่มี horizontal scroll ระดับหน้า)
- ไม่มีโลโก้ ไม่มีชื่อมหาวิทยาลัย/คณะ/ภาควิชา/ผู้จัดทำ ชื่อโปรแกรม `Pile p–y Analyzer`
- สี (ผู้ใช้ต้องตรวจ เพราะไม่ได้อ้างอิง CI ทางการ): `--brand: #E8731A` (เส้นเน้น, แท็บที่เลือก), `--brand-strong: #B4530E` (ปุ่มหลัก ตัวอักษรขาว), `--brand-soft: #FDF1E7`, `--ink: #2B2F36` (แถบหัว + ตัวอักษร), `--ink-2: #4A4F57`, `--line: #D9DCE1`, `--bg: #F5F5F6`
- git: `git init` ในเครื่อง commit ตามขั้นในแผน ห้าม push

## Review Focus

1. **กราฟในแท็บที่ซ่อนอยู่:** Plotly วาดใน `display:none` ได้ความกว้างผิด ผู้ใช้คาดว่าเปิดแท็บผลลัพธ์แล้วกราฟเต็มกรอบ — test ใน Task 8
2. **กดสลับวิธี fit / BC ที่แถบผลลัพธ์ตอนค่าในแท็บพารามิเตอร์ผิด:** Ref แสดง error ใน `#resBody` และแถบสถานะ ผู้ใช้คาดว่าเห็น error โดยไม่ถูกย้ายแท็บ — test ใน Task 8
3. **เปิดไฟล์ใหม่/เปลี่ยนชีต/เปลี่ยนแถวชื่อคอลัมน์หลังวิเคราะห์แล้ว:** gauge ที่ติ๊กไว้ผูกกับ `คอลัมน์|ชื่อหัว` ผู้ใช้คาดว่าพฤติกรรมเหมือน Ref — test ใน Task 5
4. **ข้อมูลสกปรก:** แถวว่าง, เซลล์ตัวอักษร, F ว่างแต่ strain มีค่า, ไฟล์ `.csv` ต้องได้จำนวนแถวข้ามและผลเหมือน Ref — fixture ใน Task 1, test ใน Task 3
5. **ค่าเก่าจาก Ref ที่ origin เดียวกัน:** localStorage ที่ Ref เขียนไว้ต้องโหลดกลับครบ รวม gauge และ fCol/lvCol ต่อไฟล์ — test ใน Task 5

---

## File Structure

```
package.json, tsconfig.json, vite.config.ts, .gitignore
index.html                      โครงหน้า: header, แถบแท็บ, แถบสถานะ, 4 panel (id เดิมทั้งหมด)
src/main.ts                     boot: ผูก event ทุก module, loadInputs(), updateSection()
src/core/types.ts               PP, FitParams, FitResult, DeflectionResult
src/core/format.ts              num, fmt, parseList
src/core/linalg.ts              solve, lsq
src/core/pp.ts                  ppPiece, ppEval, ppDeriv, ppScale, ppInteg, linInterp
src/core/fit.ts                 fitPoly, nodesOf, fitLinear, fitCubic
src/core/deflection.ts          yAbove, deflection
src/analysis/types.ts           FormValues, SheetView, Collected, DataRow, AnalysisResult
src/analysis/collect.ts         collect, methodErrors
src/analysis/rows.ts            readRows
src/analysis/run.ts             analyseRow, runAnalysis
src/analysis/csv.ts             profileCsv, pyCsv
src/sheet/workbook.ts           เก็บ wb/aoa/r0/c0/ncol, colLetter, excelRow, aoaIdx, headerOf, gaugeKey
src/state.ts                    S (method, bc, gauges, R, fileName)
src/storage.ts                  store, saveInputs, loadInputs
src/ui/dom.ts                   $, esc
src/ui/tabs.ts                  สลับแท็บ + resize กราฟ
src/ui/status.ts                setStatus
src/ui/file-panel.ts            อ่านไฟล์, เลือกชีต, renderPreview
src/ui/columns-panel.ts         renderColumns, ตาราง gauge, เลือกช่วง, เติมความลึก
src/ui/section-panel.ts         sectionProps, updateSection
src/ui/toggles.ts               segMethod, segBC, radio bc, syncToggles
src/ui/chart-theme.ts           COLORS, axis, layout, depthAxis, PCFG
src/ui/charts.ts                renderCharts (7 กราฟ)
src/ui/result-table.ts          renderTable
src/ui/equations.ts             renderEqs
src/ui/analyse-action.ts        ปุ่มวิเคราะห์ + rerun จาก toolbar + สลับแท็บ
src/styles/tokens.css, base.css, layout.css, components.css
tests/helpers/ref-harness.ts    โหลด ref/index.html ใน JSDOM และขับด้วย Scenario
tests/helpers/app-harness.ts    โหลดแอปใหม่ใน jsdom และขับด้วย Scenario เดียวกัน
tests/helpers/bit-equal.ts      เปรียบเทียบเชิงลึกด้วย Object.is
tests/fixtures/workbooks.ts     สร้าง workbook สังเคราะห์
tests/fixtures/scenarios.ts     ชุด Scenario
tests/*.test.ts
```

---

### Task 1: Scaffold + Ref harness + fixtures

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `tests/helpers/ref-harness.ts`, `tests/helpers/bit-equal.ts`, `tests/fixtures/workbooks.ts`, `tests/fixtures/scenarios.ts`
- Test: `tests/ref-harness.test.ts`

**Interfaces:**
- Produces:
  - `type Scenario = { name: string; file: { name: string; data: Uint8Array }; sheet?: string; values: Record<string, string | boolean>; gauges: Record<number, { on: boolean; z?: number }>; method: "poly" | "lin" | "cub"; bc: 1 | 2 | 3 }` (`values` key = element id ใน Ref; boolean ใช้กับ checkbox)
  - `type Capture = { status: { kind: string; text: string }; resBodyText: string; R: unknown; csvProfile: string | null; csvPy: string | null; csvNames: string[]; plots: Record<string, { data: unknown[]; layout: unknown; config: unknown }>; tex: string[]; storage: Record<string, string> }`
  - `loadRef(): Promise<RefHandle>`; `RefHandle.eval<T>(expr: string): T`; `RefHandle.drive(s: Scenario): Promise<Capture>`
  - `expectBitEqual(a: unknown, b: unknown, path?: string): void` — number ใช้ `Object.is`, array เทียบความยาว+ทุกช่อง, object เทียบ key ทุกตัว, function ข้าม (ทดสอบผ่านค่าที่ประเมินแล้ว)
  - `makeWorkbook(opts: { kind: "xlsx" | "csv"; dirty: boolean }): Uint8Array`, `SCENARIOS: Scenario[]`

- [ ] **Step 1:** `git init`; สร้าง `.gitignore` (`node_modules/`, `dist/`); `npm init` แล้วติดตั้ง dev: `vite`, `typescript`, `vitest`, `jsdom`; runtime: `xlsx@0.18.5`, `plotly.js-dist-min@2.35.2`, `katex@0.16.11` (pin เวอร์ชันตรง ไม่มี `^`); scripts `dev`, `build` (`tsc --noEmit && vite build`), `test` (`vitest run`)
- [ ] **Step 2:** เขียน `ref-harness.ts`: อ่าน `ref/index.html`, ตัด `<script src=...>` และ `<link>` ภายนอกออก, สร้าง `JSDOM` (`runScripts: "dangerously"`), ใส่ `window.XLSX` = โมดูล npm `xlsx`, `window.Plotly = { newPlot }` ที่เก็บ `(id, data, layout, config)` ลง capture, `window.katex = { renderToString: s => { tex.push(s); return s } }`, stub `URL.createObjectURL` + คลิก `<a download>` ให้เก็บ Blob text และชื่อไฟล์ — `drive()` ทำตามลำดับ: `S.wb = XLSX.read(data,{type:"array"})`, `S.fileName`, เติม `<select id=sheet>`, เรียก `selectSheet`, ใส่ค่า `values` (ยิง event `change`), เรียก `setG` ตาม `gauges`, ตั้ง `S.method`/`S.bc` + `syncToggles()`, เรียก `analyse()`, คลิก `#expProf` และ `#expPy` ถ้า `S.R` ไม่ใช่ null, อ่าน localStorage ทุก key `pya:*`
- [ ] **Step 3:** เขียน `workbooks.ts`: workbook สังเคราะห์แบบกำหนดผล (ไม่ใช้ random) แถวหัว 1, ข้อมูลเริ่มแถว 2, ~200 แถว, คอลัมน์ `Time`, `Load (N)` 0→500, `LVDT (mm)`, gauge 6 ตัวชื่อ `SG1 0.1m` … `SG6 0.6m`; ตัวเลือก `dirty` เพิ่มแถวว่าง 2 แถว, เซลล์ `"n/a"` ใน strain 1 แถว, F ว่างแต่ strain มีค่า 1 แถว; `kind:"csv"` เขียนผ่าน `XLSX.utils.sheet_to_csv`
- [ ] **Step 4:** เขียน `scenarios.ts` ให้ครอบคลุมอย่างน้อย: 3 วิธี × 3 BC; หน้าตัด `hollow`/`solid`/`custom`; `flip`, `tareS`, `tareF`, `tareL`, `flipL`, `flipP`, `flipY` แต่ละตัวเปิดอย่างน้อยหนึ่ง scenario; `polyML` ปิดหนึ่ง scenario; `pyFmin/pyFmax/pyFstep` ว่างและครบ; `lastRow` ว่างและมีค่า; `dzStep` ที่ L/Δz ไม่ลงตัว; ไฟล์ `dirty` และ `csv`; scenario ผิดพลาด: ไม่เลือก F, gauge z ซ้ำ, gauge ที่ z = 0 กับวิธี `lin`, BC 2 ไม่มี LVDT, pyF กรอกไม่ครบ 3 ช่อง
- [ ] **Step 5: test** `ref-harness.test.ts` — `"ref loads and analyses a clean scenario"`: `status.kind === "ok"`, `csvProfile` เริ่มด้วย `"\ufeff# "`, `Object.keys(plots)` = `["pM","pV","pP","pY","pPY","pS","pH"]`; `"ref reports error scenario"`: `status.kind === "err"`, `R === null`
- [ ] **Step 6:** รัน `npx vitest run tests/ref-harness.test.ts` — คาดว่า PASS (harness ทดสอบโค้ดที่มีอยู่แล้ว)
- [ ] **Step 7:** commit `chore: scaffold vite-ts project with ref parity harness`

### Task 2: Core math (`src/core/`)

**Files:**
- Create: `src/core/types.ts`, `format.ts`, `linalg.ts`, `pp.ts`, `fit.ts`, `deflection.ts`
- Test: `tests/core.parity.test.ts`

**Interfaces:**
- Consumes: `loadRef`, `expectBitEqual`
- Produces:
  - `type PP = { b: number[]; c: number[][] }`
  - `type FitParams = { L: number; e: number; EI: number; h: number; polyML: boolean }`
  - `type FitResult = { Mpp: PP; V(z: number): number; p(z: number): number; coef?: number[]; R2?: number; RMSE?: number; m?: number[]; nodes?: { Z: number[]; MM: number[]; Vn?: number[]; pn?: number[] }; knot?: { z: number; M: number } }`
  - `type DeflectionResult = { y(z: number): number; th(z: number): number; y0: number; th0: number }`
  - `num(v: unknown): number`, `fmt(v: number, d?: number): string`, `parseList(s: unknown): number[]`
  - `solve(A: number[][], b: number[]): number[]`, `lsq(basis: number[][], y: number[]): number[]`
  - `ppPiece`, `ppEval(pp: PP, z: number): number`, `ppDeriv(pp: PP): PP`, `ppScale(pp: PP, s: number): PP`, `ppInteg(pp: PP, start?: number): PP`, `linInterp(X: number[], Y: number[], x: number): number`
  - `fitPoly | fitLinear | fitCubic (z: number[], M: number[], F: number, P: FitParams): FitResult`, `nodesOf(...)`
  - `yAbove(s, C1, C2, F, P): number`, `deflection(Mpp: PP, F: number, P: FitParams, bc: 1|2|3, lv: number): DeflectionResult`

- [ ] **Step 1: test** `core.parity.test.ts` — สำหรับชุดอินพุต (z, M, F, P) ที่ได้จาก gauge 3, 4, 6 ตัว ระยะไม่เท่ากัน, `polyML` true/false: เรียก `ref.eval("fitPoly")(...)` กับ `fitPoly(...)` ของใหม่ แล้ว `expectBitEqual` กับ `Mpp`, `coef`, `R2`, `RMSE`, `nodes`, `knot`, `m` และค่าของ `V`, `p` ที่ z = 0, L/4000·i (i = 0..4000) ทำซ้ำกับ `fitLinear`, `fitCubic`, `deflection` (bc 1, 2 ที่ h ≤ e และ h > e, 3) เทียบ `y` ที่ z ∈ [−h, L], `th`, `y0`, `th0`; `solve` เมทริกซ์เอกฐาน throw ข้อความ `"ระบบสมการเอกฐาน (singular)"` เหมือนกัน; `fmt` และ `parseList` กับ `NaN`, `0`, `1e-4`, `12345`, `"1, 2;3 x"`
- [ ] **Step 2:** รัน `npx vitest run tests/core.parity.test.ts` — คาดว่า FAIL (import ไม่พบโมดูล)
- [ ] **Step 3:** สร้างไฟล์ใน `src/core/` โดยคัดลอกฟังก์ชันจาก `ref/index.html:248-250, 257-316, 321-403, 408-430` ตามตัวอักษร เพิ่มแค่ type + `export`
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS ทุกกรณี
- [ ] **Step 5:** commit `feat(core): port numerical routines from ref verbatim`

### Task 3: Analysis pipeline + CSV (`src/analysis/`)

**Files:**
- Create: `src/analysis/types.ts`, `collect.ts`, `rows.ts`, `run.ts`, `csv.ts`, `src/sheet/workbook.ts`
- Test: `tests/analysis.parity.test.ts`

**Interfaces:**
- Consumes: ทุกอย่างจาก Task 2
- Produces:
  - `type FormValues` = string ดิบของ `hdrRow, d1Row, lastRow, fCol, lvCol, L, e, cf, h, Ep, sec, D, t, Iin, fTargets, pyDepths, dzStep, pyFmin, pyFmax, pyFstep` + boolean ของ `flip, tareS, tareF, tareL, flipL, flipP, flipY, polyML`
  - `type SheetView = { aoa: unknown[][]; r0: number; c0: number; ncol: number }`
  - workbook.ts: `colLetter(v: SheetView, j: number): string`, `excelRow(v, i)`, `aoaIdx(v, r)`, `headerOf(v, hdrRow: number, j: number): string`, `gaugeKey(v, hdrRow, j): string`, `loadSheet(wb, name): SheetView`
  - `sectionProps(v: FormValues): { E: number; I: number; EI: number }` (ย้ายจาก Ref:542-549 มาไว้ `collect.ts`)
  - `collect(v: FormValues, sheet: SheetView, gauges: Record<string, {on?: boolean; z?: number}>): Collected` — คืน object รูปเดียวกับ Ref:639-641
  - `methodErrors(C: Collected, method, bc): string[]`
  - `readRows(C: Collected, sheet: SheetView, lastRow: string): { rows: DataRow[]; skipped: number }`
  - `analyseRow(r: DataRow, C: Collected, method, bc)`
  - `runAnalysis(C, sheet, lastRow, method, bc): { kind: "err" | "warn" | "ok"; messages: string[]; methodErrors: string[]; R: AnalysisResult | null; elapsedMs: number }` — ตรรกะของ Ref:702-765 ไม่มี DOM
  - `profileCsv(R: AnalysisResult, fileName: string): { name: string; text: string }`, `pyCsv(...)` — `text` รวม BOM แล้ว

- [ ] **Step 1: test** `analysis.parity.test.ts` — ทุก `SCENARIOS`: ref `drive(s)` ได้ `Capture`; ใหม่: `loadSheet` → `collect` → `runAnalysis` ด้วย `values` เดียวกัน แล้ว `expectBitEqual(newR, ref R)` กับ `rows`, `sel`, `all`, `pyPts`, `zg`, `prof[*].M/V/p/y/epsFit`, `C`; `kind` ตรงกับ `status.kind`; ข้อความเตือนที่มีตัวเลข (จำนวนแถวข้าม, ช่วง F) มีตัวเลขเดียวกัน; `profileCsv(...).text === csvProfile` และ `.name === csvNames[0]`, `pyCsv` เช่นกัน (เทียบ string ด้วย `===`)
- [ ] **Step 2:** รัน `npx vitest run tests/analysis.parity.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** ย้ายจาก `ref/index.html:452-454, 492-496, 542-549, 595-765, 976-992` เปลี่ยนเฉพาะ `$("x").value` → `v.x` และ `S.*` → พารามิเตอร์ ลำดับนิพจน์คงเดิม; `performance.now()` คงไว้ใน `runAnalysis` แต่ test ไม่เทียบ `elapsedMs`
- [ ] **Step 4:** รัน test เดิม — คาดว่า PASS ทุก scenario
- [ ] **Step 5:** commit `feat(analysis): DOM-free analysis pipeline and CSV builders`

### Task 4: โครงหน้า, ธีม, แท็บ, แถบสถานะ

**Files:**
- Create: `index.html`, `src/main.ts`, `src/ui/dom.ts`, `src/ui/tabs.ts`, `src/ui/status.ts`, `src/styles/tokens.css`, `base.css`, `layout.css`, `components.css`
- Test: `tests/shell.test.ts`

**Interfaces:**
- Produces:
  - `$(id: string): HTMLElement`, `esc(s: unknown): string`
  - `showTab(name: "input" | "params" | "results" | "theory"): void`, `onTabShown(name, cb: () => void): void`
  - `setStatus(kind: "ok" | "warn" | "err", text: string): void` — เขียนลง `#status` ที่อยู่ใต้แถบแท็บ

- [ ] **Step 1: test** `shell.test.ts` — `"every ref element id exists"`: ดึง id ทุกตัวจากส่วน HTML ของ `ref/index.html` (ก่อน `<script>` ตัวแรกที่ไม่มี `src`) ด้วย regex `id="([^"]+)"` แล้วทุกตัวต้องมีใน `index.html` ใหม่ (id ที่ `render()` สร้างทีหลัง เช่น `pM`, `tbl` ตรวจใน Task 7); `"data-persist set matches ref"`: ชุด id ที่มี `data-persist` เท่ากัน; ค่า `value`/`checked` เริ่มต้นเท่า Ref (`L=0.9`, `e=0.035`, `hdrRow=1`, `d1Row=2`, `depthOffset=0`, `fTargets="110, 220, 330, 440"`, `pyDepths="0.1, 0.2, 0.3, 0.4"`, `dzStep=0.01`, `polyML` checked, radio `bc=1` checked); `"tabs"`: มี 4 แท็บ ชื่อ `ข้อมูลนำเข้า`, `พารามิเตอร์`, `ผลลัพธ์`, `สมการและทฤษฎี` ใช้ `role="tablist"`/`role="tab"`/`aria-selected`/`role="tabpanel"`; `showTab("results")` ทำให้ panel อื่น `hidden`; `#status` อยู่นอก tabpanel
- [ ] **Step 2:** รัน `npx vitest run tests/shell.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `index.html` วาง card ของ Ref: แท็บ input = card 1–2, แท็บ params = card 3–6 (ปุ่ม `#run` ท้ายแท็บ), แท็บ results = `.toolbar` + `#resBody`, แท็บ theory = `#eqs` (ย้ายออกจาก `render()` เดิม; `render` ต้องเขียนลง `#eqs` ที่อยู่แท็บนี้ และ `#tbl` อยู่แท็บ results) header สีเข้ม `--ink` มีชื่อโปรแกรม + คำบรรยายเดิม; ลูกศรซ้าย/ขวาเลื่อนแท็บได้; tokens สีตาม Global Constraints; แถบแท็บเลื่อนแนวนอนได้บนจอแคบ; ใต้ 768px grid ทุกอันเป็นคอลัมน์เดียว; `.grid2` ใต้ 480px เป็นคอลัมน์เดียว
- [ ] **Step 4:** รัน test — คาดว่า PASS; รัน `npm run dev` เปิดในเบราว์เซอร์ที่ 1280px และ 375px ตรวจด้วยตา: ไม่มี horizontal scroll ระดับหน้า, ปุ่มหลักสี `--brand-strong` ตัวอักษรขาว
- [ ] **Step 5:** commit `feat(ui): formal shell with 4 tabs and KMUTT theme`

### Task 5: State + storage (key เดิม)

**Files:**
- Create: `src/state.ts`, `src/storage.ts`
- Test: `tests/storage.test.ts`

**Interfaces:**
- Produces:
  - `S: { wb: unknown; fileName: string; sheet: SheetView; gauges: Record<string, {on?: boolean; z?: number}>; method: "poly"|"lin"|"cub"; bc: 1|2|3; R: AnalysisResult | null }`
  - `store.get(k: string): string | null`, `store.set(k: string, v: string): void` (prefix `"pya:"`, ห่อ try/catch เหมือน Ref:251-254)
  - `saveInputs(root: Document): void`, `loadInputs(root: Document): void` — ตรรกะ Ref:563-577

- [ ] **Step 1: test** `storage.test.ts` — `"loads values written by ref"`: รัน ref `drive()` ของ scenario ที่ตั้งค่าเยอะ, คัดลอก `storage` ทั้งหมดลง localStorage ของ jsdom แอปใหม่, เรียก `loadInputs` แล้วทุก `[data-persist]` มีค่าเท่า ref, `S.gauges`, `S.bc`, `S.method` เท่ากัน; `"writes identical keys"`: ใส่ค่าเดียวกันในแอปใหม่แล้ว `saveInputs` → ชุด key/value ใน localStorage เท่ากับของ ref ทุกตัว; `"gauge keys follow header row"` (Review Focus 3): เปลี่ยน `hdrRow` หลังติ๊ก gauge แล้ว gauge ที่ติ๊กหายเหมือน Ref; `"storage blocked"`: ให้ `localStorage.getItem` throw → `loadInputs` ไม่ throw
- [ ] **Step 2:** รัน `npx vitest run tests/storage.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** สร้าง `state.ts`, `storage.ts` ตาม Interfaces (test ใช้ `index.html` จาก Task 4)
- [ ] **Step 4:** รัน test — คาดว่า PASS
- [ ] **Step 5:** commit `feat: state and storage compatible with ref keys`

### Task 6: แท็บข้อมูลนำเข้า + พารามิเตอร์ (wiring)

**Files:**
- Create: `src/ui/file-panel.ts`, `src/ui/columns-panel.ts`, `src/ui/section-panel.ts`, `src/ui/toggles.ts`, `tests/helpers/app-harness.ts`
- Modify: `src/main.ts`
- Test: `tests/inputs.test.ts`

**Interfaces:**
- Consumes: `S`, `store`, `saveInputs`, `loadSheet`, `headerOf`, `gaugeKey`, `sectionProps`, `setStatus`
- Produces:
  - `renderPreview(): void`, `renderColumns(): void`, `setG(j: number, patch): void`, `updateSection(): void`, `syncToggles(): void`
  - `loadApp(): Promise<AppHandle>`; `AppHandle.drive(s: Scenario): Promise<Capture>` — ขั้นตอนเดียวกับ ref harness แต่ใช้ DOM แอปใหม่ (`vi.mock` ของ `plotly.js-dist-min` และ `katex` ให้เก็บ capture แบบเดียวกัน)

- [ ] **Step 1: test** `inputs.test.ts` — หลังโหลด workbook เดียวกันในทั้งสองฝั่ง: ข้อความใน `#preview` ทุกเซลล์ (`td` text, `title`) และ class แถว (`hdr`, `d1`, `skip`) เท่ากัน; option ของ `#fCol`, `#lvCol`, `#rgFrom`, `#rgTo` มี `value` และข้อความเท่ากัน; ปุ่ม `#rgApply`, `#rgClear`, `#fillDepth` ให้ `S.gauges` เท่ากันและคำเตือนคอลัมน์ที่หาความลึกไม่ได้มีรายชื่อคอลัมน์เดียวกัน; `#secOut` แสดงตัวเลข I, EI, CF ทางทฤษฎีเท่ากันสำหรับ hollow/solid/custom; คลิก radio H/D1 ในตาราง preview เปลี่ยน `#hdrRow`/`#d1Row` เหมือนกัน; radio `bc` กับ `#segBC` sync กันสองทาง
- [ ] **Step 2:** รัน `npx vitest run tests/inputs.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** ย้าย handler จาก `ref/index.html:437-560, 578-590` มาตาม Interfaces; HTML ของ preview/gauge table ใช้ class ใหม่ตามธีม แต่ข้อมูลและ `data-*` เดิม
- [ ] **Step 4:** รัน test — คาดว่า PASS
- [ ] **Step 5:** commit `feat(ui): input and parameter tabs wired to ref behavior`

### Task 7: แท็บผลลัพธ์ + สมการ (กราฟ, ตาราง, TeX)

**Files:**
- Create: `src/ui/chart-theme.ts`, `src/ui/charts.ts`, `src/ui/result-table.ts`, `src/ui/equations.ts`
- Test: `tests/render.parity.test.ts`

**Interfaces:**
- Consumes: `S.R: AnalysisResult`, `METHOD_NAME`, `BC_NAME`, `ppEval`, `fmt`
- Produces: `renderResults(): void` (เรียก `renderCharts`, `renderTable`, `renderEqs`); `COLORS: string[]` (10 สี โทนทางการ สีแรก `#B4530E`, มี `#2B2F36` และสีน้ำเงิน/เขียว/ม่วงหม่นที่แยกกันชัด)

- [ ] **Step 1: test** `render.parity.test.ts` — ทุก scenario ที่สำเร็จ: สำหรับแต่ละกราฟใน `plots` ทุก trace มี `x`, `y`, `mode`, `type`, `name`, `customdata`, `text`, `hovertemplate`, `marker.symbol`, `line.dash`, `legendgroup`, `showlegend` เท่ากับ Ref (`expectBitEqual`); `layout.title.text`, `xaxis.title.text`, `yaxis.title.text`, `yaxis.range`, `shapes[*].y0`, `annotations[*].text` เท่ากัน; `config.toImageButtonOptions.filename` และ `format`, `scale` เท่ากัน; อนุญาตให้ต่างได้เฉพาะ `line.color`, `marker.color`, `font`, `gridcolor`, `linecolor`, `zerolinecolor`, `paper_bgcolor`, `plot_bgcolor`, `legend.bgcolor/bordercolor`; ตาราง `#tbl` ข้อความทุกเซลล์ตัวเลขเท่ากัน; อาร์เรย์ `tex` เท่ากันทุกสตริง
- [ ] **Step 2:** รัน `npx vitest run tests/render.parity.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** ย้าย `ref/index.html:771-968` มา เปลี่ยนได้เฉพาะคีย์สี/ฟอนต์ที่ระบุใน Step 1 และ class/CSS ของ container; ฟอนต์กราฟ `IBM Plex Sans Thai`; `#eqs` render ลงแท็บสมการ
- [ ] **Step 4:** รัน test — คาดว่า PASS
- [ ] **Step 5:** commit `feat(ui): themed results, table and equations with parity`

### Task 8: ปุ่มวิเคราะห์, สลับแท็บ, resize กราฟ, export

**Files:**
- Create: `src/ui/analyse-action.ts`
- Modify: `src/main.ts`, `src/ui/tabs.ts`
- Test: `tests/flow.test.ts`

**Interfaces:**
- Consumes: `collect`, `runAnalysis`, `renderResults`, `profileCsv`, `pyCsv`, `showTab`, `onTabShown`, `setStatus`
- Produces: `analyse(opts: { fromRunButton: boolean }): void`, `download(name: string, text: string): void`

- [ ] **Step 1: test** `flow.test.ts` — `"run success switches to results"`: กด `#run` กับ scenario ปกติ → แท็บ results `aria-selected="true"` และ `#status` kind `ok`/`warn`; `"run error stays"`: scenario ผิด → แท็บ params ยังเลือกอยู่, `#status` มี class `err`, `S.R` เดิมไม่ถูกล้าง (เหมือน Ref); `"toolbar rerun with method error"` (Review Focus 2): ใช้วิธี `poly` วิเคราะห์สำเร็จ แล้วตั้ง gauge z = 0 แล้วคลิก `#segMethod [data-v=lin]` → แท็บ results ยังเลือกอยู่, `#resBody` มีข้อความ error เดียวกับ Ref; `"charts resize when tab shown"` (Review Focus 1): spy `Plotly.Plots.resize` ถูกเรียกกับทุก `.plot` เมื่อ `showTab("results")`; `"full parity"`: `AppHandle.drive(s)` เทียบกับ `RefHandle.drive(s)` ทุก scenario ด้วย `expectBitEqual` ทุกฟิลด์ของ `Capture` ยกเว้นสีตามที่ Task 7 อนุญาต, `status.text` (เทียบเฉพาะตัวเลขที่ดึงด้วย regex `-?\d+(\.\d+)?` หลังตัดส่วน `(… ms)` ออก) และ `resBodyText`
- [ ] **Step 2:** รัน `npx vitest run tests/flow.test.ts` — คาดว่า FAIL
- [ ] **Step 3:** เขียน `analyse` ตาม `ref/index.html:702-766` + เงื่อนไข `fromRunButton && R !== null` → `showTab("results")`; `download` ตาม Ref:971-975 (ใส่ BOM ไว้ใน `profileCsv`/`pyCsv` แล้ว จึงไม่ใส่ซ้ำ); `onTabShown("results")` เรียก `Plotly.Plots.resize` ทุกกราฟ
- [ ] **Step 4:** รัน `npm test` ทั้งชุด — คาดว่า PASS ทั้งหมด; รัน `npm run build` — คาดว่าไม่มี error จาก `tsc`
- [ ] **Step 5:** ตรวจด้วยตาใน `npm run dev`: โหลดไฟล์จริง, วิเคราะห์ทั้ง 3 วิธี × 3 BC, export CSV และ PNG ได้ชื่อไฟล์เดิม, ที่ 375px กราฟไม่ล้นกรอบ
- [ ] **Step 6:** commit `feat: analyse flow, tab switching, exports; full ref parity`

---

## ภาคผนวก A — สเปกที่ยืนยันแล้ว

1. เปลี่ยนแค่หน้าตาและการแสดงผล การคำนวณและฟังก์ชันการใช้งานต้องเหมือน `ref\index.html` ทุกอย่าง
2. ไฟล์ `ref\index.html` ห้ามแก้ไข
3. Web app ใช้ Vite + Vanilla TypeScript ไม่ใช้เฟรมเวิร์ก UI
4. สูตรคำนวณย้ายมาบรรทัดต่อบรรทัด เพิ่มได้แค่ type
5. แยกโค้ดเป็น module ชัดเจน ไม่ใช่ `.html` เดี่ยว
6. ไลบรารีและฟอนต์โหลดจาก CDN ได้ (ต้องต่อเน็ตได้)
7. โปรเจกต์อยู่โฟลเดอร์หลัก `C:\file collector\code\P-Y curve` คู่กับ `ref/`
8. `git init` ในเครื่อง ไม่ push
9. ธีมทางการ ส้ม KMUTT + เทาเข้ม รหัสสีให้ผู้ใช้ตรวจ
10. ไม่มีโลโก้/ชื่อมหาวิทยาลัย/คณะ/ภาควิชา/ผู้จัดทำ
11. ชื่อ "Pile p–y Analyzer" ฟอนต์ IBM Plex Sans Thai
12. ธีมสว่างอย่างเดียว ใช้บนมือถือได้ดี
13. ภาษาไทย เรียบเรียงทางการขึ้นได้ ความหมายเดิม
14. แท็บบน 4 แท็บ: ข้อมูลนำเข้า / พารามิเตอร์ (ปุ่มวิเคราะห์ท้ายแท็บ) / ผลลัพธ์ / สมการและทฤษฎี
15. วิเคราะห์สำเร็จสลับไปแท็บผลลัพธ์ มี error อยู่แท็บเดิม
16. แถบสถานะใต้แท็บ เห็นทุกแท็บ
17. กราฟเปลี่ยนสี/ฟอนต์/กรอบ/grid ได้
18. ข้อมูลกราฟ ชื่อแกน หน่วย ชื่อไฟล์ PNG คงเดิม
19. localStorage key/รูปแบบเดิม (`pya:`)
20. Test อัตโนมัติรัน Ref กับโค้ดใหม่ด้วย input เดียวกัน
21. ทุกค่าตรงกันทุกบิต รวม CSV profile และ p–y

## ภาคผนวก B — ความเสี่ยงที่ผู้ใช้ควรรู้

- `xlsx@0.18.5` (เวอร์ชันเดียวกับ Ref) มีช่องโหว่ที่รู้จัก: prototype pollution (CVE-2023-30533) และ ReDoS (CVE-2024-22363) เมื่อเปิดไฟล์ Excel ที่ไม่น่าไว้ใจ แผนนี้คงเวอร์ชันเดิมเพื่อให้ผลอ่านไฟล์ตรงกับ Ref ทุกบิต ถ้าจะอัปเกรดต้องรัน parity test ใหม่ทั้งหมด
- localStorage แยกตาม origin: ค่าที่ Ref บันทึกไว้จะโหลดเข้าแอปใหม่ได้เฉพาะเมื่อเปิดจาก origin เดียวกัน (ผู้ใช้ยอมรับแล้ว)
- รหัสสีใน Global Constraints เป็นค่าที่ผมเลือก ไม่ได้มาจาก CI ทางการของ KMUTT
