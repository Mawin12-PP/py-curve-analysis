import { $ } from "./dom";

export type StatusKind = "ok" | "warn" | "err";

/** Ref setStatus (ref/index.html:590) — renders into the status bar shown under the tabs. */
export function setStatus(kind: StatusKind, text: string): void {
  $("status").innerHTML = text ? `<div class="msg ${kind}">${text}</div>` : "";
}
