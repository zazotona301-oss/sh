import { PenLine, Wand2 } from 'lucide-react';
import { DocKind, KIND_LABELS } from '@/types';
import { STATUS_OPTIONS } from '@/lib/programmaticGenerators';
import IconTile from '@/components/ui/IconTile';

interface Props {
  kind: DocKind;
  title: string;
  subtitle: string;
  rawText: string;
  onTitle: (v: string) => void;
  onSubtitle: (v: string) => void;
  onRawText: (v: string) => void;
}

export default function InputPanel({ kind, title, subtitle, rawText, onTitle, onSubtitle, onRawText }: Props) {
  const statusOpts = STATUS_OPTIONS[KIND_LABELS[kind]] ?? [];
  const [first, second] = statusOpts;

  return (
    <section className="no-print space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-600 dark:text-slate-300">
        <IconTile icon={PenLine} tone="violet" size="sm" /> المدخلات
      </h3>
      <input
        value={title}
        onChange={(e) => onTitle(e.target.value)}
        placeholder={`عنوان ${KIND_LABELS[kind]} (اختياري)`}
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:bg-slate-900"
      />
      <input
        value={subtitle}
        onChange={(e) => onSubtitle(e.target.value)}
        placeholder="وصف قصير (اختياري)"
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:bg-slate-900"
      />
      <textarea
        value={rawText}
        onChange={(e) => onRawText(e.target.value)}
        rows={7}
        placeholder={`اكتب كل بند في سطر منفصل، وافصل القيم بفاصلة أو شرطة (-).\nمثال:\nمراجعة التقرير, الأحد, ${first ?? 'قيد التنفيذ'}, ${second ?? ''}\nقراءة 20 صفحة, الاثنين, ...`}
        className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:bg-slate-900"
      />
      <p className="text-xs text-slate-400 dark:text-slate-500">
        اتركه فارغًا لاستخدام بيانات تجريبية جاهزة تناسب نوع المستند.
      </p>
      <button
        type="button"
        onClick={() => {
          onTitle('');
          onSubtitle('');
          onRawText('');
        }}
        className="text-xs font-semibold text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline dark:text-slate-500 dark:hover:text-slate-300"
      >
        مسح الحقول
      </button>
      <div className="flex justify-end">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
          <Wand2 className="size-3.5" />
          {KIND_LABELS[kind]}
        </span>
      </div>
    </section>
  );
}
