import "katex/dist/katex.min.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/report.css";
import { loadInputs, saveInputs } from "./storage";
import { initAnalyseActions, onToggleChanged } from "./ui/analyse-action";
import { initTabs } from "./ui/tabs";
import { initFilePanel } from "./ui/file-panel";
import { initSamplePanel } from "./ui/sample";
import { initColumnsPanel } from "./ui/columns-panel";
import { initSectionPanel, updateSection } from "./ui/section-panel";
import { initToggles } from "./ui/toggles";
import { initReportPanel } from "./ui/report-panel";

initTabs();
initFilePanel();
initSamplePanel();
initColumnsPanel();
initSectionPanel();
initToggles(onToggleChanged);
initAnalyseActions();
initReportPanel();
// Ref: document.addEventListener("change", …) — scoped to <main>, which holds every [data-persist] field.
document.querySelector("main")!.addEventListener("change", e => { if ((e.target as Element).matches("[data-persist]")) saveInputs(); });

loadInputs(); updateSection();
