import { describe, expect, it } from "vitest";
import { loadRef } from "./helpers/ref-harness";
import { ERR_SCENARIOS, OK_SCENARIOS } from "./fixtures/scenarios";

describe("ref harness", () => {
  it("ref loads and analyses a clean scenario", async () => {
    const ref = await loadRef();
    const cap = await ref.drive(OK_SCENARIOS[0]);
    expect(cap.status.kind, cap.status.text).toBe("ok");
    expect(cap.csvProfile!.startsWith("﻿# ")).toBe(true);
    expect(cap.csvPy!.startsWith("﻿# ")).toBe(true);
    expect(Object.keys(cap.plots)).toEqual(["pM", "pV", "pP", "pY", "pPY", "pS", "pH"]);
    expect(cap.tex.length).toBeGreaterThan(3);
  });

  it("every OK scenario succeeds in ref", async () => {
    const ref = await loadRef();
    for (const s of OK_SCENARIOS) {
      const cap = await ref.drive(s);
      expect(["ok", "warn"], `${s.name}: ${cap.status.text}`).toContain(cap.status.kind);
      expect(cap.R, s.name).not.toBeNull();
    }
  });

  it("ref reports error scenarios", async () => {
    const ref = await loadRef();
    for (const s of ERR_SCENARIOS) {
      const cap = await ref.drive(s);
      expect(cap.status.kind, `${s.name}: ${cap.status.text}`).toBe("err");
      expect(cap.R, s.name).toBeNull();
    }
  });
});
