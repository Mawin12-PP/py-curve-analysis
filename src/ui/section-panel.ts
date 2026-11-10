/* Ported from ref/index.html:550-560 */
import { sectionProps } from "../analysis/collect";
import { fmt, num } from "../core/format";
import { $ } from "./dom";
import { readForm } from "./form";

export function updateSection(): void {
  const sec = $("sec").value;
  $("wD").style.display = sec === "custom" ? "none" : "";
  $("wt").style.display = sec === "hollow" ? "" : "none";
  $("wI").style.display = sec === "custom" ? "" : "none";
  const { I, EI } = sectionProps(readForm());
  const D = num($("D").value), cf = (sec !== "custom" && D > 0 && EI > 0) ? 2*EI/(D/1000)*1e-6 : NaN;
  $("secOut").innerHTML = `I = ${fmt(I,4)} m⁴ · E<sub>p</sub>I<sub>p</sub> = ${fmt(EI,2)} N·m²` +
    (Number.isFinite(cf) ? `<br>CF ทางทฤษฎี (2EI/D ×10⁻⁶) = ${fmt(cf,5)} N·m/µε <span class="f__note">(สำหรับอ้างอิงเท่านั้น)</span>` : "");
}

export function initSectionPanel(): void {
  ["sec","Ep","D","t","Iin"].forEach(id => $(id).addEventListener("input", updateSection));
}
