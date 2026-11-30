import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export type SaveTarget = 'android' | 'download';

/**
 * يحوّل عنصر HTML إلى PDF حقيقي (A4) مع دعم كامل للعربي:
 * بنرسم العنصر canvas ثم نحطّه صفحة صفحة، فالحروف العربية والاتجاه RTL يطلعوا مضبوطين
 * من غير أي مشاكل خطوط أو تشكيل.
 */
export async function elementToPdfBlob(element: HTMLElement, fileName: string): Promise<Blob> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth,
  });

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const contentW = pageW - margin * 2;
  const contentH = pageH - margin * 2;

  const pxPerMm = canvas.width / contentW;
  const pageSlicePx = Math.floor(contentH * pxPerMm);

  let offsetY = 0;
  let pageIndex = 0;
  while (offsetY < canvas.height) {
    const sliceH = Math.min(pageSlicePx, canvas.height - offsetY);
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = sliceH;
    const ctx = slice.getContext('2d');
    if (!ctx) throw new Error('تعذّر تجهيز صفحة PDF.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, offsetY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

    if (pageIndex > 0) pdf.addPage();
    pdf.addImage(
      slice.toDataURL('image/jpeg', 0.92),
      'JPEG',
      margin,
      margin,
      contentW,
      sliceH / pxPerMm
    );

    offsetY += sliceH;
    pageIndex += 1;
  }

  void fileName;
  return pdf.output('blob');
}

/** يحفظ PDF على الجهاز: أندرويد عبر الجسر الأصلي، والمتصفح بالتنزيل العادي. */
export async function saveElementPdf(element: HTMLElement, fileName: string): Promise<SaveTarget> {
  const safe = fileName.replace(/[\\/:*?"<>|]/g, '').trim() || 'document';
  const name = safe.toLowerCase().endsWith('.pdf') ? safe : `${safe}.pdf`;

  if (typeof window !== 'undefined' && window.AndroidBackup?.saveBase64) {
    try {
      const blob = await elementToPdfBlob(element, name);
      const base64 = await blobToBase64(blob);
      const res = window.AndroidBackup.saveBase64(name, base64, 'application/pdf');
      if (!String(res || '').startsWith('error')) return 'android';
    } catch {
      /* يقع على التنزيل العادي */
    }
  }

  const blob = await elementToPdfBlob(element, name);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'download';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('تعذّر تجهيز الملف.'));
    reader.readAsDataURL(blob);
  });
}
