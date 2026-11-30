import { Bot, Layers, NotebookPen, ReceiptText, Lightbulb, Wand2 } from 'lucide-react';
import { DocKind, KIND_LABELS } from '@/types';
import { Tone } from '@/lib/look';
import IconTile from '@/components/ui/IconTile';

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

const KIND_TONES: Record<DocKind, Tone> = {
  plan: 'indigo',
  summary: 'sky',
  expenses: 'amber',
  ideas: 'fuchsia',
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
                className={`flex items-center gap-1.5 rounded-xl border px-2 py-2 whitespace-nowrap text-[11.5px] font-bold leading-tight transition-all ${
                  active
                    ? 'border-transparent bg-white text-slate-800 shadow-md ring-2 ring-offset-1 dark:bg-slate-900 dark:text-slate-100 dark:ring-offset-slate-800'
                    : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                } ${active ? (k === 'plan' ? 'ring-indigo-300' : k === 'summary' ? 'ring-sky-300' : k === 'expenses' ? 'ring-amber-300' : 'ring-fuchsia-300') : ''}`}
              >
                <IconTile icon={Icon} tone={KIND_TONES[k]} size="sm" className="size-7 rounded-lg" />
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
                ? 'border-transparent bg-gradient-to-l from-teal-500 to-emerald-600 text-white shadow-md shadow-emerald-500/25'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Wand2 className={`size-4 ${mode === 'instant' ? 'text-white' : 'text-emerald-500'}`} /> توليد فوري
          </button>
          <button
            onClick={() => onMode('ai')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-all ${
              mode === 'ai'
                ? 'border-transparent bg-gradient-to-l from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/25'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Bot className={`size-4 ${mode === 'ai' ? 'text-white' : 'text-violet-500'}`} /> توليد بالذكاء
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
