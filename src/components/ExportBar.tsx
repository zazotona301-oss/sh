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

export default function ExportBar({ doc, onSaved, isSaved }: Props) {
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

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

  const handleCopy = async () => {
    const ok = await copyDocText(doc);
    setCopied(ok);
    setTimeout(() => setCopied(false), 1800);
  };

  const btn =
    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors no-print';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={handleCopy}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        {copied ? <Check className="size-4 text-emerald-600" /> : <Clipboard className="size-4" />}
        {copied ? 'تم النسخ' : 'نسخ النص'}
      </button>

      <button
        onClick={() => exportDoc(doc, 'md')}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        <FileText className="size-4" /> Markdown
      </button>

      <button
        onClick={() => exportDoc(doc, 'csv')}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        <FileSpreadsheet className="size-4" /> CSV
      </button>

      <button
        onClick={() => exportDoc(doc, 'json')}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        <FileJson className="size-4" /> JSON
      </button>

      <button
        onClick={downloadPdf}
        disabled={pdfBusy}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        {pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
        {pdfBusy ? 'بيجهّز PDF…' : 'تحميل PDF'}
      </button>

      <button
        onClick={() => window.print()}
        className={`${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
      >
        <Printer className="size-4" /> طباعة
      </button>

      <button
        onClick={onSaved}
        disabled={isSaved}
        className={`${btn} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <Share2 className="size-4" />
        {isSaved ? 'محفوظة' : 'حفظ في مكتبتي'}
      </button>
    </div>
  );
}
