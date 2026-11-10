/* Ported from ref/index.html:246, 451 */
export const $ = <T extends HTMLElement = HTMLInputElement>(id: string): T => document.getElementById(id) as unknown as T;
export const esc = (s: unknown): string => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"} as Record<string, string>)[c]);
