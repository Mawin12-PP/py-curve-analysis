import "katex/dist/katex.min.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import { S } from "./state";
import { loadInputs, saveInputs } from "./storage";
import { initTabs } from "./ui/tabs";
import { initFilePanel } from "./ui/file-panel";
import { initColumnsPanel } from "./ui/columns-panel";
import { initSectionPanel, updateSection } from "./ui/section-panel";
import { initToggles, syncToggles } from "./ui/toggles";

initTabs();
initFilePanel();
initColumnsPanel();
initSectionPanel();
initToggles(() => { syncToggles(); saveInputs(); void S; });
// Ref: document.addEventListener("change", …) — scoped to <main>, which holds every [data-persist] field.
document.querySelector("main")!.addEventListener("change", e => { if ((e.target as Element).matches("[data-persist]")) saveInputs(); });

loadInputs(); updateSection();
