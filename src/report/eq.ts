import { lib } from "../ui/libs";

/** Numbers equations, tables and figures across one rendering of the report. */
export class EqCounter {
  n = 0;
  tables = 0;
  figs = 0;
  /** Display equation with a right-aligned number (KaTeX \tag). */
  eq(tex: string): string {
    this.n++;
    return lib.katex.renderToString(`${tex}\\tag{${this.n}}`, { displayMode: true, throwOnError: false });
  }
  /** Inline math, not numbered. */
  inline(tex: string): string {
    return lib.katex.renderToString(tex, { displayMode: false, throwOnError: false });
  }
  tableCaption(text: string): string { return `ตารางที่ ${++this.tables} ${text}`; }
  figCaption(text: string): string { return `รูปที่ ${++this.figs} ${text}`; }
}
