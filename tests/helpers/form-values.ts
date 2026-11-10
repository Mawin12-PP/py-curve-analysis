import type { FormValues } from "../../src/analysis/types";

const STR = ["hdrRow", "d1Row", "lastRow", "fCol", "lvCol", "L", "e", "cf", "h", "Ep", "sec", "D", "t", "Iin",
  "fTargets", "pyDepths", "dzStep", "pyFmin", "pyFmax", "pyFstep"] as const;
const BOOL = ["flip", "tareS", "tareF", "tareL", "flipL", "flipP", "flipY", "polyML"] as const;

/** Read FormValues out of any document that uses the Ref element ids. */
export function formValuesOf(doc: Document): FormValues {
  const v: Record<string, string | boolean> = {};
  for (const id of STR) v[id] = (doc.getElementById(id) as HTMLInputElement).value;
  for (const id of BOOL) v[id] = (doc.getElementById(id) as HTMLInputElement).checked;
  return v as FormValues;
}
