import { Check, Clipboard, FileDown, FileJson, FileSpreadsheet, FileText, Loader2, Printer, Share2 } from 'lucide-react';
import { useState } from 'react';
import { GeneratedDoc } from '@/types';
import { copyDocText, exportDoc } from '@/lib/exporters';
import { saveElementPdf } from '@/lib/pdf';

interface Props {
  doc: GeneratedDoc;
  onSaved: () => void;
  isSaved: boolean;
}

const base =
  'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition-all no-print disabled:opacity-50';

const soft =
  'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

export default function ExportBar({ doc, onSaved, isSaved }: Props) {
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const handleCopy = async () => {
    const ok = await copyDocText(doc);
    setCopied(ok);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadPdf = async () => {
    const el = document.getElementById('printable');
    if (!el || pdfBusy) return;
    setPdfBusy(true);
    try {
      const title = (doc.title || 'ورقتي').trim();
      await saveElementPdf(el, title, { title });
    } catch {
      window.alert('تعذّر إنشاء PDF. جرّب تاني.');
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={handleCopy} className={`${base} ${soft}`}>
        {copied ? <Check className="size-4 text-emerald-600" /> : <Clipboard className="size-4 text-sky-500" />}
        {copied ? 'تم النسخ' : 'نسخ النص'}
      </button>

      <button onClick={() => exportDoc(doc, 'md')} className={`${base} ${soft}`}>
        <FileText className="size-4 text-indigo-500" /> Markdown
      </button>

      <button onClick={() => exportDoc(doc, 'csv')} className={`${base} ${soft}`}>
        <FileSpreadsheet className="size-4 text-emerald-500" /> CSV
      </button>

      <button onClick={() => exportDoc(doc, 'json')} className={`${base} ${soft}`}>
        <FileJson className="size-4 text-amber-500" /> JSON
      </button>

      <button
        onClick={downloadPdf}
        disabled={pdfBusy}
        className={`${base} bg-gradient-to-l from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/25 hover:brightness-105`}
      >
        {pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
        {pdfBusy ? 'بيجهّز PDF…' : 'تحميل PDF'}
      </button>

      <button onClick={() => window.print()} className={`${base} ${soft}`}>
        <Printer className="size-4 text-slate-500" /> طباعة
      </button>

      <button
        onClick={onSaved}
        disabled={isSaved}
        className={`${base} bg-gradient-to-l from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 hover:brightness-105 disabled:cursor-not-allowed`}
      >
        <Share2 className="size-4" />
        {isSaved ? 'محفوظة' : 'حفظ في مكتبتي'}
      </button>
    </div>
  );
}
