import { Sparkles } from 'lucide-react';
import { DocKind, GeneratedDoc, KIND_LABELS, ThemeId, THEME_LABELS } from '@/types';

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
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
                active
                  ? 'border-amber-500 bg-amber-50 text-amber-800 shadow-sm dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/50'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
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
