import { beforeAll, describe, expect, it } from "vitest";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { driveApp } from "./helpers/app-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { OK_SCENARIOS } from "./fixtures/scenarios";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

/** Keys the new theme may change (spec 17): colours and fonts only. */
export const STYLE_KEYS = new Set(["color", "font", "gridcolor", "linecolor", "zerolinecolor", "paper_bgcolor", "plot_bgcolor", "bgcolor", "bordercolor"]);
export const ignoreStyle = (_p: string, k: string) => STYLE_KEYS.has(k);

describe("results rendering parity with ref", () => {
  for (const s of OK_SCENARIOS) {
    it(s.name, async () => {
      const r = await ref.drive(s);
      const a = await driveApp(s);
      expect(a.plotOrder).toEqual(r.plotOrder);
      for (const id of r.plotOrder) {
        expectBitEqual(a.plots[id].data, r.plots[id].data, `${id}.data`, ignoreStyle);
        expectBitEqual(a.plots[id].layout, r.plots[id].layout, `${id}.layout`, ignoreStyle);
        expectBitEqual(a.plots[id].config, r.plots[id].config, `${id}.config`, ignoreStyle);
      }
      expect(a.tex).toEqual(r.tex);
      expect(a.tableText).toBe(r.tableText);
      // sanity: the themed palette really differs from Ref somewhere
      expect(JSON.stringify(a.plots.pM.data)).not.toBe(JSON.stringify(r.plots.pM.data));
    });
  }
});
