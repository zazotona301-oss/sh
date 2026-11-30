import { GeneratedDoc } from '@/types';
import { cellValue } from '../docPieces';

export default function CompactView({ doc }: { doc: GeneratedDoc }) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{doc.title}</h2>
        {doc.subtitle && <p className="text-xs text-slate-400 dark:text-slate-500">{doc.subtitle}</p>}
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-800 text-white dark:bg-slate-700">
              {doc.columns.map((c) => (
                <th key={c.key} className="px-2.5 py-1.5 text-right text-xs font-bold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                {doc.columns.map((c) => (
                  <td key={c.key} className="px-2.5 py-1.5 text-slate-600 dark:text-slate-300">
                    {cellValue(doc, r, c.key, c.type)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
