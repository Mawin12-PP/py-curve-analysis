/* Ported from ref/index.html:251-254 and 562-577 — same "pya:" keys and value formats as Ref. */
import { S } from "./state";
import { syncToggles } from "./ui/toggles";
import type { BC, Method } from "./core/types";

export const store = {
  get(k: string): string | null { try{ return localStorage.getItem("pya:"+k); }catch(e){ return null; } },
  set(k: string, v: string): void { try{ localStorage.setItem("pya:"+k, v); }catch(e){} }
};

export function saveInputs(): void {
  document.querySelectorAll<HTMLInputElement>("[data-persist]").forEach(el => store.set(el.id, el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value));
  store.set("bc", String(S.bc)); store.set("method", S.method);
}

export function loadInputs(): void {
  document.querySelectorAll<HTMLInputElement>("[data-persist]").forEach(el => {
    if (el.tagName === "SELECT" && (el.id === "fCol" || el.id === "lvCol")) return;
    const v = store.get(el.id); if (v === null) return;
    if (el.type === "checkbox") el.checked = v === "1"; else el.value = v;
  });
  try { S.gauges = JSON.parse(store.get("gauges") || "{}") || {}; } catch(e){ S.gauges = {}; }
  const bc = +(store.get("bc") as string); if ([1,2,3].includes(bc)) S.bc = bc as BC;
  const m = store.get("method"); if (["poly","lin","cub"].includes(m as string)) S.method = m as Method;
  syncToggles();
}
