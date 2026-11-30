import { LayoutGrid, PenLine, Printer, Rows3, Sparkles } from 'lucide-react';
import { DocKind, GeneratedDoc, KIND_LABELS, ThemeId, THEME_LABELS } from '@/types';

const THEME_ICONS = { classic: PenLine, cards: LayoutGrid, compact: Rows3, print: Printer };

interface Props {
  theme: ThemeId;
  onChange: (t: ThemeId) => void;
  doc: GeneratedDoc | null;
}

export default function ThemeSwitcher({ theme, onChange, doc }: Props) {
  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
        <Sparkles className="size-4 text-amber-500" />
        الشكل — بدّل بضغطة زر
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(THEME_LABELS) as ThemeId[]).map((t) => {
          const active = t === theme;
          const Icon = THEME_ICONS[t];
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition-all ${
                active
                  ? 'border-transparent bg-gradient-to-l from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/30'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`size-4 ${active ? 'text-white' : 'text-amber-500'}`} />
              {THEME_LABELS[t]}
            </button>
          );
        })}
      </div>
      {doc && (
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {doc.rows.length} صفًا · {KIND_LABELS[doc.kind]} ·{' '}
          {doc.source === 'ai' ? 'مولّد بالذكاء الاصطناعي' : 'مولّد فوري'}
        </p>
      )}
    </div>
  );
}
