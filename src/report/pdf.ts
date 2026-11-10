/* PDF export (pages rasterised by the browser's own renderer, so Thai text and KaTeX match the screen) and print. */
import { getFontEmbedCSS, toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";
import { PAGE } from "./paginate";

export const PDF_IMAGE = { pixelRatio: 2, quality: 0.92 };

export async function exportPdf(pages: HTMLElement[], fileName: string): Promise<void> {
  if (!pages.length) throw new Error("ไม่มีหน้ารายงาน");
  await (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
  const fontEmbedCSS = await getFontEmbedCSS(pages[0]);
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  for (let i = 0; i < pages.length; i++) {
    const img = await toJpeg(pages[i], {
      ...PDF_IMAGE, backgroundColor: "#ffffff", width: PAGE.w, height: PAGE.h, fontEmbedCSS,
      style: { transform: "none", margin: "0", boxShadow: "none" },
    });
    if (i > 0) pdf.addPage("a4", "portrait");
    pdf.addImage(img, "JPEG", 0, 0, 210, 297);
  }
  pdf.save(fileName);
}

export function printReport(): void {
  window.print();
}
