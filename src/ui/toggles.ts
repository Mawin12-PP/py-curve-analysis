/* Ported from ref/index.html:580-588 */
import { S } from "../state";
import type { BC, Method } from "../core/types";

export function syncToggles(): void {
  document.querySelectorAll<HTMLElement>("#segMethod button").forEach(b => b.classList.toggle("on", b.dataset.v === S.method));
  document.querySelectorAll<HTMLElement>("#segBC button").forEach(b => b.classList.toggle("on", +b.dataset.v! === S.bc));
  document.querySelectorAll<HTMLInputElement>("input[name=bc]").forEach(r => r.checked = +r.value === S.bc);
}

/** `changed` is Ref's `syncToggles(); saveInputs(); if (S.R) analyse();` sequence. */
export function initToggles(changed: () => void): void {
  document.querySelectorAll<HTMLElement>("#segMethod button").forEach(b => b.onclick = () => { S.method = b.dataset.v as Method; changed(); });
  document.querySelectorAll<HTMLElement>("#segBC button").forEach(b => b.onclick = () => { S.bc = +b.dataset.v! as BC; changed(); });
  document.querySelectorAll<HTMLInputElement>("input[name=bc]").forEach(r => r.onchange = () => { S.bc = +r.value as BC; changed(); });
}
