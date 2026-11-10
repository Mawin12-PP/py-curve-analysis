import { lib } from "../ui/libs";

/** Numbers equations, tables and figures across one rendering of the report. */
export class EqCounter {
  n = 0;
  tables = 0;
  figs = 0;
  /**
   * Display equation with its number in a separate right-hand column, so a wide equation can never
   * overlap its number (wide equations are shrunk to fit by shrinkWideEquations()).
   */
  eq(tex: string): string {
    this.n++;
    const body = lib.katex.renderToString(tex, { displayMode: true, throwOnError: false });
    return `<div class="rpt-eqrow"><div class="rpt-eqbody">${body}</div><div class="rpt-eqno">(${this.n})</div></div>`;
  }
  /** Inline math, not numbered. */
  inline(tex: string): string {
    return lib.katex.renderToString(tex, { displayMode: false, throwOnError: false });
  }
  tableCaption(text: string): string { return `ตารางที่ ${++this.tables} ${text}`; }
  figCaption(text: string): string { return `รูปที่ ${++this.figs} ${text}`; }
}

/** Shrink any equation wider than its column (call while laid out at final width). */
export function shrinkWideEquations(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>(".rpt-eqbody").forEach(b => {
    const cw = b.clientWidth, sw = b.scrollWidth;
    if (cw > 0 && sw > cw + 1) b.style.fontSize = `${Math.floor((cw / sw) * 98)}%`;
  });
}
