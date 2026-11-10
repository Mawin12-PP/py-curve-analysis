export type TabName = "input" | "params" | "results" | "theory";

const listeners: Partial<Record<TabName, (() => void)[]>> = {};

const tabs = (): HTMLButtonElement[] => [...document.querySelectorAll<HTMLButtonElement>('[role="tab"][data-tab]')];

export function currentTab(): TabName {
  const t = tabs().find(b => b.getAttribute("aria-selected") === "true");
  return (t?.dataset.tab as TabName) ?? "input";
}

export function showTab(name: TabName, focus = false): void {
  for (const b of tabs()) {
    const on = b.dataset.tab === name;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(b.getAttribute("aria-controls")!);
    if (panel) panel.hidden = !on;
    if (on && focus) b.focus();
    if (on && typeof b.scrollIntoView === "function") b.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  for (const cb of listeners[name] ?? []) cb();
}

/** Run `cb` every time tab `name` becomes visible. */
export function onTabShown(name: TabName, cb: () => void): void {
  (listeners[name] ??= []).push(cb);
}

export function initTabs(): void {
  const list = tabs();
  list.forEach((b, i) => {
    b.addEventListener("click", () => showTab(b.dataset.tab as TabName));
    b.addEventListener("keydown", ev => {
      let k = -1;
      if (ev.key === "ArrowRight") k = (i + 1) % list.length;
      else if (ev.key === "ArrowLeft") k = (i - 1 + list.length) % list.length;
      else if (ev.key === "Home") k = 0;
      else if (ev.key === "End") k = list.length - 1;
      if (k < 0) return;
      ev.preventDefault();
      showTab(list[k].dataset.tab as TabName, true);
    });
  });
  document.querySelectorAll<HTMLElement>("[data-goto]").forEach(el =>
    el.addEventListener("click", () => { showTab(el.dataset.goto as TabName); window.scrollTo({ top: 0 }); }));
}
