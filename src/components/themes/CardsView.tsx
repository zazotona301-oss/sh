import { GeneratedDoc } from '@/types';
import { cellValue, StatusBadge } from '../docPieces';

export default function CardsView({ doc }: { doc: GeneratedDoc }) {
  const [first, ...rest] = doc.columns;
  const statusCol = doc.columns.find((c) => c.type === 'status');

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{doc.title}</h2>
        {doc.subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{doc.subtitle}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {doc.rows.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:from-slate-800 dark:to-slate-800/60"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold leading-snug text-slate-800 dark:text-slate-100">
                {r.cells[first.key] || '—'}
              </p>
              {statusCol && <StatusBadge value={r.cells[statusCol.key] ?? ''} />}
            </div>
            {rest.length > 0 && (
              <dl className="mt-3 space-y-1.5">
                {rest
                  .filter((c) => c !== statusCol)
                  .map((c) => (
                    <div key={c.key} className="flex items-baseline justify-between gap-3 text-sm">
                      <dt className="shrink-0 text-slate-400 dark:text-slate-500">{c.label}</dt>
                      <dd className="text-left font-semibold text-slate-700 dark:text-slate-200">
                        {cellValue(doc, r, c.key, c.type)}
                      </dd>
                    </div>
                  ))}
              </dl>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
