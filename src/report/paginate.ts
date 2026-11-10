/* Packs report blocks onto fixed A4 pages (96 dpi). */

export const PAGE = { w: 794, h: 1123, margin: 72, footer: 28 };
export const CONTENT_W = PAGE.w - 2 * PAGE.margin;                    // 650
export const CONTENT_H = PAGE.h - 2 * PAGE.margin - PAGE.footer;      // 951

const isHeading = (el: HTMLElement) => /^H[1-6]$/.test(el.tagName) || el.classList.contains("rpt-keep");

/** Wrap a block taller than one page and scale it down to exactly one page height. */
function fitToPage(el: HTMLElement, h: number): HTMLElement {
  const s = CONTENT_H / h;
  const wrap = document.createElement("div");
  wrap.className = "rpt-fit";
  wrap.style.height = `${CONTENT_H}px`;
  el.style.transformOrigin = "top left";
  el.style.transform = `scale(${s})`;
  el.style.width = `${Math.round(CONTENT_W / s)}px`;
  wrap.appendChild(el);
  return wrap;
}

/**
 * `measure` returns a block's rendered height in px at CONTENT_W width.
 * `data-break="before"` forces a new page; headings never end a page when the next block moves on.
 */
export function paginate(blocks: HTMLElement[], measure: (el: HTMLElement) => number): HTMLElement[] {
  const pages: { el: HTMLElement; h: number }[][] = [];
  let cur: { el: HTMLElement; h: number }[] = [], used = 0;
  const flush = () => { if (cur.length) pages.push(cur); cur = []; used = 0; };

  for (const b of blocks) {
    let el = b, h = measure(b);
    const breakBefore = b.dataset.break === "before";
    if (h > CONTENT_H) { el = fitToPage(b, h); h = CONTENT_H; }
    if (breakBefore && cur.length) flush();
    else if (cur.length && used + h > CONTENT_H) {
      const carry: { el: HTMLElement; h: number }[] = [];
      while (cur.length > 1 && isHeading(cur[cur.length - 1].el)) carry.unshift(cur.pop()!);
      flush();
      for (const c of carry) { cur.push(c); used += c.h; }
    }
    cur.push({ el, h }); used += h;
  }
  flush();

  return pages.map((items, i) => {
    const page = document.createElement("section");
    page.className = "rpt-page";
    const body = document.createElement("div");
    body.className = "rpt-page__body";
    for (const it of items) body.appendChild(it.el);
    const foot = document.createElement("div");
    foot.className = "rpt-page__foot";
    foot.textContent = `หน้า ${i + 1} / ${pages.length}`;
    page.append(body, foot);
    return page;
  });
}
