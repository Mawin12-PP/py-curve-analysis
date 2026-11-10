import type { Scenario } from "../helpers/types";
import { GAUGE_DEPTHS, makeWorkbook } from "./workbooks";

const clean = { name: "test_clean.xlsx", data: makeWorkbook({ kind: "xlsx", dirty: false }) };
const dirty = { name: "test_dirty.xlsx", data: makeWorkbook({ kind: "xlsx", dirty: true }) };
const csv = { name: "test_dirty.csv", data: makeWorkbook({ kind: "csv", dirty: true }) };

const BASE: Record<string, string | boolean> = {
  hdrRow: "1", d1Row: "2", fCol: "1", lvCol: "2",
  cf: "0.05", Ep: "200", sec: "hollow", D: "60", t: "3", L: "0.9", e: "0.035", h: "0.02",
};
const allGauges = (): Scenario["gauges"] => Object.fromEntries(GAUGE_DEPTHS.map((z, k) => [3 + k, { on: true, z }]));

function sc(name: string, method: Scenario["method"], bc: Scenario["bc"], over: Record<string, string | boolean> = {},
            extra: Partial<Scenario> = {}): Scenario {
  return { name, file: clean, values: { ...BASE, ...over }, gauges: allGauges(), method, bc, ...extra };
}

const methods: Scenario["method"][] = ["poly", "lin", "cub"];
const bcs: Scenario["bc"][] = [1, 2, 3];

/** Scenarios expected to analyse successfully. */
export const OK_SCENARIOS: Scenario[] = [
  ...methods.flatMap(m => bcs.map(b => sc(`${m}-bc${b}`, m, b))),
  sc("poly-noML", "poly", 1, { polyML: false }),
  sc("cub-flip-tareAll", "cub", 2, { flip: true, tareS: true, tareF: true, tareL: true }),
  sc("lin-flipL-flipP-flipY", "lin", 3, { flipL: true, flipP: true, flipY: true }),
  sc("poly-flipY-bc2", "poly", 2, { flipY: true, flipL: true }),
  sc("cub-bc2-h-above-e", "cub", 2, { h: "0.1" }),
  sc("poly-solid", "poly", 1, { sec: "solid", D: "25" }),
  sc("lin-custom-I", "lin", 1, { sec: "custom", Iin: "2.536e-8" }),
  sc("cub-pyF-range", "cub", 1, { pyFmin: "50", pyFmax: "455", pyFstep: "25" }),
  sc("poly-pyF-out-of-range", "poly", 3, { pyFmin: "-20", pyFmax: "900", pyFstep: "0.5" }),
  sc("lin-lastRow-dz", "lin", 2, { lastRow: "150", dzStep: "0.007" }),
  sc("poly-targets-depths", "poly", 1, { fTargets: "0; 100 250 499 10000", pyDepths: "0, 0.05, 0.35, 0.9, 1.2", depthOffset: "0.01" }),
  sc("cub-dirty", "cub", 3, {}, { file: dirty }),
  sc("poly-dirty-tare", "poly", 2, { tareS: true, tareF: true }, { file: dirty }),
  sc("lin-csv", "lin", 1, {}, { file: csv }),
  sc("poly-three-gauges", "poly", 1, {}, { gauges: { 3: { on: true, z: 0.1 }, 5: { on: true, z: 0.3 }, 8: { on: true, z: 0.6 } } }),
  sc("cub-two-gauges", "cub", 1, {}, { gauges: { 4: { on: true, z: 0.2 }, 7: { on: true, z: 0.5 } } }),
  sc("poly-gauge-at-0", "poly", 1, {}, { gauges: { ...allGauges(), 3: { on: true, z: 0 } } }),
  sc("cub-no-targets", "cub", 1, { fTargets: "" }),
];

/** Scenarios expected to be rejected with an error message. */
export const ERR_SCENARIOS: Scenario[] = [
  sc("err-no-F", "poly", 1, { fCol: "" }),
  sc("err-dup-depth", "poly", 1, {}, { gauges: { ...allGauges(), 4: { on: true, z: 0.1 } } }),
  sc("err-lin-gauge-at-0", "lin", 1, {}, { gauges: { ...allGauges(), 3: { on: true, z: 0 } } }),
  sc("err-bc2-no-lvdt", "cub", 2, { lvCol: "" }),
  sc("err-pyF-incomplete", "poly", 1, { pyFmin: "10", pyFmax: "" }),
  sc("err-no-z", "poly", 1, {}, { gauges: { ...allGauges(), 5: { on: true } } }),
  sc("err-bad-section", "poly", 1, { t: "40" }),
  sc("err-rows", "poly", 1, { hdrRow: "3", d1Row: "2" }),
];

export const SCENARIOS: Scenario[] = [...OK_SCENARIOS, ...ERR_SCENARIOS];
