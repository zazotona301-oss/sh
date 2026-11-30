import { Bot, Layers, NotebookPen, ReceiptText, Lightbulb, Wand2 } from 'lucide-react';
import { DocKind, KIND_LABELS } from '@/types';

export type GenMode = 'instant' | 'ai';

interface Props {
  kind: DocKind;
  mode: GenMode;
  onKind: (k: DocKind) => void;
  onMode: (m: GenMode) => void;
}

const KIND_ICONS: Record<DocKind, typeof Layers> = {
  plan: Layers,
  summary: NotebookPen,
  expenses: ReceiptText,
  ideas: Lightbulb,
};

export default function ModePanel({ kind, mode, onKind, onMode }: Props) {
  return (
    <section className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-500 dark:text-slate-400">نوع المستند</h3>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(KIND_LABELS) as DocKind[]).map((k) => {
            const Icon = KIND_ICONS[k];
            const active = k === kind;
            return (
              <button
                key={k}
                onClick={() => onKind(k)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-500/50'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon className="size-4" />
                {KIND_LABELS[k]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-500 dark:text-slate-400">طريقة التوليد</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onMode('instant')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-all ${
              mode === 'instant'
                ? 'border-teal-500 bg-teal-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Wand2 className="size-4" /> توليد فوري
          </button>
          <button
            onClick={() => onMode('ai')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-all ${
              mode === 'ai'
                ? 'border-teal-500 bg-teal-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Bot className="size-4" /> توليد بالذكاء
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          {mode === 'instant'
            ? 'توليد برمجي فوري بدون إنترنت: بضغطة زر واحدة.'
            : 'يستخدم مفتاح API المحفوظ في الإعدادات لتوليد محتوى منظم.'}
        </p>
      </div>
    </section>
  );
}
