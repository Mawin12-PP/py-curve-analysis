import { beforeEach, describe, expect, it, vi } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { OK_SCENARIOS, SCENARIOS } from "./fixtures/scenarios";

const M = (globalThis as any).__pdfMocks as {
  calls: { addImage: unknown[][]; addPage: unknown[][]; save: string[]; toJpeg: unknown[][]; order: string[] };
  state: { toJpegImpl: (...a: unknown[]) => Promise<string> };
};
const btn = (id: string) => document.getElementById(id) as HTMLButtonElement;

beforeEach(() => {
  for (const k of Object.keys(M.calls) as (keyof typeof M.calls)[]) (M.calls[k] as unknown[]).length = 0;
  M.state.toJpegImpl = async () => "data:image/jpeg;base64,AA==";
});

describe("PDF export and print", () => {
  it("one image per page, A4, file name", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const pages = document.querySelectorAll("#report .rpt-page");
    btn("rptPdf").click();
    await a.app.mod.report.lastPdf;
    expect(M.calls.toJpeg.length).toBe(pages.length);
    expect(M.calls.toJpeg[0][0]).toBe(pages[0]);
    expect(M.calls.toJpeg[0][1]).toMatchObject({ pixelRatio: 2, quality: 0.92, width: 794, height: 1123, backgroundColor: "#ffffff" });
    expect(M.calls.addPage.length).toBe(pages.length - 1);
    expect(M.calls.addImage[0]).toEqual(["data:image/jpeg;base64,AA==", "JPEG", 0, 0, 210, 297]);
    expect(M.calls.save).toEqual([`${a.app.mod.S.fileName}_report_bc${OK_SCENARIOS[0].bc}.pdf`]);
    expect(btn("rptPdf").disabled).toBe(false);
    expect(btn("rptPdf").textContent).toBe("ดาวน์โหลด PDF");
  });

  it("waits for web fonts before rasterising", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    let release!: () => void;
    const ready = new Promise<void>(r => { release = r; });
    Object.defineProperty(document, "fonts", { configurable: true, value: { ready: ready.then(() => { M.calls.order.push("fonts"); }) } });
    btn("rptPdf").click();
    await Promise.resolve();
    expect(M.calls.toJpeg.length).toBe(0);
    release();
    await a.app.mod.report.lastPdf;
    expect(M.calls.order[0]).toBe("fonts");
    delete (document as any).fonts;
  });

  it("guards: disabled before analysis, single export on double click (Review Focus 5)", async () => {
    await driveApp(SCENARIOS.find(s => s.name === "err-no-F")!);
    expect(btn("rptPdf").disabled).toBe(true);
    const a = await driveApp(OK_SCENARIOS[0]);
    let release!: () => void;
    M.state.toJpegImpl = () => new Promise(r => { release = () => r("data:image/jpeg;base64,AA=="); });
    btn("rptPdf").click();
    await new Promise(r => setTimeout(r, 0));
    expect(btn("rptPdf").disabled).toBe(true);
    expect(btn("rptPdf").textContent).toBe("กำลังสร้าง PDF…");
    btn("rptPdf").dispatchEvent(new MouseEvent("click"));  // disabled buttons ignore .click(); force the event
    M.state.toJpegImpl = async () => "data:image/jpeg;base64,AA==";
    release();
    await a.app.mod.report.lastPdf;
    expect(M.calls.save.length).toBe(1);
  });

  it("failure is reported and the button recovers", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    M.state.toJpegImpl = async () => { throw new Error("boom"); };
    btn("rptPdf").click();
    await a.app.mod.report.lastPdf;
    const msg = document.querySelector("#status .msg.err")!;
    expect(msg.textContent).toBe("สร้าง PDF ไม่สำเร็จ: boom");
    expect(btn("rptPdf").disabled).toBe(false);
    expect(M.calls.save.length).toBe(0);
  });

  it("print button calls window.print", async () => {
    await driveApp(OK_SCENARIOS[0]);
    const spy = vi.spyOn(window, "print").mockImplementation(() => {});
    btn("rptPrint").click();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
