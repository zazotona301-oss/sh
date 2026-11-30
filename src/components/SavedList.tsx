import { BookMarked, Trash2, X } from 'lucide-react';
import { GeneratedDoc, KIND_LABELS } from '@/types';

interface Props {
  docs: GeneratedDoc[];
  activeId: string | null;
  onOpen: (doc: GeneratedDoc) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function SavedList({ docs, activeId, onOpen, onDelete, onClose }: Props) {
  return (
    <aside className="flex h-full w-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/60 lg:h-fit">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-200">
          <BookMarked className="size-4 text-teal-600 dark:text-teal-400" />
          مكتبتي ({docs.length})
        </h3>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 lg:hidden"
          aria-label="إغلاق المكتبة"
        >
          <X className="size-4" />
        </button>
      </div>

      {docs.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
          لم تحفظ أي مستند بعد. اضغط "حفظ في مكتبتي" بعد التوليد.
        </p>
      ) : (
        <ul className="max-h-80 space-y-1.5 overflow-y-auto p-3">
          {docs.map((d) => {
            const active = d.id === activeId;
            return (
              <li
                key={d.id}
                className={`group flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${
                  active
                    ? 'border-teal-400 bg-teal-50 dark:border-teal-500/40 dark:bg-teal-500/10'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <button onClick={() => onOpen(d)} className="min-w-0 flex-1 text-right">
                  <p className="truncate text-sm font-bold text-slate-700 dark:text-slate-100">{d.title}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {KIND_LABELS[d.kind]} · {d.rows.length} صفًا ·{' '}
                    {new Date(d.createdAt).toLocaleDateString('ar-EG')}
                  </p>
                </button>
                <button
                  onClick={() => onDelete(d.id)}
                  className="shrink-0 rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                  aria-label={`حذف ${d.title}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
