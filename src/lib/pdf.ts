import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export type SaveTarget = 'android' | 'download';

export interface PdfMeta {
  /** عنوان المستند — يظهر كعنوان الملف في قارئ الـPDF */
  title?: string;
  subject?: string;
}

/** عرض الورقة الثابت بالبكسل (A4 عند 96dpi) — يخلي الـPDF واحد على كل الأجهزة */
const SHEET_WIDTH = 794;

declare global {
  interface Window {
    AndroidBackup?: {
      saveText: (fileName: string, content: string) => string;
      saveBase64: (fileName: string, base64: string, mime: string) => string;
    };
  }
}

function waitFonts(): Promise<void> {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || !fonts.ready) return Promise.resolve();
  return fonts.ready.then(() => undefined).catch(() => undefined);
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * يرسم العنصر canvas بعيد عن أي مؤثرات الشاشة (سكرول / وضع ليلي / عرض الموبايل).
 * بننسخ العنصر في حاوية ثابتة العرض 794px في أول الصفحة، وبعد ما الخطوط تحمّل
 * بنرسمها. كده العنوان وأول سطر مش بيتقطعوا لو الصفحة متسكرولّة،
 * والنص مش بيطلع أبيض على أبيض في الوضع الليلي.
 */
async function renderToCanvas(element: HTMLElement): Promise<HTMLCanvasElement> {
  await waitFonts();

  const host = document.createElement('div');
  host.setAttribute('data-pdf-host', 'true');
  host.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:' + SHEET_WIDTH + 'px',
    'margin:0',
    'padding:0',
    'background:#ffffff',
    'z-index:-2147483647',
    'pointer-events:none',
    'opacity:1',
    'direction:rtl',
  ].join(';');

  const clone = element.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.style.cssText = [
    clone.style.cssText,
    'width:' + SHEET_WIDTH + 'px',
    'max-width:none',
    'min-width:0',
    'margin:0',
    'border:0',
    'border-radius:0',
    'box-shadow:none',
    'background:#ffffff',
    'color:#0f172a',
    'direction:rtl',
    'overflow:visible',
    'position:static',
  ].join(';');
  clone.querySelectorAll('*').forEach((node) => {
    const el = node as HTMLElement;
    if (el.style) {
      el.style.maxWidth = 'none';
      el.style.boxShadow = 'none';
    }
  });

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await waitFonts();
    await nextFrame();
    await nextFrame();

    const width = SHEET_WIDTH;
    const height = Math.max(clone.scrollHeight, clone.offsetHeight, 200);

    return await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#ffffff',
      width,
      height,
      windowWidth: SHEET_WIDTH,
      windowHeight: Math.max(height, 600),
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      onclone: (doc) => {
        doc.querySelectorAll('.dark').forEach((el) => el.classList.remove('dark'));
        doc.documentElement.style.colorScheme = 'light';
        const body = doc.body;
        if (body) {
          body.style.background = '#ffffff';
          body.style.colorScheme = 'light';
        }
      },
    });
  } finally {
    host.remove();
  }
}

/**
 * يحوّل عنصر HTML إلى PDF حقيقي (A4) مع دعم كامل للعربي:
 * بنرسم العنصر canvas ثم نحطّه صفحة صفحة، فالحروف العربية والاتجاه RTL يطلعوا مضبوطين
 * من غير أي مشاكل خطوط أو تشكيل.
 */
export async function elementToPdfBlob(
  element: HTMLElement,
  fileName: string,
  meta: PdfMeta = {}
): Promise<Blob> {
  const canvas = await renderToCanvas(element);

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
  pdf.setProperties({
    title: meta.title || fileName.replace(/\.pdf$/i, ''),
    subject: meta.subject || 'ورقتي',
    author: 'ورقتي',
    creator: 'ورقتي',
  });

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
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, contentW, sliceH / pxPerMm);

    offsetY += sliceH;
    pageIndex += 1;
  }

  return pdf.output('blob');
}

/** يحفظ PDF على الجهاز: أندرويد عبر الجسر الأصلي، والمتصفح بالتنزيل العادي. */
export async function saveElementPdf(
  element: HTMLElement,
  fileName: string,
  meta: PdfMeta = {}
): Promise<SaveTarget> {
  const safe = fileName.replace(/[\\/:*?"<>|]/g, '').trim() || 'document';
  const name = safe.toLowerCase().endsWith('.pdf') ? safe : `${safe}.pdf`;

  if (typeof window !== 'undefined' && window.AndroidBackup?.saveBase64) {
    try {
      const blob = await elementToPdfBlob(element, name, meta);
      const base64 = await blobToBase64(blob);
      const res = window.AndroidBackup.saveBase64(name, base64, 'application/pdf');
      if (!String(res || '').startsWith('error')) return 'android';
    } catch {
      /* يقع على التنزيل العادي */
    }
  }

  const blob = await elementToPdfBlob(element, name, meta);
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
