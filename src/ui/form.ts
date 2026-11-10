import type { FormValues } from "../analysis/types";
import { $ } from "./dom";

const STR = ["hdrRow", "d1Row", "lastRow", "fCol", "lvCol", "L", "e", "cf", "h", "Ep", "sec", "D", "t", "Iin",
  "fTargets", "pyDepths", "dzStep", "pyFmin", "pyFmax", "pyFstep"] as const;
const BOOL = ["flip", "tareS", "tareF", "tareL", "flipL", "flipP", "flipY", "polyML"] as const;

/** Snapshot of the form exactly as Ref reads it ($(id).value / $(id).checked). */
export function readForm(): FormValues {
  const v: Record<string, string | boolean> = {};
  for (const id of STR) v[id] = $(id).value;
  for (const id of BOOL) v[id] = $(id).checked;
  return v as FormValues;
}

export const hdrRow = (): number => +$("hdrRow").value;
