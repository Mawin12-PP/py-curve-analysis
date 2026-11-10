import { describe, expect, it } from "vitest";
import { CONTENT_H, PAGE, paginate } from "../src/report/paginate";

function block(tag: string, h: number, brk = false): HTMLElement {
  const el = document.createElement(tag);
  el.dataset.h = String(h);
  el.textContent = `${tag}:${h}`;
  if (brk) el.dataset.break = "before";
  return el;
}
const measure = (el: HTMLElement) => Number(el.dataset.h);
const texts = (page: HTMLElement) => [...page.querySelector(".rpt-page__body")!.children].map(c => c.textContent);

describe("paginate", () => {
  it("constants", () => {
    expect(PAGE).toEqual({ w: 794, h: 1123, margin: 72, footer: 28 });
    expect(CONTENT_H).toBe(951);
  });

  it("packs blocks", () => {
    const pages = paginate([block("p", 400), block("p", 400), block("p", 400)], measure);
    expect(pages.length).toBe(2);
    expect(texts(pages[0])).toEqual(["p:400", "p:400"]);
    expect(texts(pages[1])).toEqual(["p:400"]);
  });

  it("break before", () => {
    const pages = paginate([block("p", 100), block("h2", 50, true), block("p", 100)], measure);
    expect(pages.length).toBe(2);
    expect(texts(pages[1])).toEqual(["h2:50", "p:100"]);
  });

  it("break before on the very first block does not create an empty page", () => {
    expect(paginate([block("h2", 50, true), block("p", 100)], measure).length).toBe(1);
  });

  it("oversize block is scaled to fit one page", () => {
    const pages = paginate([block("p", 100), block("table", 1902)], measure);
    expect(pages.length).toBe(2);
    const fit = pages[1].querySelector(".rpt-fit") as HTMLElement;
    expect(fit).not.toBeNull();
    expect(fit.style.height).toBe("951px");
    const inner = fit.firstElementChild as HTMLElement;
    expect(inner.style.transform).toBe("scale(0.5)");
    expect(inner.style.width).toBe("1300px");
  });

  it("no orphan heading at page bottom", () => {
    const pages = paginate([block("h2", 50), block("p", 850), block("h3", 30), block("table", 300)], measure);
    expect(texts(pages[0])).toEqual(["h2:50", "p:850"]);
    expect(texts(pages[1])).toEqual(["h3:30", "table:300"]);
  });

  it("footer page numbers", () => {
    const pages = paginate([block("p", 900), block("p", 900)], measure);
    expect(pages.map(p => p.querySelector(".rpt-page__foot")!.textContent)).toEqual(["หน้า 1 / 2", "หน้า 2 / 2"]);
  });

  it("empty input gives no pages", () => {
    expect(paginate([], measure)).toEqual([]);
  });
});
