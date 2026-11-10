/* Small DOM builders for report blocks. Every top-level block is paginated as one unit. */
import { esc } from "../ui/dom";

export function block(html: string, cls = ""): HTMLElement {
  const d = document.createElement("div");
  if (cls) d.className = cls;
  d.innerHTML = html;
  return d;
}

export function heading(tag: "h2" | "h3", text: string, breakBefore = false): HTMLElement {
  const h = document.createElement(tag);
  h.textContent = text;
  if (breakBefore) h.dataset.break = "before";
  return h;
}

export const para = (html: string): HTMLElement => block(`<p>${html}</p>`, "rpt-p");

export const errorBox = (text: string): HTMLElement => block(esc(text), "rpt-error");

/** Caption above + table. `head` and cells are HTML. `align` "c" centres a column. */
export function table(caption: string, head: string[], rows: string[][], opts: { note?: string; center?: number[] } = {}): HTMLElement {
  const c = new Set(opts.center ?? []);
  const th = head.map((x, i) => `<th${c.has(i) ? ' class="c"' : ""}>${x}</th>`).join("");
  const body = rows.map(r => `<tr>${r.map((x, i) => `<td${c.has(i) ? ' class="c"' : ""}>${x}</td>`).join("")}</tr>`).join("");
  return block(`<div class="rpt-cap">${esc(caption)}</div><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>` +
    (opts.note ? `<div class="rpt-note">${opts.note}</div>` : ""), "rpt-table");
}
